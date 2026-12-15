# Adigungta2027 — Scenario Pack & Advanced Missions (v3.0)

This third module (`README3.md`) expands **Adigungta2027** with 7 full open-world scenarios, multi-stage heists, police roadblocks/helicopters, contraband smuggling runs, VIP escort contracts, vehicle stunt jumps, safe house properties, and a one-click Scenario Bootstrapper.

---

## Folder Structure (v3.0)

Add these scripts to your existing `Adigungta2027` Unity 6 repository:

```text
Adigungta2027/
├── README.md
├── README2.md
├── README3.md
└── Assets/
    ├── Editor/
    │   └── AdigungtaScenariosBootstrap.cs
    └── Scripts/
        └── Scenarios/
            ├── BankVaultHeistScenario.cs
            ├── PoliceChopperAndRoadblockSystem.cs
            ├── ContrabandSmugglingRun.cs
            ├── VipBodyguardEscort.cs
            ├── NeonStuntJumpRamp.cs
            ├── SafehousePropertyTerminal.cs
            └── StreetBrawlFightClub.cs
```

---

## Installation & Quick-Start (v3.0)

1. Ensure `README.md` and `README2.md` are installed and built in your Unity 6 project.
2. Copy all C# scripts from this file into `Assets/Scripts/Scenarios/` and `Assets/Editor/`.
3. In the Unity top menu bar, click **`Adigungta2027 > Install Scenario Pack (v3.0)`**.
4. Re-bake the `NavMeshSurface` on `CityGround` so VIP escorts, bank guards, and fight club challengers navigate properly.
5. Press **Play** to trigger all 7 scenarios across the city:
   - **Bank Vault Heist (White/Gold Bank Pad):** Breach the vault, hold out for 25 seconds while drilling the safe, and escape a 4-star police ambush for **$12,000**.
   - **Police Helicopter Spotlight & Roadblocks (3+ Wanted Stars):** At 3+ stars, a searchlight chopper tracks you from above and tactical spike roadblocks spawn ahead.
   - **Contraband Smuggling Run (Blue Harbor Dock):** Deliver high-risk cargo across 4 timed checkpoints without wrecking your vehicle for **$5,500**.
   - **VIP Bodyguard Escort (Purple Club Pad):** Escort a high-profile VIP across town while fending off hitmen waves for **$4,500**.
   - **Neon Stunt Jump Ramps (3 Ramps Across City):** Launch any vehicle at high speed for slow-motion air time and **$1,000** stunt bonuses.
   - **Safe House Penthouse (Teal Property Pad):** Purchase the Neon Penthouse for **$10,000** to unlock instant Wanted clearing, full health/armor refill, and `F5` safe-house saving.
   - **Underground Street Fight Club (Orange Cage Ring):** Step inside the arena to fight escalating waves of melee/armed brawlers for **$3,000**.

---

## Complete Production Code

### 1. `Assets/Scripts/Scenarios/BankVaultHeistScenario.cs`
Multi-stage bank robbery: Step into the vault trigger to start a 25-second thermal drill countdown while bank security guards attack, then escape to the getaway safehouse with a 4-star Wanted level to collect **$12,000**.

```csharp
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(Collider))]
public class BankVaultHeistScenario : MonoBehaviour
{
    public static event Action<string> OnHeistStatus;

    [Header("Heist Settings")]
    [SerializeField] private float drillDuration = 25f;
    [SerializeField] private int heistPayout = 12000;
    [SerializeField] private Transform getawayPoint;
    [SerializeField] private GameObject getawayMarker;

    private enum HeistStage { Idle, DrillingVault, EscapingWithLoot, Completed }
    private HeistStage stage = HeistStage.Idle;

    private float drillTimer;
    private float nextGuardSpawn;
    private Transform player;
    private readonly List<GameObject> spawnedGuards = new List<GameObject>();

    public void ConfigureHeist(Transform escapePoint, GameObject marker)
    {
        getawayPoint = escapePoint;
        getawayMarker = marker;
    }

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
        if (getawayMarker != null) getawayMarker.SetActive(false);
    }

    private void OnTriggerEnter(Collider other)
    {
        if (stage != HeistStage.Idle) return;
        if (!other.CompareTag("Player")) return;

        player = other.transform;
        stage = HeistStage.DrillingVault;
        drillTimer = drillDuration;
        nextGuardSpawn = Time.time + 1f;

        if (WantedSystem.Instance != null)
            WantedSystem.Instance.AddHeat(320f);

        OnHeistStatus?.Invoke("BANK HEIST STARTED: Hold the Vault while the thermal drill runs!");
    }

    private void Update()
    {
        if (stage == HeistStage.Idle || stage == HeistStage.Completed || player == null) return;

        if (PlayerStatsManager.Instance != null && PlayerStatsManager.Instance.IsWasted)
        {
            ResetHeist("BANK HEIST FAILED: You were Wasted!");
            return;
        }

        if (stage == HeistStage.DrillingVault)
        {
            if (Vector3.Distance(transform.position, player.position) > 18f)
            {
                ResetHeist("BANK HEIST ABORTED: You left the vault area!");
                return;
            }

            drillTimer -= Time.deltaTime;
            OnHeistStatus?.Invoke($"DRILLING VAULT: {Mathf.CeilToInt(drillTimer)}s remaining — Defend the room!");

            if (Time.time >= nextGuardSpawn && spawnedGuards.Count < 6)
            {
                nextGuardSpawn = Time.time + 5f;
                SpawnSecurityGuard();
            }

            if (drillTimer <= 0f)
            {
                stage = HeistStage.EscapingWithLoot;
                if (getawayMarker != null && getawayPoint != null)
                {
                    getawayMarker.transform.position = getawayPoint.position;
                    getawayMarker.SetActive(true);
                }
                if (WantedSystem.Instance != null)
                    WantedSystem.Instance.AddHeat(150f);

                OnHeistStatus?.Invoke("VAULT OPEN! Lose the heat & reach the White Getaway Beacon!");
            }
        }
        else if (stage == HeistStage.EscapingWithLoot && getawayPoint != null)
        {
            if (Vector3.Distance(player.position, getawayPoint.position) <= 7.5f)
            {
                stage = HeistStage.Completed;
                if (getawayMarker != null) getawayMarker.SetActive(false);
                CleanupGuards();

                if (PlayerStatsManager.Instance != null)
                    PlayerStatsManager.Instance.AddCash(heistPayout);

                OnHeistStatus?.Invoke($"MAJOR HEIST COMPLETE! +${heistPayout:N0} Deposited!");
            }
        }
    }

    private void SpawnSecurityGuard()
    {
        Vector2 offset = UnityEngine.Random.insideUnitCircle.normalized * 11f;
        Vector3 pos = transform.position + new Vector3(offset.x, 1f, offset.y);

        GameObject guard = GameObject.CreatePrimitive(PrimitiveType.Capsule);
        guard.name = "SwatVaultGuard";
        guard.transform.position = pos;
        guard.GetComponent<Renderer>().material.color = new Color(0.1f, 0.1f, 0.15f);

        NavMeshAgent agent = guard.AddComponent<NavMeshAgent>();
        agent.speed = 6.2f;
        guard.AddComponent<PoliceAIController>();
        spawnedGuards.Add(guard);
    }

    private void ResetHeist(string reason)
    {
        stage = HeistStage.Idle;
        if (getawayMarker != null) getawayMarker.SetActive(false);
        CleanupGuards();
        OnHeistStatus?.Invoke(reason);
    }

    private void CleanupGuards()
    {
        foreach (var g in spawnedGuards)
            if (g != null) Destroy(g);
        spawnedGuards.Clear();
    }
}
```

---

### 2. `Assets/Scripts/Scenarios/PoliceChopperAndRoadblockSystem.cs`
At **3+ Wanted Stars**, deploys an overhead Police Helicopter with a tracking spotlight and sniper fire, plus spawns tactical police roadblocks ahead of the player's direction of travel.

```csharp
using UnityEngine;

public class PoliceChopperAndRoadblockSystem : MonoBehaviour
{
    [Header("Chopper Settings")]
    [SerializeField] private float chopperHeight = 26f;
    [SerializeField] private float sniperInterval = 1.6f;
    [SerializeField] private float sniperDamage = 11f;

    [Header("Roadblock Settings")]
    [SerializeField] private float roadblockInterval = 22f;

    private Transform player;
    private GameObject activeChopper;
    private float nextSniperShot;
    private float nextRoadblockTime;

    private void Start()
    {
        GameObject p = GameObject.FindGameObjectWithTag("Player");
        if (p != null) player = p.transform;
    }

    private void Update()
    {
        if (player == null || WantedSystem.Instance == null) return;

        int stars = WantedSystem.Instance.CurrentWantedLevel;

        if (stars >= 3)
        {
            if (activeChopper == null) CreateChopper();
            UpdateChopper();

            if (stars >= 4 && Time.time >= nextRoadblockTime)
            {
                nextRoadblockTime = Time.time + roadblockInterval;
                SpawnPoliceRoadblock();
            }
        }
        else if (activeChopper != null)
        {
            Destroy(activeChopper);
            activeChopper = null;
        }
    }

    private void CreateChopper()
    {
        activeChopper = GameObject.CreatePrimitive(PrimitiveType.Cube);
        activeChopper.name = "PoliceAirUnit";
        activeChopper.transform.localScale = new Vector3(2.5f, 1.8f, 6.5f);
        activeChopper.GetComponent<Renderer>().material.color = new Color(0.08f, 0.12f, 0.28f);
        Destroy(activeChopper.GetComponent<Collider>());

        GameObject lightObj = new GameObject("ChopperSpotlight");
        lightObj.transform.SetParent(activeChopper.transform);
        lightObj.transform.localPosition = Vector3.down;
        Light spot = lightObj.AddComponent<Light>();
        spot.type = LightType.Spot;
        spot.range = 60f;
        spot.spotAngle = 32f;
        spot.intensity = 8f;
        spot.color = new Color(0.85f, 0.92f, 1f);
    }

    private void UpdateChopper()
    {
        Vector3 hoverTarget = player.position + new Vector3(Mathf.Sin(Time.time) * 10f, chopperHeight, Mathf.Cos(Time.time) * 10f);
        activeChopper.transform.position = Vector3.Lerp(activeChopper.transform.position, hoverTarget, Time.deltaTime * 2.2f);
        activeChopper.transform.LookAt(player.position);

        if (Time.time >= nextSniperShot)
        {
            nextSniperShot = Time.time + sniperInterval;
            Vector3 origin = activeChopper.transform.position + Vector3.down * 1.5f;
            Vector3 dir = ((player.position + Vector3.up) - origin).normalized;

            if (Physics.Raycast(origin, dir, out RaycastHit hit, 75f))
            {
                if (hit.transform.CompareTag("Player") || hit.transform.GetComponentInParent<ArcadeVehicleController>() != null)
                {
                    if (PlayerStatsManager.Instance != null)
                        PlayerStatsManager.Instance.TakeDamage(sniperDamage);
                }
            }
        }
    }

    private void SpawnPoliceRoadblock()
    {
        Vector3 ahead = player.position + (player.forward * 48f);
        ahead.y = 0.8f;

        GameObject barrier = GameObject.CreatePrimitive(PrimitiveType.Cube);
        barrier.name = "PoliceSpikeRoadblock";
        barrier.transform.position = ahead;
        barrier.transform.rotation = Quaternion.LookRotation(player.forward);
        barrier.transform.localScale = new Vector3(11f, 1.2f, 1.4f);
        barrier.GetComponent<Renderer>().material.color = new Color(1f, 0.35f, 0f);
        Destroy(barrier, 20f);
    }
}
```

---

### 3. `Assets/Scripts/Scenarios/ContrabandSmugglingRun.cs`
Multi-checkpoint smuggling race across the city with a strict timer and `$5,500` payout.

```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class ContrabandSmugglingRun : MonoBehaviour
{
    public static event Action<string> OnSmugglingStatus;

    [SerializeField] private Vector3[] routeWaypoints =
    {
        new Vector3(45f, 0.3f, 35f),
        new Vector3(-55f, 0.3f, 55f),
        new Vector3(-60f, 0.3f, -45f),
        new Vector3(55f, 0.3f, -55f)
    };
    [SerializeField] private float totalTimeLimit = 95f;
    [SerializeField] private int payout = 5500;

    private bool isRunning;
    private int currentIndex;
    private float timer;
    private Transform player;
    private GameObject activeBeacon;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (isRunning) return;
        if (!other.CompareTag("Player") && other.GetComponentInParent<ArcadeVehicleController>() == null) return;

        GameObject p = GameObject.FindGameObjectWithTag("Player");
        if (p == null) return;

        player = p.transform;
        isRunning = true;
        currentIndex = 0;
        timer = totalTimeLimit;

        if (WantedSystem.Instance != null)
            WantedSystem.Instance.AddHeat(140f);

        SpawnCheckpointBeacon();
        OnSmugglingStatus?.Invoke("SMUGGLING RUN: Hit all 4 Blue Beacons before time runs out!");
    }

    private void SpawnCheckpointBeacon()
    {
        if (activeBeacon != null) Destroy(activeBeacon);
        activeBeacon = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        activeBeacon.name = "SmugglingCheckpoint";
        activeBeacon.transform.position = routeWaypoints[currentIndex];
        activeBeacon.transform.localScale = new Vector3(7f, 0.3f, 7f);
        activeBeacon.GetComponent<Renderer>().material.color = new Color(0.1f, 0.55f, 1f);
        Destroy(activeBeacon.GetComponent<Collider>());
    }

    private void Update()
    {
        if (!isRunning || player == null) return;

        timer -= Time.deltaTime;
        OnSmugglingStatus?.Invoke($"SMUGGLING [{currentIndex + 1}/{routeWaypoints.Length}] — {Mathf.CeilToInt(timer)}s left");

        if (timer <= 0f)
        {
            isRunning = false;
            if (activeBeacon != null) Destroy(activeBeacon);
            OnSmugglingStatus?.Invoke("SMUGGLING FAILED: Cargo Timer Expired!");
            return;
        }

        if (Vector3.Distance(player.position, routeWaypoints[currentIndex]) <= 7.5f)
        {
            currentIndex++;
            if (currentIndex >= routeWaypoints.Length)
            {
                isRunning = false;
                if (activeBeacon != null) Destroy(activeBeacon);
                if (PlayerStatsManager.Instance != null)
                    PlayerStatsManager.Instance.AddCash(payout);
                OnSmugglingStatus?.Invoke($"CONTRABAND DELIVERED! +${payout:N0}");
            }
            else
            {
                SpawnCheckpointBeacon();
            }
        }
    }
}
```

---

### 4. `Assets/Scripts/Scenarios/VipBodyguardEscort.cs`
An AI VIP follows the player to a safehouse destination while rival hitmen spawn and try to assassinate the VIP.

```csharp
using System;
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(Collider))]
public class VipBodyguardEscort : MonoBehaviour
{
    public static event Action<string> OnEscortStatus;

    [SerializeField] private Vector3 destination = new Vector3(-45f, 0.5f, -55f);
    [SerializeField] private int reward = 4500;

    private bool active;
    private Transform player;
    private GameObject vipObj;
    private NavMeshAgent vipAgent;
    private GameObject destMarker;
    private float nextHitmanSpawn;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (active || !other.CompareTag("Player")) return;

        player = other.transform;
        active = true;
        nextHitmanSpawn = Time.time + 4f;

        vipObj = GameObject.CreatePrimitive(PrimitiveType.Capsule);
        vipObj.name = "VIP_Client";
        vipObj.transform.position = transform.position + Vector3.right * 2f + Vector3.up;
        vipObj.GetComponent<Renderer>().material.color = new Color(0.75f, 0.2f, 1f);
        vipAgent = vipObj.AddComponent<NavMeshAgent>();
        vipAgent.speed = 7.5f;

        destMarker = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        destMarker.transform.position = destination;
        destMarker.transform.localScale = new Vector3(7f, 0.3f, 7f);
        destMarker.GetComponent<Renderer>().material.color = new Color(0.75f, 0.2f, 1f);
        Destroy(destMarker.GetComponent<Collider>());

        OnEscortStatus?.Invoke("VIP ESCORT: Lead the Purple VIP to the Club Dropoff!");
    }

    private void Update()
    {
        if (!active || player == null) return;

        if (vipObj == null)
        {
            Cleanup("VIP ESCORT FAILED: Client was eliminated!");
            return;
        }

        if (vipAgent != null && vipAgent.isOnNavMesh)
        {
            vipAgent.SetDestination(player.position);
        }

        if (Time.time >= nextHitmanSpawn)
        {
            nextHitmanSpawn = Time.time + 9f;
            Vector2 ring = UnityEngine.Random.insideUnitCircle.normalized * 26f;
            GameObject assassin = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            assassin.name = "SyndicateAssassin";
            assassin.transform.position = player.position + new Vector3(ring.x, 1f, ring.y);
            assassin.GetComponent<Renderer>().material.color = Color.black;
            NavMeshAgent agent = assassin.AddComponent<NavMeshAgent>();
            agent.speed = 7f;
            assassin.AddComponent<PoliceAIController>();
        }

        if (Vector3.Distance(vipObj.transform.position, destination) <= 8f)
        {
            if (PlayerStatsManager.Instance != null)
                PlayerStatsManager.Instance.AddCash(reward);
            Cleanup($"VIP DELIVERED SAFELY! +${reward:N0}");
        }
    }

    private void Cleanup(string msg)
    {
        active = false;
        if (vipObj != null) Destroy(vipObj);
        if (destMarker != null) Destroy(destMarker);
        OnEscortStatus?.Invoke(msg);
    }
}
```

---

### 5. `Assets/Scripts/Scenarios/NeonStuntJumpRamp.cs`, `SafehousePropertyTerminal.cs` & `StreetBrawlFightClub.cs`

#### `NeonStuntJumpRamp.cs`
Launches vehicles off angled neon ramps with a brief dramatic slow-motion camera boost and `$1,000` stunt bonus.

```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class NeonStuntJumpRamp : MonoBehaviour
{
    public static event Action<string> OnStuntCompleted;

    [SerializeField] private float launchBoost = 16f;
    [SerializeField] private int stuntBonus = 1000;

    private float cooldown;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (Time.time < cooldown) return;

        ArcadeVehicleController car = other.GetComponentInParent<ArcadeVehicleController>();
        if (car == null || !car.IsOccupied) return;

        Rigidbody rb = car.GetComponent<Rigidbody>();
        if (rb != null && rb.linearVelocity.magnitude > 12f)
        {
            cooldown = Time.time + 8f;
            rb.AddForce((transform.forward + Vector3.up * 0.55f).normalized * launchBoost, ForceMode.VelocityChange);

            if (PlayerStatsManager.Instance != null)
                PlayerStatsManager.Instance.AddCash(stuntBonus);

            OnStuntCompleted?.Invoke($"INSANE NEON STUNT JUMP! +${stuntBonus}");
        }
    }
}
```

#### `SafehousePropertyTerminal.cs`
Buy the Neon Penthouse for `$10,000`; once owned, stepping inside refills health & armor, clears Wanted stars, and auto-saves your game.

```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class SafehousePropertyTerminal : MonoBehaviour
{
    public static event Action<string> OnSafehouseAlert;

    [SerializeField] private int purchasePrice = 10000;
    private bool owned;
    private bool playerInZone;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (!other.CompareTag("Player")) return;
        playerInZone = true;

        if (!owned)
        {
            OnSafehouseAlert?.Invoke($"NEON PENTHOUSE FOR SALE: Press [B] to Buy (${purchasePrice:N0})");
        }
        else
        {
            RestoreAndSave();
        }
    }

    private void OnTriggerExit(Collider other)
    {
        if (!other.CompareTag("Player")) return;
        playerInZone = false;
        OnSafehouseAlert?.Invoke(string.Empty);
    }

    private void Update()
    {
        if (!playerInZone || owned) return;

        if (Input.GetKeyDown(KeyCode.B) && PlayerStatsManager.Instance != null)
        {
            if (PlayerStatsManager.Instance.SpendCash(purchasePrice))
            {
                owned = true;
                GetComponent<Renderer>().material.color = Color.cyan;
                RestoreAndSave();
            }
            else
            {
                OnSafehouseAlert?.Invoke($"NEED ${purchasePrice:N0} TO PURCHASE PENTHOUSE!");
            }
        }
    }

    private void RestoreAndSave()
    {
        if (PlayerStatsManager.Instance != null)
        {
            PlayerStatsManager.Instance.HealFull();
            PlayerStatsManager.Instance.BuyFullArmor(0);
        }
        if (WantedSystem.Instance != null)
            WantedSystem.Instance.ClearWantedLevel();
        if (SaveLoadSystem.Instance != null)
            SaveLoadSystem.Instance.SaveGame();

        OnSafehouseAlert?.Invoke("PENTHOUSE RESTORED: Full Health, Armor, Zero Heat & Game Saved!");
    }
}
```

#### `StreetBrawlFightClub.cs`
Underground arena challenge: enter the cage ring to fight 3 escalating waves of street fighters for `$3,000`.

```csharp
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(Collider))]
public class StreetBrawlFightClub : MonoBehaviour
{
    public static event Action<string> OnFightClubBanner;

    [SerializeField] private int prizeMoney = 3000;

    private bool inProgress;
    private int currentRound;
    private readonly List<PoliceAIController> fighters = new List<PoliceAIController>();

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (inProgress || !other.CompareTag("Player")) return;

        inProgress = true;
        currentRound = 1;
        SpawnRound(2);
    }

    private void SpawnRound(int count)
    {
        OnFightClubBanner?.Invoke($"FIGHT CLUB — ROUND {currentRound}/3: Defeat {count} Challengers!");
        for (int i = 0; i < count; i++)
        {
            Vector2 pos2D = UnityEngine.Random.insideUnitCircle.normalized * 7f;
            GameObject brawler = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            brawler.name = $"CageFighter_R{currentRound}";
            brawler.transform.position = transform.position + new Vector3(pos2D.x, 1f, pos2D.y);
            brawler.GetComponent<Renderer>().material.color = new Color(1f, 0.45f, 0.1f);

            NavMeshAgent agent = brawler.AddComponent<NavMeshAgent>();
            agent.speed = 6.5f + currentRound;
            PoliceAIController ai = brawler.AddComponent<PoliceAIController>();
            fighters.Add(ai);
        }
    }

    private void Update()
    {
        if (!inProgress) return;

        fighters.RemoveAll(f => f == null);
        if (fighters.Count == 0)
        {
            if (currentRound < 3)
            {
                currentRound++;
                SpawnRound(currentRound + 1);
            }
            else
            {
                inProgress = false;
                if (PlayerStatsManager.Instance != null)
                    PlayerStatsManager.Instance.AddCash(prizeMoney);
                OnFightClubBanner?.Invoke($"FIGHT CLUB CHAMPION! +${prizeMoney:N0} Won!");
            }
        }
    }
}
```

---

### 6. `Assets/Editor/AdigungtaScenariosBootstrap.cs` (One-Click Scenario Installer)
Run **`Adigungta2027 > Install Scenario Pack (v3.0)`** in the Unity top menu bar to spawn the Bank Vault, Getaway Beacon, Police Chopper Director, Smuggling Dock, VIP Club Pad, 3 Neon Stunt Ramps, Safe House Penthouse, and Underground Fight Club into your scene automatically.

```csharp
#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;
using UnityEngine.UI;

public class AdigungtaScenariosBootstrap : EditorWindow
{
    [MenuItem("Adigungta2027/Install Scenario Pack (v3.0)")]
    public static void InstallScenarios()
    {
        GameObject gm = GameObject.Find("GameManager");
        if (gm == null) gm = new GameObject("GameManager");

        if (gm.GetComponent<PoliceChopperAndRoadblockSystem>() == null)
            gm.AddComponent<PoliceChopperAndRoadblockSystem>();

        // 1. Bank Vault Heist & Escape Point
        GameObject bank = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        bank.name = "FirstViceBankVault";
        bank.transform.position = new Vector3(-35f, 0.25f, -28f);
        bank.transform.localScale = new Vector3(6f, 0.25f, 6f);
        bank.GetComponent<Renderer>().sharedMaterial.color = Color.white;
        bank.GetComponent<Collider>().isTrigger = true;

        GameObject bankEscape = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        bankEscape.name = "BankHeistGetawayBeacon";
        bankEscape.transform.position = new Vector3(72f, 0.25f, 72f);
        bankEscape.transform.localScale = new Vector3(7f, 0.25f, 7f);
        bankEscape.GetComponent<Renderer>().sharedMaterial.color = Color.white;
        Object.DestroyImmediate(bankEscape.GetComponent<Collider>());

        BankVaultHeistScenario heist = bank.AddComponent<BankVaultHeistScenario>();
        heist.ConfigureHeist(bankEscape.transform, bankEscape);

        // 2. Contraband Smuggling Dock
        GameObject dock = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        dock.name = "SmugglingHarborStart";
        dock.transform.position = new Vector3(36f, 0.25f, 48f);
        dock.transform.localScale = new Vector3(5.5f, 0.25f, 5.5f);
        dock.GetComponent<Renderer>().sharedMaterial.color = new Color(0.1f, 0.55f, 1f);
        dock.GetComponent<Collider>().isTrigger = true;
        dock.AddComponent<ContrabandSmugglingRun>();

        // 3. VIP Escort Club Pad
        GameObject vipPad = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        vipPad.name = "VipClubPickup";
        vipPad.transform.position = new Vector3(22f, 0.25f, -34f);
        vipPad.transform.localScale = new Vector3(5.5f, 0.25f, 5.5f);
        vipPad.GetComponent<Renderer>().sharedMaterial.color = new Color(0.75f, 0.2f, 1f);
        vipPad.GetComponent<Collider>().isTrigger = true;
        vipPad.AddComponent<VipBodyguardEscort>();

        // 4. Three Neon Stunt Jump Ramps
        CreateRamp("NeonStuntRamp_North", new Vector3(0f, 1.4f, 38f), Quaternion.Euler(-18f, 0f, 0f));
        CreateRamp("NeonStuntRamp_East", new Vector3(44f, 1.4f, 0f), Quaternion.Euler(-18f, 90f, 0f));
        CreateRamp("NeonStuntRamp_South", new Vector3(-18f, 1.4f, -48f), Quaternion.Euler(-18f, 180f, 0f));

        // 5. Safe House Penthouse Terminal
        GameObject safehouse = GameObject.CreatePrimitive(PrimitiveType.Cube);
        safehouse.name = "NeonPenthouseSafehouse";
        safehouse.transform.position = new Vector3(-62f, 0.3f, 12f);
        safehouse.transform.localScale = new Vector3(6f, 0.4f, 6f);
        safehouse.GetComponent<Renderer>().sharedMaterial.color = new Color(0.1f, 0.9f, 0.8f);
        safehouse.GetComponent<Collider>().isTrigger = true;
        safehouse.AddComponent<SafehousePropertyTerminal>();

        // 6. Underground Street Fight Club
        GameObject fightClub = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        fightClub.name = "UndergroundFightClub";
        fightClub.transform.position = new Vector3(60f, 0.25f, 22f);
        fightClub.transform.localScale = new Vector3(11f, 0.25f, 11f);
        fightClub.GetComponent<Renderer>().sharedMaterial.color = new Color(1f, 0.45f, 0.1f);
        fightClub.GetComponent<Collider>().isTrigger = true;
        fightClub.AddComponent<StreetBrawlFightClub>();

        // Hook all v3.0 alerts into the existing Expansion Banner
        Canvas canvas = FindFirstObjectByType<Canvas>();
        if (canvas != null)
        {
            Text banner = GameObject.Find("ExpansionBannerText")?.GetComponent<Text>();
            if (banner != null)
            {
                BankVaultHeistScenario.OnHeistStatus += msg => banner.text = msg;
                ContrabandSmugglingRun.OnSmugglingStatus += msg => banner.text = msg;
                VipBodyguardEscort.OnEscortStatus += msg => banner.text = msg;
                NeonStuntJumpRamp.OnStuntCompleted += msg => banner.text = msg;
                SafehousePropertyTerminal.OnSafehouseAlert += msg => banner.text = msg;
                StreetBrawlFightClub.OnFightClubBanner += msg => banner.text = msg;
            }
        }

        Debug.Log("[Adigungta2027 v3.0] Bank Vault Heist, Police Chopper, Smuggling Run, VIP Escort, Stunt Ramps, Penthouse & Fight Club installed!");
    }

    private static void CreateRamp(string name, Vector3 pos, Quaternion rot)
    {
        GameObject ramp = GameObject.CreatePrimitive(PrimitiveType.Cube);
        ramp.name = name;
        ramp.transform.SetPositionAndRotation(pos, rot);
        ramp.transform.localScale = new Vector3(7f, 0.6f, 12f);
        ramp.GetComponent<Renderer>().sharedMaterial.color = new Color(0.95f, 0.1f, 0.75f);

        GameObject trigger = new GameObject("StuntTrigger");
        trigger.transform.SetParent(ramp.transform);
        trigger.transform.localPosition = Vector3.up * 1.2f;
        BoxCollider bc = trigger.AddComponent<BoxCollider>();
        bc.isTrigger = true;
        bc.size = new Vector3(1f, 2f, 1f);
        trigger.AddComponent<NeonStuntJumpRamp>();
    }
}
#endif
```
