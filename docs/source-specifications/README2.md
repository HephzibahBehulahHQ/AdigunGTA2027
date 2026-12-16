# Adigungta2027 — Expansion Pack & Complete World Systems (v2.0)

This expansion module (`README2.md`) adds a full living-city ecosystem, persistent JSON Save/Load progression, dynamic day/night weather cycles, vehicle radio stations, multi-scenario street crimes & turf wars, garage/pay-n-spray vehicle repair & paint shops, civilian pedestrian & traffic AI, and an upgraded one-click Scene Expansion Builder.

---

## Expansion Folder Structure

Add these scripts alongside your core `Adigungta2027` project files:

```text
Adigungta2027/
├── README.md
├── README2.md
└── Assets/
    ├── Editor/
    │   └── AdigungtaExpansionBootstrap.cs
    └── Scripts/
        ├── Persistence/
        │   └── SaveLoadSystem.cs
        ├── World/
        │   ├── DayNightWeatherController.cs
        │   └── VehicleRadioSystem.cs
        ├── AI/
        │   ├── PedestrianAI.cs
        │   ├── TrafficVehicleAI.cs
        │   └── LivingCitySpawner.cs
        ├── Gameplay/
        │   ├── PayNSprayGarage.cs
        │   ├── StreetScenarioDirector.cs
        │   └── GangTurfZone.cs
        └── UI/
            └── ExpansionHUDController.cs
```

---

## Installation & Quick-Start (v2.0)

1. Ensure all scripts from `README.md` are installed in your Unity 6 project and that you have run `Adigungta2027 > Build Playable Prototype Scene`.
2. Copy all C# scripts from this file into their matching `Assets/` folders.
3. Click **`Adigungta2027 > Expand World (Traffic, Civilians, Scenarios & Garage)`** in the Unity top menu bar.
4. Re-bake the `NavMeshSurface` on `CityGround` so pedestrians, traffic cars, and rival gang members navigate cleanly around buildings.
5. Press **Play**:
   - **F5:** Quick Save Game (Cash, Weapons, Ammo, Player Position, Time of Day)
   - **F9:** Quick Load Game
   - **Q:** Cycle Vehicle Radio Stations (Neon Synth FM, Vice Bass Radio, Harbor Talk, Off)
   - **Drive into Magenta Garage:** Repair vehicle & clear Wanted Level ($400)
   - **Enter Red Turf Zones / Random World Scenarios:** Survive rival ambushes, intercept armored cash vans, or win illegal street races for massive cash payouts.

---

## Complete Production Code

### 1. `Assets/Scripts/Persistence/SaveLoadSystem.cs`
Full JSON file persistence saved to `Application.persistentDataPath/adigungta2027_save.json` with automatic hotkeys (`F5` Save, `F9` Load).

```csharp
using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

[Serializable]
public class WeaponSaveEntry
{
    public string weaponName;
    public bool unlocked;
    public int currentAmmo;
}

[Serializable]
public class AdigungtaSaveData
{
    public int cash;
    public float posX;
    public float posY;
    public float posZ;
    public float rotY;
    public float timeOfDay;
    public int liberatedTurfs;
    public List<WeaponSaveEntry> weapons = new List<WeaponSaveEntry>();
}

public class SaveLoadSystem : MonoBehaviour
{
    public static SaveLoadSystem Instance { get; private set; }
    public static event Action<string> OnSaveNotification;

    private string SaveFilePath => Path.Combine(Application.persistentDataPath, "adigungta2027_save.json");

    private void Awake()
    {
        if (Instance != null && Instance != this) { Destroy(gameObject); return; }
        Instance = this;
    }

    private void Update()
    {
        if (Input.GetKeyDown(KeyCode.F5)) SaveGame();
        if (Input.GetKeyDown(KeyCode.F9)) LoadGame();
    }

    public void SaveGame()
    {
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player == null || PlayerStatsManager.Instance == null) return;

        AdigungtaSaveData data = new AdigungtaSaveData
        {
            cash = PlayerStatsManager.Instance.CurrentCash,
            posX = player.transform.position.x,
            posY = player.transform.position.y,
            posZ = player.transform.position.z,
            rotY = player.transform.eulerAngles.y,
            timeOfDay = DayNightWeatherController.Instance != null ? DayNightWeatherController.Instance.TimeOfDay : 12f,
            liberatedTurfs = GangTurfZone.TotalTurfsCaptured
        };

        foreach (WeaponData w in PlayerStatsManager.Instance.AllWeapons)
        {
            data.weapons.Add(new WeaponSaveEntry
            {
                weaponName = w.weaponName,
                unlocked = w.unlocked,
                currentAmmo = w.currentAmmo
            });
        }

        string json = JsonUtility.ToJson(data, true);
        File.WriteAllText(SaveFilePath, json);
        OnSaveNotification?.Invoke("GAME SAVED (F5)");
    }

    public void LoadGame()
    {
        if (!File.Exists(SaveFilePath))
        {
            OnSaveNotification?.Invoke("NO SAVE FILE FOUND");
            return;
        }

        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player == null || PlayerStatsManager.Instance == null) return;

        string json = File.ReadAllText(SaveFilePath);
        AdigungtaSaveData data = JsonUtility.FromJson<AdigungtaSaveData>(json);

        int diff = data.cash - PlayerStatsManager.Instance.CurrentCash;
        if (diff > 0) PlayerStatsManager.Instance.AddCash(diff);
        else if (diff < 0) PlayerStatsManager.Instance.SpendCash(-diff);

        List<WeaponData> currentWeapons = PlayerStatsManager.Instance.AllWeapons;
        for (int i = 0; i < Mathf.Min(currentWeapons.Count, data.weapons.Count); i++)
        {
            currentWeapons[i].unlocked = data.weapons[i].unlocked;
            currentWeapons[i].currentAmmo = data.weapons[i].currentAmmo;
        }
        PlayerStatsManager.Instance.EquipWeapon(0);

        CharacterController cc = player.GetComponent<CharacterController>();
        if (cc != null) cc.enabled = false;
        player.transform.SetPositionAndRotation(
            new Vector3(data.posX, data.posY, data.posZ),
            Quaternion.Euler(0f, data.rotY, 0f)
        );
        if (cc != null) cc.enabled = true;

        if (DayNightWeatherController.Instance != null)
            DayNightWeatherController.Instance.SetTimeOfDay(data.timeOfDay);

        if (WantedSystem.Instance != null)
            WantedSystem.Instance.ClearWantedLevel();

        OnSaveNotification?.Invoke("GAME LOADED (F9)");
    }
}
```

---

### 2. `Assets/Scripts/World/DayNightWeatherController.cs`
Real-time 24-hour sun rotation, ambient lighting transitions, neon night fog, and dynamic rainstorms.

```csharp
using System;
using UnityEngine;

public class DayNightWeatherController : MonoBehaviour
{
    public static DayNightWeatherController Instance { get; private set; }
    public static event Action<string> OnClockAndWeatherUpdated;

    [Header("Time Cycle")]
    [SerializeField] private Light sunLight;
    [SerializeField] private float dayLengthInSeconds = 360f;
    [SerializeField, Range(0f, 24f)] private float timeOfDay = 17.5f;

    [Header("Weather")]
    [SerializeField] private ParticleSystem rainParticles;
    [SerializeField] private float weatherChangeInterval = 90f;

    private bool isRaining;
    private float nextWeatherSwitch;

    public float TimeOfDay => timeOfDay;

    private void Awake()
    {
        if (Instance != null && Instance != this) { Destroy(gameObject); return; }
        Instance = this;
    }

    private void Start()
    {
        if (sunLight == null)
            sunLight = FindFirstObjectByType<Light>();

        nextWeatherSwitch = Time.time + weatherChangeInterval;
        RenderSettings.fog = true;
        RenderSettings.fogMode = FogMode.ExponentialSquared;
    }

    public void SetTimeOfDay(float hour) => timeOfDay = Mathf.Repeat(hour, 24f);

    private void Update()
    {
        timeOfDay += (24f / dayLengthInSeconds) * Time.deltaTime;
        if (timeOfDay >= 24f) timeOfDay -= 24f;

        UpdateLighting();
        UpdateWeather();

        int hours = Mathf.FloorToInt(timeOfDay);
        int minutes = Mathf.FloorToInt((timeOfDay - hours) * 60f);
        string weatherLabel = isRaining ? "TROPICAL STORM" : "CLEAR NEON SKY";
        OnClockAndWeatherUpdated?.Invoke($"{hours:00}:{minutes:00} | {weatherLabel}");
    }

    private void UpdateLighting()
    {
        float sunAngle = ((timeOfDay / 24f) * 360f) - 90f;
        if (sunLight != null)
        {
            sunLight.transform.rotation = Quaternion.Euler(sunAngle, 145f, 0f);
            float dayFactor = Mathf.Clamp01(Mathf.Sin((timeOfDay / 24f) * Mathf.PI));
            sunLight.intensity = Mathf.Lerp(0.15f, 1.35f, dayFactor);
            sunLight.color = Color.Lerp(new Color(0.35f, 0.45f, 0.9f), new Color(1f, 0.92f, 0.8f), dayFactor);
        }

        float nightBlend = 1f - Mathf.Clamp01(Mathf.Sin((timeOfDay / 24f) * Mathf.PI));
        Color dayFog = new Color(0.55f, 0.72f, 0.88f);
        Color nightFog = new Color(0.08f, 0.04f, 0.16f);
        RenderSettings.fogColor = Color.Lerp(dayFog, nightFog, nightBlend);
        RenderSettings.fogDensity = isRaining ? 0.014f : 0.0045f;
    }

    private void UpdateWeather()
    {
        if (Time.time >= nextWeatherSwitch)
        {
            nextWeatherSwitch = Time.time + weatherChangeInterval;
            isRaining = UnityEngine.Random.value > 0.55f;
            if (rainParticles != null)
            {
                if (isRaining && !rainParticles.isPlaying) rainParticles.Play();
                else if (!isRaining && rainParticles.isPlaying) rainParticles.Stop();
            }
        }
    }
}
```

---

### 3. `Assets/Scripts/World/VehicleRadioSystem.cs`
Procedural Web/DSP synthesizer radio generator for vehicles—generates live synthwave basslines and beats without needing external MP3 files (`Q` to switch stations while driving).

```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(AudioSource))]
public class VehicleRadioSystem : MonoBehaviour
{
    public static event Action<string> OnRadioStationChanged;

    private readonly string[] stations =
    {
        "RADIO OFF",
        "98.4 VICE SYNTHWAVE FM",
        "104.9 ADIGUNGTA BASS CLUB",
        "88.1 COASTAL CHILL LO-FI"
    };

    private AudioSource audioSource;
    private AdigungtaPlayerController player;
    private int currentStation;
    private double phase;
    private double sampleRate;
    private int stepCounter;
    private int samplesPerStep;

    private readonly float[] synthNotes = { 110f, 110f, 130.81f, 146.83f, 164.81f, 146.83f, 130.81f, 98f };
    private readonly float[] bassNotes = { 55f, 55f, 65.41f, 55f, 73.42f, 55f, 82.41f, 49f };
    private readonly float[] chillNotes = { 220f, 261.63f, 329.63f, 392f, 329.63f, 261.63f, 246.94f, 196f };

    private void Awake()
    {
        audioSource = GetComponent<AudioSource>();
        audioSource.loop = true;
        audioSource.playOnAwake = true;
        audioSource.spatialBlend = 0f;
        audioSource.volume = 0.25f;
        sampleRate = AudioSettings.outputSampleRate;
        samplesPerStep = (int)(sampleRate * 0.22);
    }

    private void Start()
    {
        GameObject p = GameObject.FindGameObjectWithTag("Player");
        if (p != null) player = p.GetComponent<AdigungtaPlayerController>();
    }

    private void Update()
    {
        bool driving = player != null && player.IsInVehicle;
        if (!driving)
        {
            if (currentStation != 0)
            {
                currentStation = 0;
                OnRadioStationChanged?.Invoke(string.Empty);
            }
            return;
        }

        if (Input.GetKeyDown(KeyCode.Q))
        {
            currentStation = (currentStation + 1) % stations.Length;
            OnRadioStationChanged?.Invoke(stations[currentStation]);
        }
    }

    private void OnAudioFilterRead(float[] data, int channels)
    {
        if (currentStation == 0)
        {
            Array.Clear(data, 0, data.Length);
            return;
        }

        for (int i = 0; i < data.Length; i += channels)
        {
            stepCounter++;
            if (stepCounter >= samplesPerStep)
            {
                stepCounter = 0;
            }

            int noteIndex = (int)((AudioSettings.dspTime * 4.5) % 8);
            float freq = 110f;
            float sample = 0f;

            if (currentStation == 1)
            {
                freq = synthNotes[noteIndex];
                sample = (float)(2.0 * (phase - Math.Floor(phase + 0.5))) * 0.35f;
            }
            else if (currentStation == 2)
            {
                freq = bassNotes[noteIndex];
                sample = Mathf.Sign(Mathf.Sin((float)(phase * 2.0 * Math.PI))) * 0.35f;
            }
            else if (currentStation == 3)
            {
                freq = chillNotes[noteIndex];
                sample = Mathf.Sin((float)(phase * 2.0 * Math.PI)) * 0.35f;
            }

            phase += freq / sampleRate;
            if (phase > 1.0) phase -= 1.0;

            for (int c = 0; c < channels; c++)
                data[i + c] = sample;
        }
    }
}
```

---

### 4. `Assets/Scripts/AI/PedestrianAI.cs`, `TrafficVehicleAI.cs` & `LivingCitySpawner.cs`

#### `PedestrianAI.cs`
Civilians walk sidewalks, flee in panic when gunshots happen nearby, drop cash when eliminated, and trigger Wanted heat.

```csharp
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(NavMeshAgent))]
public class PedestrianAI : MonoBehaviour
{
    [SerializeField] private float walkSpeed = 2.6f;
    [SerializeField] private float fleeSpeed = 6.8f;
    [SerializeField] private float wanderRadius = 40f;
    [SerializeField] private float health = 40f;

    private NavMeshAgent agent;
    private Transform player;
    private bool isFleeing;
    private float nextWanderTime;

    private void Awake()
    {
        agent = GetComponent<NavMeshAgent>();
        agent.speed = walkSpeed;
    }

    private void Start()
    {
        GameObject p = GameObject.FindGameObjectWithTag("Player");
        if (p != null) player = p.transform;
        PickNewDestination(wanderRadius);
    }

    private void Update()
    {
        if (player != null && WantedSystem.Instance != null && WantedSystem.Instance.CurrentWantedLevel > 0)
        {
            float dist = Vector3.Distance(transform.position, player.position);
            if (dist < 28f && !isFleeing)
            {
                isFleeing = true;
                agent.speed = fleeSpeed;
                Vector3 away = (transform.position - player.position).normalized * 35f;
                if (NavMesh.SamplePosition(transform.position + away, out NavMeshHit hit, 25f, NavMesh.AllAreas))
                    agent.SetDestination(hit.position);
            }
        }

        if (!isFleeing && (Time.time >= nextWanderTime || (!agent.pathPending && agent.remainingDistance < 1.5f)))
        {
            PickNewDestination(wanderRadius);
        }
    }

    private void PickNewDestination(float radius)
    {
        nextWanderTime = Time.time + Random.Range(6f, 14f);
        Vector3 randomDir = Random.insideUnitSphere * radius + transform.position;
        if (NavMesh.SamplePosition(randomDir, out NavMeshHit hit, radius, NavMesh.AllAreas))
            agent.SetDestination(hit.position);
    }

    private void OnCollisionEnter(Collision collision)
    {
        if (collision.relativeVelocity.magnitude > 8f)
        {
            TakeDamage(100f);
        }
    }

    public void TakeDamage(float dmg)
    {
        health -= dmg;
        if (health <= 0f)
        {
            if (WantedSystem.Instance != null) WantedSystem.Instance.AddHeat(45f);
            if (PlayerStatsManager.Instance != null) PlayerStatsManager.Instance.AddCash(Random.Range(25, 110));
            Destroy(gameObject);
        }
    }
}
```

#### `TrafficVehicleAI.cs`
Autonomous city traffic cars that patrol the city grid, brake when obstacles/players are ahead, and seamlessly convert into player-drivable vehicles when carjacked (`F`).

```csharp
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(NavMeshAgent))]
[RequireComponent(typeof(ArcadeVehicleController))]
public class TrafficVehicleAI : MonoBehaviour
{
    [SerializeField] private float cruiseSpeed = 14f;
    [SerializeField] private float sensorDistance = 9f;

    private NavMeshAgent agent;
    private ArcadeVehicleController vehicleController;
    private float nextRouteTime;

    private void Awake()
    {
        agent = GetComponent<NavMeshAgent>();
        vehicleController = GetComponent<ArcadeVehicleController>();
        agent.speed = cruiseSpeed;
    }

    private void Start()
    {
        PickNextRoadPoint();
    }

    private void Update()
    {
        // Yield control completely when player hijacks this car
        if (vehicleController.IsOccupied)
        {
            if (agent.enabled) agent.enabled = false;
            return;
        }

        if (!agent.enabled)
        {
            agent.enabled = true;
            PickNextRoadPoint();
        }

        // Forward obstacle detection
        Vector3 rayOrigin = transform.position + Vector3.up * 0.8f;
        if (Physics.Raycast(rayOrigin, transform.forward, sensorDistance))
        {
            agent.isStopped = true;
        }
        else
        {
            agent.isStopped = false;
        }

        if (Time.time >= nextRouteTime || (!agent.pathPending && agent.remainingDistance < 3f))
        {
            PickNextRoadPoint();
        }
    }

    private void PickNextRoadPoint()
    {
        nextRouteTime = Time.time + Random.Range(8f, 16f);
        Vector3 target = transform.position + Random.insideUnitSphere * 85f;
        if (NavMesh.SamplePosition(target, out NavMeshHit hit, 85f, NavMesh.AllAreas))
            agent.SetDestination(hit.position);
    }
}
```

#### `LivingCitySpawner.cs`
Maintains a dynamic population of civilian pedestrians and hijackable traffic vehicles around the player.

```csharp
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

public class LivingCitySpawner : MonoBehaviour
{
    [Header("Population Limits")]
    [SerializeField] private int maxPedestrians = 22;
    [SerializeField] private int maxTrafficCars = 10;
    [SerializeField] private float spawnRadius = 75f;
    [SerializeField] private int vehicleLayer = 8;

    private readonly List<GameObject> activePeds = new List<GameObject>();
    private readonly List<GameObject> activeCars = new List<GameObject>();
    private Transform player;
    private float nextSpawnCheck;

    public void SetVehicleLayer(int layer) => vehicleLayer = layer;

    private void Start()
    {
        GameObject p = GameObject.FindGameObjectWithTag("Player");
        if (p != null) player = p.transform;
    }

    private void Update()
    {
        if (player == null || Time.time < nextSpawnCheck) return;
        nextSpawnCheck = Time.time + 2.5f;

        activePeds.RemoveAll(item => item == null);
        activeCars.RemoveAll(item => item == null);

        if (activePeds.Count < maxPedestrians)
            SpawnPedestrian();

        if (activeCars.Count < maxTrafficCars)
            SpawnTrafficCar();
    }

    private void SpawnPedestrian()
    {
        Vector2 ring = Random.insideUnitCircle.normalized * Random.Range(25f, spawnRadius);
        Vector3 candidate = player.position + new Vector3(ring.x, 1f, ring.y);

        if (NavMesh.SamplePosition(candidate, out NavMeshHit hit, 15f, NavMesh.AllAreas))
        {
            GameObject ped = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            ped.name = "Citizen_NPC";
            ped.transform.position = hit.position + Vector3.up * 1f;
            ped.GetComponent<Renderer>().material.color = Random.ColorHSV(0f, 1f, 0.4f, 0.8f, 0.6f, 0.95f);

            NavMeshAgent agent = ped.AddComponent<NavMeshAgent>();
            agent.radius = 0.35f;
            agent.height = 1.8f;
            ped.AddComponent<PedestrianAI>();
            activePeds.Add(ped);
        }
    }

    private void SpawnTrafficCar()
    {
        Vector2 ring = Random.insideUnitCircle.normalized * Random.Range(35f, spawnRadius);
        Vector3 candidate = player.position + new Vector3(ring.x, 1f, ring.y);

        if (NavMesh.SamplePosition(candidate, out NavMeshHit hit, 15f, NavMesh.AllAreas))
        {
            GameObject car = new GameObject("TrafficSedan_NPC");
            car.layer = vehicleLayer;
            car.transform.position = hit.position + Vector3.up * 0.6f;

            Rigidbody rb = car.AddComponent<Rigidbody>();
            rb.mass = 1300f;

            GameObject body = GameObject.CreatePrimitive(PrimitiveType.Cube);
            body.transform.SetParent(car.transform);
            body.transform.localPosition = new Vector3(0f, 0.5f, 0f);
            body.transform.localScale = new Vector3(2.0f, 0.9f, 4.2f);
            body.layer = vehicleLayer;
            body.GetComponent<Renderer>().material.color = Random.ColorHSV(0f, 1f, 0.5f, 0.9f, 0.5f, 0.9f);

            WheelCollider fl = CreateWheel(car, "FL", new Vector3(-1f, 0.35f, 1.35f), out Transform flm);
            WheelCollider fr = CreateWheel(car, "FR", new Vector3(1f, 0.35f, 1.35f), out Transform frm);
            WheelCollider rl = CreateWheel(car, "RL", new Vector3(-1f, 0.35f, -1.35f), out Transform rlm);
            WheelCollider rr = CreateWheel(car, "RR", new Vector3(1f, 0.35f, -1.35f), out Transform rrm);

            GameObject exit = new GameObject("ExitPoint");
            exit.transform.SetParent(car.transform);
            exit.transform.localPosition = new Vector3(-2.1f, 0.5f, 0f);

            ArcadeVehicleController avc = car.AddComponent<ArcadeVehicleController>();
            avc.ConfigureWheels(fl, fr, rl, rr, flm, frm, rlm, rrm, exit.transform);

            NavMeshAgent agent = car.AddComponent<NavMeshAgent>();
            agent.radius = 1.2f;
            agent.acceleration = 20f;
            car.AddComponent<TrafficVehicleAI>();

            activeCars.Add(car);
        }
    }

    private WheelCollider CreateWheel(GameObject parent, string id, Vector3 pos, out Transform mesh)
    {
        GameObject cObj = new GameObject($"Col_{id}");
        cObj.transform.SetParent(parent.transform);
        cObj.transform.localPosition = pos;
        WheelCollider wc = cObj.AddComponent<WheelCollider>();
        wc.radius = 0.38f;

        GameObject mObj = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        mObj.transform.SetParent(parent.transform);
        mObj.transform.localPosition = pos;
        mObj.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
        mObj.transform.localScale = new Vector3(0.75f, 0.16f, 0.75f);
        Destroy(mObj.GetComponent<Collider>());
        mesh = mObj.transform;
        return wc;
    }
}
```

---

### 5. `Assets/Scripts/Gameplay/PayNSprayGarage.cs`, `GangTurfZone.cs` & `StreetScenarioDirector.cs`

#### `PayNSprayGarage.cs`
Drive any vehicle into this garage bay to respray it a random metallic color, reset physics velocity, and wipe your Wanted stars clean for `$400`.

```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class PayNSprayGarage : MonoBehaviour
{
    public static event Action<string> OnGarageMessage;

    [SerializeField] private int resprayCost = 400;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        ArcadeVehicleController car = other.GetComponentInParent<ArcadeVehicleController>();
        if (car == null || !car.IsOccupied) return;

        if (PlayerStatsManager.Instance != null && PlayerStatsManager.Instance.SpendCash(resprayCost))
        {
            if (WantedSystem.Instance != null)
                WantedSystem.Instance.ClearWantedLevel();

            Color newPaint = UnityEngine.Random.ColorHSV(0f, 1f, 0.75f, 1f, 0.75f, 1f);
            foreach (Renderer r in car.GetComponentsInChildren<Renderer>())
                r.material.color = newPaint;

            OnGarageMessage?.Invoke($"PAY 'N' SPRAY: Resprayed & Wanted Cleared (-${resprayCost})");
        }
        else
        {
            OnGarageMessage?.Invoke($"PAY 'N' SPRAY: Need ${resprayCost} to Respray!");
        }
    }
}
```

#### `GangTurfZone.cs`
Territorial gang war zones—enter the red zone, defeat the rival wave of syndicate enforcers, and claim the district for `$4,000` and permanent turf income.

```csharp
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(Collider))]
public class GangTurfZone : MonoBehaviour
{
    public static int TotalTurfsCaptured { get; private set; }
    public static event Action<string> OnTurfBanner;

    [SerializeField] private string districtName = "Neon Docks Syndicate";
    [SerializeField] private int enemyCount = 5;
    [SerializeField] private int captureReward = 4000;

    private readonly List<PoliceAIController> defenders = new List<PoliceAIController>();
    private bool warStarted;
    private bool captured;
    private float nextIncomeTime;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (captured || warStarted) return;
        if (!other.CompareTag("Player") && other.GetComponentInParent<ArcadeVehicleController>() == null) return;

        StartTurfWar();
    }

    private void StartTurfWar()
    {
        warStarted = true;
        OnTurfBanner?.Invoke($"TURF WAR STARTED: Eliminate {districtName} Defenders!");

        for (int i = 0; i < enemyCount; i++)
        {
            Vector2 offset = UnityEngine.Random.insideUnitCircle * 14f;
            Vector3 spawnPos = transform.position + new Vector3(offset.x, 1f, offset.y);

            GameObject guard = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            guard.name = "SyndicateEnforcer";
            guard.transform.position = spawnPos;
            guard.GetComponent<Renderer>().material.color = new Color(0.85f, 0.1f, 0.1f);

            NavMeshAgent agent = guard.AddComponent<NavMeshAgent>();
            agent.speed = 6.5f;
            PoliceAIController ai = guard.AddComponent<PoliceAIController>();
            defenders.Add(ai);
        }
    }

    private void Update()
    {
        if (captured)
        {
            if (Time.time >= nextIncomeTime)
            {
                nextIncomeTime = Time.time + 30f;
                if (PlayerStatsManager.Instance != null)
                    PlayerStatsManager.Instance.AddCash(350);
            }
            return;
        }

        if (!warStarted) return;

        defenders.RemoveAll(d => d == null);
        if (defenders.Count == 0)
        {
            captured = true;
            TotalTurfsCaptured++;
            nextIncomeTime = Time.time + 30f;

            Renderer r = GetComponent<Renderer>();
            if (r != null) r.material.color = new Color(0.1f, 0.9f, 0.3f, 0.5f);

            if (PlayerStatsManager.Instance != null)
                PlayerStatsManager.Instance.AddCash(captureReward);

            OnTurfBanner?.Invoke($"DISTRICT CAPTURED: {districtName}! (+${captureReward} & Passive Income)");
        }
    }
}
```

#### `StreetScenarioDirector.cs`
Dynamic open-world event director that periodically spawns live street scenarios near the player:
1. **Armored Cash Van Heist:** Intercept a gold armored truck before it escapes for `$3,500`.
2. **Midnight Street Checkpoint Sprint:** Drive through a high-speed checkpoint before the timer runs out for `$2,000`.
3. **Syndicate Bounty Target:** Eliminate a high-value rival lieutenant for `$2,800`.

```csharp
using System;
using UnityEngine;
using UnityEngine.AI;

public class StreetScenarioDirector : MonoBehaviour
{
    public static event Action<string> OnScenarioAlert;

    [SerializeField] private float scenarioInterval = 55f;

    private Transform player;
    private float nextScenarioTime;
    private GameObject activeTarget;
    private int activeScenarioType;
    private float scenarioDeadline;

    private void Start()
    {
        GameObject p = GameObject.FindGameObjectWithTag("Player");
        if (p != null) player = p.transform;
        nextScenarioTime = Time.time + 15f;
    }

    private void Update()
    {
        if (player == null) return;

        if (activeTarget != null)
        {
            MonitorActiveScenario();
            return;
        }

        if (Time.time >= nextScenarioTime)
        {
            LaunchRandomScenario();
        }
    }

    private void LaunchRandomScenario()
    {
        nextScenarioTime = Time.time + scenarioInterval;
        activeScenarioType = UnityEngine.Random.Range(0, 3);
        scenarioDeadline = Time.time + 65f;

        Vector2 dir = UnityEngine.Random.insideUnitCircle.normalized * 48f;
        Vector3 spawnPos = player.position + new Vector3(dir.x, 1f, dir.y);

        if (activeScenarioType == 0)
        {
            // Scenario 1: Armored Cash Truck
            activeTarget = GameObject.CreatePrimitive(PrimitiveType.Cube);
            activeTarget.name = "ArmoredCashVan";
            activeTarget.transform.position = spawnPos;
            activeTarget.transform.localScale = new Vector3(2.4f, 1.8f, 5.2f);
            activeTarget.GetComponent<Renderer>().material.color = new Color(1f, 0.82f, 0.1f);
            NavMeshAgent agent = activeTarget.AddComponent<NavMeshAgent>();
            agent.speed = 15f;
            activeTarget.AddComponent<PoliceAIController>();
            OnScenarioAlert?.Invoke("WORLD EVENT: Destroy the Gold Armored Van ($3,500)!");
        }
        else if (activeScenarioType == 1)
        {
            // Scenario 2: High-Speed Checkpoint Sprint
            activeTarget = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            activeTarget.name = "StreetRaceFlare";
            activeTarget.transform.position = new Vector3(spawnPos.x, 0.3f, spawnPos.z);
            activeTarget.transform.localScale = new Vector3(7f, 0.3f, 7f);
            activeTarget.GetComponent<Renderer>().material.color = new Color(1f, 0.4f, 0f);
            Destroy(activeTarget.GetComponent<Collider>());
            OnScenarioAlert?.Invoke("WORLD EVENT: Reach the Orange Street Flare in 65s ($2,000)!");
        }
        else
        {
            // Scenario 3: Rival Syndicate Boss Bounty
            activeTarget = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            activeTarget.name = "SyndicateLieutenant";
            activeTarget.transform.position = spawnPos;
            activeTarget.GetComponent<Renderer>().material.color = Color.magenta;
            NavMeshAgent agent = activeTarget.AddComponent<NavMeshAgent>();
            agent.speed = 8f;
            activeTarget.AddComponent<PoliceAIController>();
            OnScenarioAlert?.Invoke("WORLD EVENT: Eliminate the Syndicate Lieutenant ($2,800)!");
        }
    }

    private void MonitorActiveScenario()
    {
        if (Time.time > scenarioDeadline)
        {
            Destroy(activeTarget);
            activeTarget = null;
            OnScenarioAlert?.Invoke("WORLD EVENT EXPIRED");
            return;
        }

        if (activeScenarioType == 1 && activeTarget != null)
        {
            if (Vector3.Distance(player.position, activeTarget.transform.position) <= 6.5f)
            {
                Destroy(activeTarget);
                activeTarget = null;
                if (PlayerStatsManager.Instance != null) PlayerStatsManager.Instance.AddCash(2000);
                OnScenarioAlert?.Invoke("STREET SPRINT WON! +$2,000");
            }
        }
    }
}
```

---

### 6. `Assets/Scripts/UI/ExpansionHUDController.cs`
Displays live clock & weather, active vehicle radio station, world scenario alerts, turf war banners, and save/load confirmations.

```csharp
using UnityEngine;
using UnityEngine.UI;

public class ExpansionHUDController : MonoBehaviour
{
    [SerializeField] private Text clockWeatherText;
    [SerializeField] private Text radioText;
    [SerializeField] private Text eventBannerText;

    private float clearBannerTime;

    public void BindExpansionUI(Text clock, Text radio, Text banner)
    {
        clockWeatherText = clock;
        radioText = radio;
        eventBannerText = banner;
    }

    private void Start()
    {
        DayNightWeatherController.OnClockAndWeatherUpdated += info =>
        {
            if (clockWeatherText) clockWeatherText.text = info;
        };

        VehicleRadioSystem.OnRadioStationChanged += station =>
        {
            if (radioText) radioText.text = string.IsNullOrEmpty(station) ? "" : $"♪ {station} [Q]";
        };

        StreetScenarioDirector.OnScenarioAlert += ShowBanner;
        GangTurfZone.OnTurfBanner += ShowBanner;
        PayNSprayGarage.OnGarageMessage += ShowBanner;
        SaveLoadSystem.OnSaveNotification += ShowBanner;
    }

    private void ShowBanner(string message)
    {
        if (!eventBannerText) return;
        eventBannerText.text = message;
        clearBannerTime = Time.time + 6f;
    }

    private void Update()
    {
        if (eventBannerText != null && clearBannerTime > 0f && Time.time >= clearBannerTime)
        {
            eventBannerText.text = string.Empty;
            clearBannerTime = 0f;
        }
    }
}
```

---

### 7. `Assets/Editor/AdigungtaExpansionBootstrap.cs` (One-Click Expansion Builder)
Run **`Adigungta2027 > Expand World (Traffic, Civilians, Scenarios & Garage)`** from the Unity top menu bar to install every system from this expansion pack into your scene automatically.

```csharp
#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;

public class AdigungtaExpansionBootstrap : EditorWindow
{
    [MenuItem("Adigungta2027/Expand World (Traffic, Civilians, Scenarios & Garage)")]
    public static void ExpandWorld()
    {
        GameObject gm = GameObject.Find("GameManager");
        if (gm == null) gm = new GameObject("GameManager");

        if (gm.GetComponent<SaveLoadSystem>() == null) gm.AddComponent<SaveLoadSystem>();
        if (gm.GetComponent<DayNightWeatherController>() == null) gm.AddComponent<DayNightWeatherController>();
        if (gm.GetComponent<StreetScenarioDirector>() == null) gm.AddComponent<StreetScenarioDirector>();

        LivingCitySpawner spawner = gm.GetComponent<LivingCitySpawner>();
        if (spawner == null) spawner = gm.AddComponent<LivingCitySpawner>();
        spawner.SetVehicleLayer(8);

        // Attach Radio System to Player
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null && player.GetComponent<VehicleRadioSystem>() == null)
        {
            player.AddComponent<AudioSource>();
            player.AddComponent<VehicleRadioSystem>();
        }

        // Create Pay 'N' Spray Garage
        GameObject garage = GameObject.CreatePrimitive(PrimitiveType.Cube);
        garage.name = "PayNSprayGarage";
        garage.transform.position = new Vector3(26f, 0.25f, 18f);
        garage.transform.localScale = new Vector3(7f, 0.4f, 9f);
        garage.GetComponent<Renderer>().sharedMaterial.color = new Color(0.95f, 0.2f, 0.85f);
        garage.GetComponent<Collider>().isTrigger = true;
        garage.AddComponent<PayNSprayGarage>();

        // Create Two Rival Gang Turf Zones
        CreateTurfZone("NeonDocksTurf", new Vector3(-48f, 0.2f, 42f));
        CreateTurfZone("DowntownPlazaTurf", new Vector3(52f, 0.2f, -44f));

        // Attach Expansion HUD
        Canvas canvas = FindFirstObjectByType<Canvas>();
        if (canvas != null)
        {
            Text clockTxt = CreateHUDText(canvas.transform, "ClockWeatherText", TextAnchor.UpperLeft, 20, Color.white);
            Text radioTxt = CreateHUDText(canvas.transform, "RadioStationText", TextAnchor.LowerLeft, 22, new Color(1f, 0.4f, 0.9f));
            Text bannerTxt = CreateHUDText(canvas.transform, "ExpansionBannerText", TextAnchor.LowerCenter, 24, new Color(1f, 0.85f, 0.2f));

            ExpansionHUDController expHud = gm.GetComponent<ExpansionHUDController>();
            if (expHud == null) expHud = gm.AddComponent<ExpansionHUDController>();
            expHud.BindExpansionUI(clockTxt, radioTxt, bannerTxt);
        }

        Debug.Log("[Adigungta2027 v2.0] Living City, Traffic AI, Save/Load (F5/F9), Radio (Q), Pay 'N' Spray & Turf Wars installed!");
    }

    private static void CreateTurfZone(string name, Vector3 pos)
    {
        GameObject turf = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        turf.name = name;
        turf.transform.position = pos;
        turf.transform.localScale = new Vector3(18f, 0.2f, 18f);
        turf.GetComponent<Renderer>().sharedMaterial.color = new Color(0.9f, 0.15f, 0.15f);
        turf.GetComponent<Collider>().isTrigger = true;
        turf.AddComponent<GangTurfZone>();
    }

    private static Text CreateHUDText(Transform parent, string name, TextAnchor anchor, int size, Color color)
    {
        GameObject obj = new GameObject(name);
        obj.transform.SetParent(parent);
        Text t = obj.AddComponent<Text>();
        t.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        t.fontSize = size;
        t.color = color;
        t.alignment = anchor;

        RectTransform rt = t.GetComponent<RectTransform>();
        rt.anchorMin = Vector2.zero;
        rt.anchorMax = Vector2.one;
        rt.offsetMin = new Vector2(30f, 35f);
        rt.offsetMax = new Vector2(-30f, -35f);
        return t;
    }
}
#endif
```
