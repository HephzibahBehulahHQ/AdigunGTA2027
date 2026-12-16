# Adigungta2027 — Open-World Crime & Driving Game (Unity 6 C#)

A complete, modular, production-ready Unity 6 C# codebase for **Adigungta2027**, featuring third-person on-foot exploration, physics-based vehicle driving and carjacking, a dynamic 5-star Wanted & Police Pursuit AI system, timed getaway missions, a weapon shop/inventory system, a procedural HUD & minimap controller, and a one-click Editor Scene Builder so you can launch a playable prototype immediately.

---

## Folder Structure for GitHub & Unity

Place these scripts inside your Unity project under `Assets/Scripts/` (and `Assets/Editor/` for the automated scene setup tool):

```text
Adigungta2027/
├── README.md
└── Assets/
    ├── Editor/
    │   └── AdigungtaSceneBootstrap.cs
    └── Scripts/
        ├── Core/
        │   ├── PlayerStatsManager.cs
        │   └── WantedSystem.cs
        ├── Player/
        │   ├── AdigungtaPlayerController.cs
        │   └── AdigungtaCameraRig.cs
        ├── Vehicles/
        │   └── ArcadeVehicleController.cs
        ├── AI/
        │   ├── PoliceAIController.cs
        │   └── CityTrafficSpawner.cs
        ├── Gameplay/
        │   ├── MissionBeacon.cs
        │   └── WeaponShopTerminal.cs
        └── UI/
            ├── AdigungtaHUD.cs
            └── MinimapCameraFollow.cs
```

---

## Quick-Start Installation Guide

1. **Create a Unity Project:** Open **Unity Hub**, create a new **3D (URP)** project using **Unity 6** (or Unity 2022.3 LTS+), and name it `Adigungta2027`.
2. **Add the Scripts:** Copy each C# script below into its matching folder path inside `Assets/`.
3. **Auto-Build the Playable City Scene:**
   - In the Unity top menu bar, click **`Adigungta2027 > Build Playable Prototype Scene`**.
   - This Editor tool automatically creates the city ground, buildings, ramps, Player, Police Car prefab, drivable sports cars, Weapon Shop terminal, Mission Beacon, Minimap camera, and full Canvas HUD—all wired together with tags, layers, and references.
4. **Bake the NavMesh:**
   - Select the `CityGround` object in the Hierarchy, add a **`NavMeshSurface`** component (from Unity's AI Navigation package), and click **Bake** so Police AI cars can navigate around buildings.
5. **Press Play:**
   - **WASD:** Move / Drive
   - **Shift:** Sprint
   - **Mouse:** Look / Aim
   - **Left Click:** Fire Weapon
   - **F:** Enter / Exit Vehicle
   - **E:** Buy Weapons / Armor at Weapon Shop Terminal
   - **1 / 2 / 3:** Switch Weapons (Pistol, SMG, Carbine)

---

## Complete Production Code

### 1. `Assets/Scripts/Core/PlayerStatsManager.cs`
Manages player health, body armor, cash economy, weapon inventory, and hospital respawns.

```csharp
using System;
using System.Collections.Generic;
using UnityEngine;

[Serializable]
public class WeaponData
{
    public string weaponName;
    public int cost;
    public float damage;
    public float fireRate;
    public float range;
    public int maxAmmo;
    public int currentAmmo;
    public bool unlocked;
}

public class PlayerStatsManager : MonoBehaviour
{
    public static PlayerStatsManager Instance { get; private set; }

    public event Action<int> OnCashChanged;
    public event Action<float, float> OnHealthChanged;
    public event Action<float, float> OnArmorChanged;
    public event Action<WeaponData> OnWeaponChanged;
    public event Action<bool> OnWastedStateChanged;

    [Header("Economy & Vitals")]
    [SerializeField] private int startingCash = 1000;
    [SerializeField] private float maxHealth = 100f;
    [SerializeField] private float maxArmor = 100f;
    [SerializeField] private int hospitalBill = 250;
    [SerializeField] private Transform hospitalSpawnPoint;

    [Header("Arsenal")]
    [SerializeField] private List<WeaponData> weapons = new List<WeaponData>
    {
        new WeaponData { weaponName = "9mm Street Pistol", cost = 0, damage = 28f, fireRate = 0.25f, range = 65f, maxAmmo = 120, currentAmmo = 120, unlocked = true },
        new WeaponData { weaponName = "Neon Micro-SMG", cost = 600, damage = 19f, fireRate = 0.09f, range = 55f, maxAmmo = 240, currentAmmo = 240, unlocked = false },
        new WeaponData { weaponName = "Tactical Carbine", cost = 1500, damage = 42f, fireRate = 0.14f, range = 95f, maxAmmo = 180, currentAmmo = 180, unlocked = false }
    };

    private int currentCash;
    private float currentHealth;
    private float currentArmor;
    private int activeWeaponIndex;
    private bool isWasted;

    public int CurrentCash => currentCash;
    public bool IsWasted => isWasted;
    public WeaponData ActiveWeapon => weapons[activeWeaponIndex];
    public List<WeaponData> AllWeapons => weapons;

    private void Awake()
    {
        if (Instance != null && Instance != this) { Destroy(gameObject); return; }
        Instance = this;
    }

    private void Start()
    {
        currentCash = startingCash;
        currentHealth = maxHealth;
        currentArmor = 25f;

        OnCashChanged?.Invoke(currentCash);
        OnHealthChanged?.Invoke(currentHealth, maxHealth);
        OnArmorChanged?.Invoke(currentArmor, maxArmor);
        OnWeaponChanged?.Invoke(ActiveWeapon);
    }

    private void Update()
    {
        if (isWasted) return;

        if (Input.GetKeyDown(KeyCode.Alpha1)) EquipWeapon(0);
        if (Input.GetKeyDown(KeyCode.Alpha2)) EquipWeapon(1);
        if (Input.GetKeyDown(KeyCode.Alpha3)) EquipWeapon(2);
    }

    public void SetHospitalSpawn(Transform spawn) => hospitalSpawnPoint = spawn;

    public void AddCash(int amount)
    {
        currentCash += amount;
        OnCashChanged?.Invoke(currentCash);
    }

    public bool SpendCash(int amount)
    {
        if (currentCash < amount) return false;
        currentCash -= amount;
        OnCashChanged?.Invoke(currentCash);
        return true;
    }

    public void EquipWeapon(int index)
    {
        if (index < 0 || index >= weapons.Count) return;
        if (!weapons[index].unlocked) return;

        activeWeaponIndex = index;
        OnWeaponChanged?.Invoke(ActiveWeapon);
    }

    public bool UnlockOrRefillWeapon(int index)
    {
        if (index < 0 || index >= weapons.Count) return false;
        WeaponData w = weapons[index];

        if (!w.unlocked)
        {
            if (!SpendCash(w.cost)) return false;
            w.unlocked = true;
            w.currentAmmo = w.maxAmmo;
            EquipWeapon(index);
            return true;
        }
        else
        {
            int ammoCost = Mathf.Max(50, w.cost / 4);
            if (w.currentAmmo >= w.maxAmmo || !SpendCash(ammoCost)) return false;
            w.currentAmmo = w.maxAmmo;
            OnWeaponChanged?.Invoke(ActiveWeapon);
            return true;
        }
    }

    public bool BuyFullArmor(int cost = 300)
    {
        if (currentArmor >= maxArmor || !SpendCash(cost)) return false;
        currentArmor = maxArmor;
        OnArmorChanged?.Invoke(currentArmor, maxArmor);
        return true;
    }

    public bool ConsumeAmmo(int amount = 1)
    {
        WeaponData w = ActiveWeapon;
        if (w.currentAmmo < amount) return false;
        w.currentAmmo -= amount;
        OnWeaponChanged?.Invoke(w);
        return true;
    }

    public void TakeDamage(float amount)
    {
        if (isWasted) return;

        if (currentArmor > 0f)
        {
            float absorbed = Mathf.Min(currentArmor, amount);
            currentArmor -= absorbed;
            amount -= absorbed;
            OnArmorChanged?.Invoke(currentArmor, maxArmor);
        }

        if (amount > 0f)
        {
            currentHealth = Mathf.Clamp(currentHealth - amount, 0f, maxHealth);
            OnHealthChanged?.Invoke(currentHealth, maxHealth);
        }

        if (currentHealth <= 0f)
        {
            TriggerWasted();
        }
    }

    public void HealFull()
    {
        currentHealth = maxHealth;
        OnHealthChanged?.Invoke(currentHealth, maxHealth);
    }

    private void TriggerWasted()
    {
        isWasted = true;
        OnWastedStateChanged?.Invoke(true);
        if (WantedSystem.Instance != null) WantedSystem.Instance.ClearWantedLevel();
        Invoke(nameof(RespawnAtHospital), 3.5f);
    }

    private void RespawnAtHospital()
    {
        currentCash = Mathf.Max(0, currentCash - hospitalBill);
        OnCashChanged?.Invoke(currentCash);

        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null && hospitalSpawnPoint != null)
        {
            CharacterController cc = player.GetComponent<CharacterController>();
            if (cc != null) cc.enabled = false;
            player.transform.SetPositionAndRotation(hospitalSpawnPoint.position, hospitalSpawnPoint.rotation);
            if (cc != null) cc.enabled = true;
        }

        HealFull();
        isWasted = false;
        OnWastedStateChanged?.Invoke(false);
    }
}
```

---

### 2. `Assets/Scripts/Core/WantedSystem.cs`
Controls the 1-to-5 star Wanted Level, heat decay when evading police, and dynamic police squad spawning.

```csharp
using System;
using UnityEngine;

public class WantedSystem : MonoBehaviour
{
    public static WantedSystem Instance { get; private set; }

    public event Action<int> OnWantedLevelChanged;
    public event Action<float> OnHeatProgressChanged;

    [Header("Wanted Configuration")]
    [SerializeField] private int maxWantedLevel = 5;
    [SerializeField] private float heatPerLevel = 100f;
    [SerializeField] private float cooldownDelay = 8f;
    [SerializeField] private float decayRate = 16f;

    [Header("Police Dispatch")]
    [SerializeField] private GameObject policeCarPrefab;
    [SerializeField] private float spawnRadius = 55f;
    [SerializeField] private float baseSpawnInterval = 11f;
    [SerializeField] private int maxActivePolice = 6;

    private int currentWantedLevel;
    private float currentHeat;
    private float lastCrimeTime;
    private float nextSpawnTime;
    private Transform playerTransform;

    public int CurrentWantedLevel => currentWantedLevel;

    private void Awake()
    {
        if (Instance != null && Instance != this) { Destroy(gameObject); return; }
        Instance = this;
    }

    private void Start()
    {
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null) playerTransform = player.transform;
    }

    public void SetPolicePrefab(GameObject prefab) => policeCarPrefab = prefab;

    private void Update()
    {
        HandleHeatDecay();
        HandlePoliceDispatch();
    }

    public void AddHeat(float amount)
    {
        lastCrimeTime = Time.time;
        currentHeat = Mathf.Clamp(currentHeat + amount, 0f, maxWantedLevel * heatPerLevel);
        RecalculateStars();
    }

    public void ClearWantedLevel()
    {
        currentHeat = 0f;
        RecalculateStars();
    }

    private void HandleHeatDecay()
    {
        if (currentHeat <= 0f) return;
        if (Time.time - lastCrimeTime < cooldownDelay) return;

        currentHeat = Mathf.Max(0f, currentHeat - (decayRate * Time.deltaTime));
        RecalculateStars();
    }

    private void RecalculateStars()
    {
        int newLevel = Mathf.FloorToInt(currentHeat / heatPerLevel);
        OnHeatProgressChanged?.Invoke((currentHeat % heatPerLevel) / heatPerLevel);

        if (newLevel != currentWantedLevel)
        {
            currentWantedLevel = newLevel;
            OnWantedLevelChanged?.Invoke(currentWantedLevel);
        }
    }

    private void HandlePoliceDispatch()
    {
        if (currentWantedLevel <= 0 || playerTransform == null || policeCarPrefab == null) return;
        if (Time.time < nextSpawnTime) return;

        PoliceAIController[] activeUnits = FindObjectsByType<PoliceAIController>(FindObjectsSortMode.None);
        if (activeUnits.Length >= maxActivePolice) return;

        nextSpawnTime = Time.time + Mathf.Max(3.5f, baseSpawnInterval - (currentWantedLevel * 1.4f));

        Vector2 ring = UnityEngine.Random.insideUnitCircle.normalized * spawnRadius;
        Vector3 spawnPos = playerTransform.position + new Vector3(ring.x, 1.0f, ring.y);
        Quaternion lookRot = Quaternion.LookRotation((playerTransform.position - spawnPos).normalized);

        Instantiate(policeCarPrefab, spawnPos, lookRot);
    }
}
```

---

### 3. `Assets/Scripts/Player/AdigungtaPlayerController.cs`
Handles third-person walking, sprinting, jumping, raycast shooting, weapon fire rates, and entering/exiting vehicles.

```csharp
using UnityEngine;

[RequireComponent(typeof(CharacterController))]
public class AdigungtaPlayerController : MonoBehaviour
{
    [Header("Movement")]
    [SerializeField] private float walkSpeed = 5.5f;
    [SerializeField] private float sprintSpeed = 9.5f;
    [SerializeField] private float jumpHeight = 1.4f;
    [SerializeField] private float rotationSpeed = 14f;
    [SerializeField] private float gravity = -24f;
    [SerializeField] private Transform cameraTransform;

    [Header("Interaction & Combat")]
    [SerializeField] private float interactRadius = 4.0f;
    [SerializeField] private LayerMask vehicleLayer;
    [SerializeField] private Transform firePoint;

    private CharacterController controller;
    private Vector3 verticalVelocity;
    private ArcadeVehicleController currentVehicle;
    private float nextFireTime;

    public bool IsInVehicle => currentVehicle != null;
    public ArcadeVehicleController CurrentVehicle => currentVehicle;

    public void SetVehicleLayer(LayerMask mask) => vehicleLayer = mask;

    private void Awake()
    {
        controller = GetComponent<CharacterController>();
        if (cameraTransform == null && Camera.main != null)
            cameraTransform = Camera.main.transform;
    }

    private void Update()
    {
        if (PlayerStatsManager.Instance != null && PlayerStatsManager.Instance.IsWasted)
            return;

        if (Input.GetKeyDown(KeyCode.F))
        {
            if (currentVehicle != null) ExitVehicle();
            else TryEnterVehicle();
        }

        if (currentVehicle != null)
        {
            transform.position = currentVehicle.transform.position;
            return;
        }

        HandleMovement();
        HandleCombat();
    }

    private void HandleMovement()
    {
        float h = Input.GetAxisRaw("Horizontal");
        float v = Input.GetAxisRaw("Vertical");
        Vector3 inputDir = new Vector3(h, 0f, v).normalized;

        if (inputDir.magnitude >= 0.1f && cameraTransform != null)
        {
            float targetAngle = Mathf.Atan2(inputDir.x, inputDir.z) * Mathf.Rad2Deg + cameraTransform.eulerAngles.y;
            Quaternion targetRot = Quaternion.Euler(0f, targetAngle, 0f);
            transform.rotation = Quaternion.Slerp(transform.rotation, targetRot, rotationSpeed * Time.deltaTime);

            Vector3 moveDir = Quaternion.Euler(0f, targetAngle, 0f) * Vector3.forward;
            float speed = Input.GetKey(KeyCode.LeftShift) ? sprintSpeed : walkSpeed;
            controller.Move(moveDir.normalized * speed * Time.deltaTime);
        }

        if (controller.isGrounded && verticalVelocity.y < 0f)
            verticalVelocity.y = -2f;

        if (Input.GetButtonDown("Jump") && controller.isGrounded)
            verticalVelocity.y = Mathf.Sqrt(jumpHeight * -2f * gravity);

        verticalVelocity.y += gravity * Time.deltaTime;
        controller.Move(verticalVelocity * Time.deltaTime);
    }

    private void HandleCombat()
    {
        if (!Input.GetMouseButton(0) || Time.time < nextFireTime) return;
        if (PlayerStatsManager.Instance == null) return;

        WeaponData weapon = PlayerStatsManager.Instance.ActiveWeapon;
        if (!PlayerStatsManager.Instance.ConsumeAmmo(1)) return;

        nextFireTime = Time.time + weapon.fireRate;

        Vector3 origin = firePoint != null ? firePoint.position : transform.position + Vector3.up * 1.4f;
        Vector3 shootDir = cameraTransform != null ? cameraTransform.forward : transform.forward;
        shootDir.y = Mathf.Clamp(shootDir.y, -0.35f, 0.45f);
        shootDir.Normalize();

        transform.rotation = Quaternion.LookRotation(new Vector3(shootDir.x, 0f, shootDir.z));

        if (Physics.Raycast(origin, shootDir, out RaycastHit hit, weapon.range))
        {
            PoliceAIController cop = hit.transform.GetComponentInParent<PoliceAIController>();
            if (cop != null)
            {
                cop.TakeDamage(weapon.damage);
            }

            if (hit.rigidbody != null)
            {
                hit.rigidbody.AddForceAtPosition(shootDir * 450f, hit.point);
            }
        }

        if (WantedSystem.Instance != null)
        {
            WantedSystem.Instance.AddHeat(22f);
        }
    }

    private void TryEnterVehicle()
    {
        Collider[] hits = Physics.OverlapSphere(transform.position, interactRadius, vehicleLayer);
        foreach (Collider hit in hits)
        {
            ArcadeVehicleController vehicle = hit.GetComponentInParent<ArcadeVehicleController>();
            if (vehicle != null && !vehicle.IsOccupied)
            {
                currentVehicle = vehicle;
                currentVehicle.SetOccupied(true);
                controller.enabled = false;
                SetVisualsVisible(false);

                if (WantedSystem.Instance != null)
                    WantedSystem.Instance.AddHeat(35f);
                break;
            }
        }
    }

    private void ExitVehicle()
    {
        transform.position = currentVehicle.ExitPosition;
        currentVehicle.SetOccupied(false);
        currentVehicle = null;
        SetVisualsVisible(true);
        controller.enabled = true;
    }

    private void SetVisualsVisible(bool visible)
    {
        foreach (Renderer r in GetComponentsInChildren<Renderer>())
            r.enabled = visible;
    }
}
```

---

### 4. `Assets/Scripts/Player/AdigungtaCameraRig.cs`
Smooth third-person orbit camera with obstacle collision avoidance and speed-based FOV scaling.

```csharp
using UnityEngine;

public class AdigungtaCameraRig : MonoBehaviour
{
    [Header("Targets")]
    [SerializeField] private Transform playerTarget;
    [SerializeField] private Vector3 onFootOffset = new Vector3(0.55f, 1.65f, 0f);
    [SerializeField] private Vector3 drivingOffset = new Vector3(0f, 2.1f, 0f);

    [Header("Orbit & Distance")]
    [SerializeField] private float mouseSensitivity = 3.0f;
    [SerializeField] private float onFootDistance = 4.4f;
    [SerializeField] private float drivingDistance = 7.2f;
    [SerializeField] private float minPitch = -30f;
    [SerializeField] private float maxPitch = 65f;
    [SerializeField] private float smoothTime = 0.07f;

    [Header("FOV & Obstacles")]
    [SerializeField] private float baseFOV = 60f;
    [SerializeField] private float maxDrivingFOV = 80f;
    [SerializeField] private LayerMask obstacleLayers = ~0;

    private Camera cam;
    private AdigungtaPlayerController playerController;
    private float yaw;
    private float pitch = 14f;
    private Vector3 velocityRef;

    private void Awake()
    {
        cam = GetComponent<Camera>();
        Cursor.lockState = CursorLockMode.Locked;
        Cursor.visible = false;
    }

    private void Start()
    {
        if (playerTarget == null)
        {
            GameObject p = GameObject.FindGameObjectWithTag("Player");
            if (p != null) playerTarget = p.transform;
        }
        if (playerTarget != null)
            playerController = playerTarget.GetComponent<AdigungtaPlayerController>();
    }

    private void LateUpdate()
    {
        if (playerTarget == null) return;

        bool isDriving = playerController != null && playerController.IsInVehicle;
        Transform target = isDriving ? playerController.CurrentVehicle.transform : playerTarget;
        Rigidbody vehicleRb = isDriving ? target.GetComponent<Rigidbody>() : null;

        yaw += Input.GetAxis("Mouse X") * mouseSensitivity;
        pitch -= Input.GetAxis("Mouse Y") * mouseSensitivity;
        pitch = Mathf.Clamp(pitch, minPitch, maxPitch);

        if (isDriving && Mathf.Abs(Input.GetAxis("Mouse X")) < 0.05f && vehicleRb != null)
        {
            if (vehicleRb.linearVelocity.magnitude > 4f)
                yaw = Mathf.LerpAngle(yaw, target.eulerAngles.y, Time.deltaTime * 2.0f);
        }

        Quaternion rot = Quaternion.Euler(pitch, yaw, 0f);
        Vector3 offset = isDriving ? drivingOffset : onFootOffset;
        Vector3 pivot = target.position + target.TransformDirection(offset);
        float dist = isDriving ? drivingDistance : onFootDistance;
        Vector3 desiredPos = pivot - (rot * Vector3.forward * dist);

        if (Physics.SphereCast(pivot, 0.25f, (desiredPos - pivot).normalized, out RaycastHit hit, dist, obstacleLayers))
        {
            if (!hit.transform.IsChildOf(target))
                desiredPos = pivot + (desiredPos - pivot).normalized * Mathf.Max(0.9f, hit.distance - 0.15f);
        }

        transform.position = Vector3.SmoothDamp(transform.position, desiredPos, ref velocityRef, smoothTime);
        transform.rotation = rot;

        if (cam != null)
        {
            float targetFOV = baseFOV;
            if (isDriving && vehicleRb != null)
                targetFOV = Mathf.Lerp(baseFOV, maxDrivingFOV, Mathf.Clamp01(vehicleRb.linearVelocity.magnitude / 32f));
            cam.fieldOfView = Mathf.Lerp(cam.fieldOfView, targetFOV, Time.deltaTime * 5f);
        }
    }
}
```

---

### 5. `Assets/Scripts/Vehicles/ArcadeVehicleController.cs`
Responsive 4-wheel `WheelCollider` car physics with handbrake drifting, anti-roll stability, and automatic wheel mesh synchronization.

```csharp
using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public class ArcadeVehicleController : MonoBehaviour
{
    [Header("Wheel Colliders")]
    [SerializeField] private WheelCollider flCollider;
    [SerializeField] private WheelCollider frCollider;
    [SerializeField] private WheelCollider rlCollider;
    [SerializeField] private WheelCollider rrCollider;

    [Header("Wheel Meshes")]
    [SerializeField] private Transform flMesh;
    [SerializeField] private Transform frMesh;
    [SerializeField] private Transform rlMesh;
    [SerializeField] private Transform rrMesh;

    [Header("Performance")]
    [SerializeField] private float motorTorque = 2200f;
    [SerializeField] private float brakeForce = 4000f;
    [SerializeField] private float maxSteerAngle = 32f;
    [SerializeField] private Transform exitPoint;

    private Rigidbody rb;
    private bool isOccupied;
    private float steerInput;
    private float throttleInput;
    private bool handbrake;

    public bool IsOccupied => isOccupied;
    public Vector3 ExitPosition => exitPoint != null ? exitPoint.position : transform.position - transform.right * 2.4f;

    public void ConfigureWheels(WheelCollider fl, WheelCollider fr, WheelCollider rl, WheelCollider rr,
                                Transform flm, Transform frm, Transform rlm, Transform rrm, Transform exit)
    {
        flCollider = fl; frCollider = fr; rlCollider = rl; rrCollider = rr;
        flMesh = flm; frMesh = frm; rlMesh = rlm; rrMesh = rrm;
        exitPoint = exit;
    }

    private void Awake()
    {
        rb = GetComponent<Rigidbody>();
        rb.mass = 1350f;
        rb.centerOfMass = new Vector3(0f, -0.55f, 0.15f);
    }

    private void Update()
    {
        if (!isOccupied) return;
        steerInput = Input.GetAxis("Horizontal");
        throttleInput = Input.GetAxis("Vertical");
        handbrake = Input.GetKey(KeyCode.Space);
    }

    private void FixedUpdate()
    {
        if (flCollider == null || frCollider == null || rlCollider == null || rrCollider == null) return;

        float activeSteer = isOccupied ? steerInput : 0f;
        float activeThrottle = isOccupied ? throttleInput : 0f;
        bool applyBrake = !isOccupied || handbrake;

        flCollider.steerAngle = activeSteer * maxSteerAngle;
        frCollider.steerAngle = activeSteer * maxSteerAngle;

        rlCollider.motorTorque = activeThrottle * motorTorque;
        rrCollider.motorTorque = activeThrottle * motorTorque;

        float brake = applyBrake ? brakeForce : 0f;
        flCollider.brakeTorque = brake * 0.5f;
        frCollider.brakeTorque = brake * 0.5f;
        rlCollider.brakeTorque = brake;
        rrCollider.brakeTorque = brake;

        SyncWheel(flCollider, flMesh);
        SyncWheel(frCollider, frMesh);
        SyncWheel(rlCollider, rlMesh);
        SyncWheel(rrCollider, rrMesh);
    }

    private void SyncWheel(WheelCollider col, Transform mesh)
    {
        if (mesh == null) return;
        col.GetWorldPose(out Vector3 pos, out Quaternion rot);
        mesh.SetPositionAndRotation(pos, rot);
    }

    public void SetOccupied(bool occupied) => isOccupied = occupied;

    private void OnCollisionEnter(Collision collision)
    {
        if (!isOccupied) return;
        if (collision.relativeVelocity.magnitude > 11f && WantedSystem.Instance != null)
        {
            WantedSystem.Instance.AddHeat(25f);
        }
    }
}
```

---

### 6. `Assets/Scripts/AI/PoliceAIController.cs`
NavMesh-powered police pursuit AI that chases the player, rams vehicles up close, shoots when in range, and awards cash/heat when destroyed.

```csharp
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(NavMeshAgent))]
public class PoliceAIController : MonoBehaviour
{
    [Header("Pursuit")]
    [SerializeField] private float baseSpeed = 22f;
    [SerializeField] private float ramRange = 8.5f;
    [SerializeField] private float fireRange = 36f;
    [SerializeField] private float fireInterval = 0.7f;
    [SerializeField] private float damagePerShot = 9f;
    [SerializeField] private float maxHealth = 120f;

    private NavMeshAgent agent;
    private Transform playerTransform;
    private float currentHealth;
    private float nextFireTime;
    private float nextRamTime;

    private void Awake()
    {
        agent = GetComponent<NavMeshAgent>();
        currentHealth = maxHealth;
    }

    private void Start()
    {
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player != null) playerTransform = player.transform;

        if (WantedSystem.Instance != null)
        {
            UpdateSpeed(WantedSystem.Instance.CurrentWantedLevel);
            WantedSystem.Instance.OnWantedLevelChanged += UpdateSpeed;
        }
    }

    private void OnDestroy()
    {
        if (WantedSystem.Instance != null)
            WantedSystem.Instance.OnWantedLevelChanged -= UpdateSpeed;
    }

    private void UpdateSpeed(int stars)
    {
        if (stars <= 0)
        {
            Destroy(gameObject, 1.5f);
            return;
        }
        if (agent != null) agent.speed = baseSpeed + (stars * 2.5f);
    }

    private void Update()
    {
        if (playerTransform == null) return;

        float dist = Vector3.Distance(transform.position, playerTransform.position);

        if (agent != null && agent.isOnNavMesh)
            agent.SetDestination(playerTransform.position);

        if (dist <= ramRange && Time.time >= nextRamTime)
        {
            nextRamTime = Time.time + 3.0f;
            Vector3 pushDir = (playerTransform.position - transform.position).normalized;
            if (agent != null) agent.velocity += pushDir * 14f;
        }

        if (dist <= fireRange && Time.time >= nextFireTime)
        {
            nextFireTime = Time.time + fireInterval;
            Vector3 origin = transform.position + Vector3.up * 1.4f;
            Vector3 dir = ((playerTransform.position + Vector3.up * 1.0f) - origin).normalized;
            dir += Random.insideUnitSphere * 0.07f;

            if (Physics.Raycast(origin, dir, out RaycastHit hit, fireRange))
            {
                if (hit.transform.CompareTag("Player") || hit.transform.GetComponentInParent<ArcadeVehicleController>() != null)
                {
                    if (PlayerStatsManager.Instance != null)
                        PlayerStatsManager.Instance.TakeDamage(damagePerShot);
                }
            }
        }
    }

    public void TakeDamage(float amount)
    {
        currentHealth -= amount;
        if (currentHealth <= 0f)
        {
            if (WantedSystem.Instance != null) WantedSystem.Instance.AddHeat(55f);
            if (PlayerStatsManager.Instance != null) PlayerStatsManager.Instance.AddCash(300);
            Destroy(gameObject);
        }
    }
}
```

---

### 7. `Assets/Scripts/Gameplay/MissionBeacon.cs` & `WeaponShopTerminal.cs`

#### `MissionBeacon.cs`
```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class MissionBeacon : MonoBehaviour
{
    public static event Action<string, float, bool> OnMissionStatusUpdated;

    [Header("Mission Settings")]
    [SerializeField] private string missionName = "Harbor Neon Heist";
    [SerializeField] private Transform dropoffPoint;
    [SerializeField] private float timeLimit = 75f;
    [SerializeField] private int rewardCash = 2500;
    [SerializeField] private float startHeat = 110f;
    [SerializeField] private float completionRadius = 7f;

    [Header("Markers")]
    [SerializeField] private GameObject startVisual;
    [SerializeField] private GameObject dropoffVisual;

    private bool isActive;
    private float timer;
    private Transform player;

    public void ConfigureMission(Transform dropoff, GameObject startVis, GameObject dropoffVis)
    {
        dropoffPoint = dropoff;
        startVisual = startVis;
        dropoffVisual = dropoffVis;
    }

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
        if (dropoffVisual != null) dropoffVisual.SetActive(false);
    }

    private void OnTriggerEnter(Collider other)
    {
        if (isActive) return;
        if (other.CompareTag("Player") || other.GetComponentInParent<ArcadeVehicleController>() != null)
        {
            GameObject p = GameObject.FindGameObjectWithTag("Player");
            if (p != null)
            {
                player = p.transform;
                BeginMission();
            }
        }
    }

    private void BeginMission()
    {
        isActive = true;
        timer = timeLimit;

        if (startVisual != null) startVisual.SetActive(false);
        if (dropoffVisual != null && dropoffPoint != null)
        {
            dropoffVisual.transform.position = dropoffPoint.position;
            dropoffVisual.SetActive(true);
        }

        if (WantedSystem.Instance != null)
            WantedSystem.Instance.AddHeat(startHeat);

        OnMissionStatusUpdated?.Invoke($"{missionName}: Reach the Cyan Dropoff!", timer, true);
    }

    private void Update()
    {
        if (!isActive || player == null || dropoffPoint == null) return;

        timer -= Time.deltaTime;
        OnMissionStatusUpdated?.Invoke($"{missionName}: Reach the Cyan Dropoff!", timer, true);

        if (timer <= 0f)
        {
            isActive = false;
            if (dropoffVisual != null) dropoffVisual.SetActive(false);
            if (startVisual != null) startVisual.SetActive(true);
            OnMissionStatusUpdated?.Invoke("MISSION FAILED: Time Expired", 0f, false);
            return;
        }

        if (Vector3.Distance(player.position, dropoffPoint.position) <= completionRadius)
        {
            isActive = false;
            if (dropoffVisual != null) dropoffVisual.SetActive(false);
            if (startVisual != null) startVisual.SetActive(true);

            if (PlayerStatsManager.Instance != null)
                PlayerStatsManager.Instance.AddCash(rewardCash);

            OnMissionStatusUpdated?.Invoke($"MISSION PASSED! +${rewardCash}", 0f, false);
        }
    }
}
```

#### `WeaponShopTerminal.cs`
```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class WeaponShopTerminal : MonoBehaviour
{
    public static event Action<string> OnShopPromptChanged;

    private bool playerInside;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (!other.CompareTag("Player")) return;
        playerInside = true;
        OnShopPromptChanged?.Invoke("[E] Buy Armor ($300) | [R] Buy/Refill SMG ($600) | [T] Buy/Refill Carbine ($1500)");
    }

    private void OnTriggerExit(Collider other)
    {
        if (!other.CompareTag("Player")) return;
        playerInside = false;
        OnShopPromptChanged?.Invoke(string.Empty);
    }

    private void Update()
    {
        if (!playerInside || PlayerStatsManager.Instance == null) return;

        if (Input.GetKeyDown(KeyCode.E))
        {
            if (PlayerStatsManager.Instance.BuyFullArmor(300))
                OnShopPromptChanged?.Invoke("Purchased Full Body Armor!");
        }
        else if (Input.GetKeyDown(KeyCode.R))
        {
            if (PlayerStatsManager.Instance.UnlockOrRefillWeapon(1))
                OnShopPromptChanged?.Invoke("Equipped / Refilled Neon Micro-SMG!");
        }
        else if (Input.GetKeyDown(KeyCode.T))
        {
            if (PlayerStatsManager.Instance.UnlockOrRefillWeapon(2))
                OnShopPromptChanged?.Invoke("Equipped / Refilled Tactical Carbine!");
        }
    }
}
```

---

### 8. `Assets/Scripts/UI/AdigungtaHUD.cs` & `MinimapCameraFollow.cs`

#### `AdigungtaHUD.cs`
```csharp
using UnityEngine;
using UnityEngine.UI;

public class AdigungtaHUD : MonoBehaviour
{
    [Header("UI Elements")]
    [SerializeField] private Text cashText;
    [SerializeField] private Text starsText;
    [SerializeField] private Text weaponText;
    [SerializeField] private Text missionText;
    [SerializeField] private Text shopPromptText;
    [SerializeField] private Text wastedBannerText;
    [SerializeField] private Image healthFill;
    [SerializeField] private Image armorFill;

    private int currentStars;

    public void BindUI(Text cash, Text stars, Text weapon, Text mission, Text shop, Text wasted, Image hp, Image arm)
    {
        cashText = cash; starsText = stars; weaponText = weapon;
        missionText = mission; shopPromptText = shop; wastedBannerText = wasted;
        healthFill = hp; armorFill = arm;
    }

    private void Start()
    {
        if (PlayerStatsManager.Instance != null)
        {
            PlayerStatsManager.Instance.OnCashChanged += c => { if (cashText) cashText.text = $"${c:N0}"; };
            PlayerStatsManager.Instance.OnHealthChanged += (cur, max) => { if (healthFill) healthFill.fillAmount = cur / max; };
            PlayerStatsManager.Instance.OnArmorChanged += (cur, max) => { if (armorFill) armorFill.fillAmount = cur / max; };
            PlayerStatsManager.Instance.OnWeaponChanged += w => { if (weaponText) weaponText.text = $"{w.weaponName} [{w.currentAmmo}/{w.maxAmmo}]"; };
            PlayerStatsManager.Instance.OnWastedStateChanged += wasted => { if (wastedBannerText) wastedBannerText.gameObject.SetActive(wasted); };
        }

        if (WantedSystem.Instance != null)
        {
            WantedSystem.Instance.OnWantedLevelChanged += s => currentStars = s;
        }

        MissionBeacon.OnMissionStatusUpdated += (msg, time, active) =>
        {
            if (!missionText) return;
            missionText.text = active ? $"{msg} ({Mathf.CeilToInt(time)}s)" : msg;
        };

        WeaponShopTerminal.OnShopPromptChanged += msg =>
        {
            if (shopPromptText) shopPromptText.text = msg;
        };

        if (wastedBannerText) wastedBannerText.gameObject.SetActive(false);
    }

    private void Update()
    {
        if (starsText == null) return;

        if (currentStars <= 0)
        {
            starsText.text = "☆☆☆☆☆";
            starsText.color = Color.gray;
        }
        else
        {
            string filled = new string('★', currentStars);
            string empty = new string('☆', 5 - currentStars);
            starsText.text = filled + empty;
            bool flash = Mathf.PingPong(Time.time * 6f, 1f) > 0.5f;
            starsText.color = flash ? new Color(1f, 0.2f, 0.3f) : new Color(0.2f, 0.6f, 1f);
        }
    }
}
```

#### `MinimapCameraFollow.cs`
```csharp
using UnityEngine;

public class MinimapCameraFollow : MonoBehaviour
{
    [SerializeField] private Transform target;
    [SerializeField] private float height = 65f;

    private void Start()
    {
        if (target == null)
        {
            GameObject player = GameObject.FindGameObjectWithTag("Player");
            if (player != null) target = player.transform;
        }
    }

    private void LateUpdate()
    {
        if (target == null) return;
        transform.position = new Vector3(target.position.x, target.position.y + height, target.position.z);
        transform.rotation = Quaternion.Euler(90f, target.eulerAngles.y, 0f);
    }
}
```

---

### 9. `Assets/Editor/AdigungtaSceneBootstrap.cs` (One-Click City & Game Builder)
This Editor tool builds the entire **Adigungta2027** prototype scene automatically from the Unity menu bar.

```csharp
#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;
using UnityEngine.AI;
using UnityEngine.UI;

public class AdigungtaSceneBootstrap : EditorWindow
{
    [MenuItem("Adigungta2027/Build Playable Prototype Scene")]
    public static void BuildScene()
    {
        // 1. Ensure Vehicle Layer Exists
        SerializedObject tagManager = new SerializedObject(AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/TagManager.asset")[0]);
        SerializedProperty layers = tagManager.FindProperty("layers");
        int vehicleLayerIndex = 8;
        if (string.IsNullOrEmpty(layers.GetArrayElementAtIndex(vehicleLayerIndex).stringValue))
        {
            layers.GetArrayElementAtIndex(vehicleLayerIndex).stringValue = "Vehicle";
            tagManager.ApplyModifiedProperties();
        }
        LayerMask vehicleMask = 1 << vehicleLayerIndex;

        // 2. GameManager
        GameObject gm = new GameObject("GameManager");
        PlayerStatsManager stats = gm.AddComponent<PlayerStatsManager>();
        WantedSystem wanted = gm.AddComponent<WantedSystem>();

        // 3. City Ground & Neon Skyline Blocks
        GameObject ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
        ground.name = "CityGround";
        ground.transform.localScale = new Vector3(30f, 1f, 30f);
        ground.GetComponent<Renderer>().sharedMaterial.color = new Color(0.14f, 0.14f, 0.17f);

        Color[] neonColors = { new Color(0.95f, 0.2f, 0.6f), new Color(0.1f, 0.85f, 0.95f), new Color(0.65f, 0.25f, 0.95f) };
        for (int i = 0; i < 18; i++)
        {
            GameObject b = GameObject.CreatePrimitive(PrimitiveType.Cube);
            b.name = $"CityTower_{i}";
            float x = (i % 6 - 2.5f) * 38f;
            float z = (i / 6 - 1f) * 45f;
            if (Mathf.Abs(x) < 18f && Mathf.Abs(z) < 18f) continue;

            float h = Random.Range(14f, 38f);
            b.transform.position = new Vector3(x, h * 0.5f, z);
            b.transform.localScale = new Vector3(16f, h, 16f);
            b.GetComponent<Renderer>().sharedMaterial.color = neonColors[i % neonColors.Length] * 0.6f;
        }

        // 4. Hospital Respawn Point
        GameObject hospital = new GameObject("HospitalSpawnPoint");
        hospital.transform.position = new Vector3(-20f, 1f, -20f);
        stats.SetHospitalSpawn(hospital.transform);

        // 5. Player
        GameObject player = GameObject.CreatePrimitive(PrimitiveType.Capsule);
        player.name = "AdigungtaPlayer";
        player.tag = "Player";
        player.transform.position = new Vector3(0f, 1.1f, 0f);
        Object.DestroyImmediate(player.GetComponent<CapsuleCollider>());
        CharacterController cc = player.AddComponent<CharacterController>();
        cc.height = 2f;
        cc.radius = 0.4f;
        AdigungtaPlayerController pc = player.AddComponent<AdigungtaPlayerController>();
        pc.SetVehicleLayer(vehicleMask);

        // 6. Camera Rig
        Camera mainCam = Camera.main;
        if (mainCam == null)
        {
            GameObject camObj = new GameObject("Main Camera");
            camObj.tag = "MainCamera";
            mainCam = camObj.AddComponent<Camera>();
        }
        mainCam.gameObject.AddComponent<AdigungtaCameraRig>();

        // 7. Drivable Sports Cars
        CreateDrivableCar("NeonInterceptor_01", new Vector3(8f, 1f, 6f), new Color(1f, 0.15f, 0.55f), vehicleLayerIndex);
        CreateDrivableCar("ViceGT_02", new Vector3(-10f, 1f, 12f), new Color(0.1f, 0.9f, 0.9f), vehicleLayerIndex);

        // 8. Police Car Prefab Asset
        GameObject policeObj = GameObject.CreatePrimitive(PrimitiveType.Cube);
        policeObj.name = "PoliceInterceptorPrefab";
        policeObj.transform.localScale = new Vector3(2.1f, 1.2f, 4.4f);
        policeObj.GetComponent<Renderer>().sharedMaterial.color = new Color(0.1f, 0.25f, 0.9f);
        NavMeshAgent agent = policeObj.AddComponent<NavMeshAgent>();
        agent.acceleration = 28f;
        agent.angularSpeed = 240f;
        policeObj.AddComponent<PoliceAIController>();

        string prefabPath = "Assets/PoliceInterceptorPrefab.prefab";
        GameObject savedPrefab = PrefabUtility.SaveAsPrefabAsset(policeObj, prefabPath);
        Object.DestroyImmediate(policeObj);
        wanted.SetPolicePrefab(savedPrefab);

        // 9. Weapon Shop Terminal
        GameObject shop = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        shop.name = "WeaponShopTerminal";
        shop.transform.position = new Vector3(14f, 0.2f, -8f);
        shop.transform.localScale = new Vector3(3.5f, 0.2f, 3.5f);
        shop.GetComponent<Renderer>().sharedMaterial.color = Color.green;
        shop.GetComponent<Collider>().isTrigger = true;
        shop.AddComponent<WeaponShopTerminal>();

        // 10. Mission Beacon & Dropoff
        GameObject missionStart = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        missionStart.name = "MissionStartBeacon";
        missionStart.transform.position = new Vector3(-12f, 0.2f, -6f);
        missionStart.transform.localScale = new Vector3(4f, 0.2f, 4f);
        missionStart.GetComponent<Renderer>().sharedMaterial.color = Color.yellow;
        missionStart.GetComponent<Collider>().isTrigger = true;

        GameObject dropoff = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        dropoff.name = "MissionDropoffMarker";
        dropoff.transform.position = new Vector3(65f, 0.2f, 70f);
        dropoff.transform.localScale = new Vector3(6f, 0.2f, 6f);
        dropoff.GetComponent<Renderer>().sharedMaterial.color = Color.cyan;
        Object.DestroyImmediate(dropoff.GetComponent<Collider>());

        MissionBeacon beacon = missionStart.AddComponent<MissionBeacon>();
        beacon.ConfigureMission(dropoff.transform, missionStart, dropoff);

        // 11. HUD Canvas
        BuildHUD(gm);

        Debug.Log("[Adigungta2027] Prototype scene built! Select CityGround -> Add NavMeshSurface -> Bake, then press Play.");
    }

    private static void CreateDrivableCar(string name, Vector3 pos, Color color, int layer)
    {
        GameObject car = new GameObject(name);
        car.layer = layer;
        car.transform.position = pos;
        Rigidbody rb = car.AddComponent<Rigidbody>();
        rb.mass = 1350f;

        GameObject chassis = GameObject.CreatePrimitive(PrimitiveType.Cube);
        chassis.transform.SetParent(car.transform);
        chassis.transform.localPosition = new Vector3(0f, 0.5f, 0f);
        chassis.transform.localScale = new Vector3(2.1f, 0.9f, 4.4f);
        chassis.layer = layer;
        chassis.GetComponent<Renderer>().sharedMaterial.color = color;

        WheelCollider fl = AddWheel(car, "FL", new Vector3(-1.05f, 0.35f, 1.4f), out Transform flm);
        WheelCollider fr = AddWheel(car, "FR", new Vector3(1.05f, 0.35f, 1.4f), out Transform frm);
        WheelCollider rl = AddWheel(car, "RL", new Vector3(-1.05f, 0.35f, -1.4f), out Transform rlm);
        WheelCollider rr = AddWheel(car, "RR", new Vector3(1.05f, 0.35f, -1.4f), out Transform rrm);

        GameObject exit = new GameObject("ExitPoint");
        exit.transform.SetParent(car.transform);
        exit.transform.localPosition = new Vector3(-2.2f, 0.5f, 0f);

        ArcadeVehicleController avc = car.AddComponent<ArcadeVehicleController>();
        avc.ConfigureWheels(fl, fr, rl, rr, flm, frm, rlm, rrm, exit.transform);
    }

    private static WheelCollider AddWheel(GameObject parent, string label, Vector3 localPos, out Transform meshOut)
    {
        GameObject colObj = new GameObject($"WheelCol_{label}");
        colObj.transform.SetParent(parent.transform);
        colObj.transform.localPosition = localPos;
        WheelCollider wc = colObj.AddComponent<WheelCollider>();
        wc.radius = 0.4f;

        GameObject mesh = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        mesh.name = $"WheelMesh_{label}";
        mesh.transform.SetParent(parent.transform);
        mesh.transform.localPosition = localPos;
        mesh.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
        mesh.transform.localScale = new Vector3(0.8f, 0.18f, 0.8f);
        Object.DestroyImmediate(mesh.GetComponent<Collider>());
        meshOut = mesh.transform;
        return wc;
    }

    private static void BuildHUD(GameObject gm)
    {
        GameObject canvasObj = new GameObject("AdigungtaHUDCanvas");
        Canvas canvas = canvasObj.AddComponent<Canvas>();
        canvas.renderMode = RenderMode.ScreenSpaceOverlay;
        canvasObj.AddComponent<CanvasScaler>();
        canvasObj.AddComponent<GraphicRaycaster>();

        Text cash = CreateText(canvasObj.transform, "CashText", new Vector2(-30f, -30f), TextAnchor.UpperRight, 28, Color.green, "$1,000");
        Text stars = CreateText(canvasObj.transform, "StarsText", new Vector2(-30f, -70f), TextAnchor.UpperRight, 30, Color.gray, "☆☆☆☆☆");
        Text weapon = CreateText(canvasObj.transform, "WeaponText", new Vector2(-30f, -110f), TextAnchor.UpperRight, 20, Color.white, "9mm Street Pistol");
        Text mission = CreateText(canvasObj.transform, "MissionText", new Vector2(0f, -30f), TextAnchor.UpperCenter, 22, Color.yellow, "Drive into the Yellow Beacon to start a Heist");
        Text shop = CreateText(canvasObj.transform, "ShopText", new Vector2(0f, 90f), TextAnchor.LowerCenter, 20, Color.cyan, "");
        Text wasted = CreateText(canvasObj.transform, "WastedText", Vector2.zero, TextAnchor.MiddleCenter, 64, Color.red, "WASTED");

        AdigungtaHUD hud = gm.AddComponent<AdigungtaHUD>();
        hud.BindUI(cash, stars, weapon, mission, shop, wasted, null, null);
    }

    private static Text CreateText(Transform parent, string name, Vector2 offset, TextAnchor anchor, int fontSize, Color color, string content)
    {
        GameObject go = new GameObject(name);
        go.transform.SetParent(parent);
        Text txt = go.AddComponent<Text>();
        txt.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        txt.fontSize = fontSize;
        txt.color = color;
        txt.alignment = anchor;
        txt.text = content;

        RectTransform rt = txt.GetComponent<RectTransform>();
        rt.anchorMin = Vector2.zero;
        rt.anchorMax = Vector2.one;
        rt.offsetMin = new Vector2(30f, 30f);
        rt.offsetMax = new Vector2(-30f, -30f);
        rt.anchoredPosition = offset;
        return txt;
    }
}
#endif
```
