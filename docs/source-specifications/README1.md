# Adigungta2027 — Core Gameplay Systems (v1.0)

**Yes — all four of those scripts (`AdigungtaCameraRig.cs`, `PoliceAIController.cs`, `PlayerStatsManager.cs`, and `MissionBeacon.cs`) were included and expanded in the original `README.md`.**

For convenience and clean repository organization, this standalone **`README1.md`** contains the exact standalone versions of those four core systems along with the step-by-step Unity Scene Checklist so you can download and drop them directly into your project.

---

## Folder Structure

```text
Adigungta2027/
└── Assets/
    └── Scripts/
        ├── Camera/
        │   └── AdigungtaCameraRig.cs
        ├── AI/
        │   └── PoliceAIController.cs
        ├── Core/
        │   └── PlayerStatsManager.cs
        └── Gameplay/
            └── MissionBeacon.cs
```

---

## 1. Third-Person Camera Rig (`Assets/Scripts/Camera/AdigungtaCameraRig.cs`)

Attach this script to your **Main Camera**. It provides mouse-orbit control, wall-collision avoidance so the camera never clips inside buildings, and dynamic FOV/zoom adjustment when driving at high speeds.

```csharp
using UnityEngine;

public class AdigungtaCameraRig : MonoBehaviour
{
    [Header("Targets")]
    [SerializeField] private Transform playerTarget;
    [SerializeField] private Vector3 onFootOffset = new Vector3(0.6f, 1.7f, 0f);
    [SerializeField] private Vector3 drivingOffset = new Vector3(0f, 2.2f, 0f);

    [Header("Orbit & Distance")]
    [SerializeField] private float mouseSensitivity = 3.2f;
    [SerializeField] private float onFootDistance = 4.2f;
    [SerializeField] private float drivingDistance = 6.8f;
    [SerializeField] private float minPitch = -35f;
    [SerializeField] private float maxPitch = 70f;
    [SerializeField] private float positionSmoothTime = 0.08f;

    [Header("Dynamic FOV & Collision")]
    [SerializeField] private float baseFOV = 60f;
    [SerializeField] private float maxSpeedFOV = 78f;
    [SerializeField] private LayerMask collisionLayers;
    [SerializeField] private float cameraRadius = 0.25f;

    private Camera cam;
    private float yaw;
    private float pitch = 15f;
    private Vector3 currentVelocity;
    private Transform activeTarget;
    private Rigidbody activeVehicleRb;
    private bool isDriving;

    private void Awake()
    {
        cam = GetComponent<Camera>();
        Cursor.lockState = CursorLockMode.Locked;
        Cursor.visible = false;

        if (playerTarget == null)
        {
            GameObject player = GameObject.FindGameObjectWithTag("Player");
            if (player != null) playerTarget = player.transform;
        }
        activeTarget = playerTarget;
    }

    private void LateUpdate()
    {
        if (playerTarget == null) return;

        DetectPlayerState();
        HandleRotationInput();
        UpdateCameraTransform();
        UpdateDynamicFOV();
    }

    private void DetectPlayerState()
    {
        ArcadeVehicleController[] vehicles = FindObjectsByType<ArcadeVehicleController>(FindObjectsSortMode.None);
        ArcadeVehicleController occupiedCar = null;

        foreach (var car in vehicles)
        {
            if (car.IsOccupied)
            {
                occupiedCar = car;
                break;
            }
        }

        if (occupiedCar != null)
        {
            isDriving = true;
            activeTarget = occupiedCar.transform;
            activeVehicleRb = occupiedCar.GetComponent<Rigidbody>();
        }
        else
        {
            isDriving = false;
            activeTarget = playerTarget;
            activeVehicleRb = null;
        }
    }

    private void HandleRotationInput()
    {
        yaw += Input.GetAxis("Mouse X") * mouseSensitivity;
        pitch -= Input.GetAxis("Mouse Y") * mouseSensitivity;
        pitch = Mathf.Clamp(pitch, minPitch, maxPitch);

        // Gentle auto-align behind vehicle when moving forward without mouse input
        if (isDriving && Mathf.Abs(Input.GetAxis("Mouse X")) < 0.05f && activeVehicleRb != null)
        {
            if (activeVehicleRb.linearVelocity.magnitude > 5f)
            {
                float targetYaw = activeTarget.eulerAngles.y;
                yaw = Mathf.LerpAngle(yaw, targetYaw, Time.deltaTime * 1.8f);
            }
        }
    }

    private void UpdateCameraTransform()
    {
        Quaternion rotation = Quaternion.Euler(pitch, yaw, 0f);
        Vector3 focusOffset = isDriving ? drivingOffset : onFootOffset;
        Vector3 pivotPoint = activeTarget.position + activeTarget.TransformDirection(focusOffset);

        float desiredDistance = isDriving ? drivingDistance : onFootDistance;
        Vector3 desiredPosition = pivotPoint - (rotation * Vector3.forward * desiredDistance);

        // Prevent camera from clipping through walls/buildings
        if (Physics.SphereCast(pivotPoint, cameraRadius, (desiredPosition - pivotPoint).normalized, out RaycastHit hit, desiredDistance, collisionLayers))
        {
            desiredPosition = pivotPoint + (desiredPosition - pivotPoint).normalized * Mathf.Max(0.8f, hit.distance - 0.1f);
        }

        transform.position = Vector3.SmoothDamp(transform.position, desiredPosition, ref currentVelocity, positionSmoothTime);
        transform.rotation = rotation;
    }

    private void UpdateDynamicFOV()
    {
        if (cam == null) return;
        float targetFOV = baseFOV;

        if (isDriving && activeVehicleRb != null)
        {
            float speedFactor = Mathf.Clamp01(activeVehicleRb.linearVelocity.magnitude / 35f);
            targetFOV = Mathf.Lerp(baseFOV, maxSpeedFOV, speedFactor);
        }

        cam.fieldOfView = Mathf.Lerp(cam.fieldOfView, targetFOV, Time.deltaTime * 5f);
    }
}
```

---

## 2. Police Chase AI & Pursuit (`Assets/Scripts/AI/PoliceAIController.cs`)

Attach this script to your **Police Car Prefab** (which must have a `NavMeshAgent` and a `Rigidbody`). Bake a NavMesh on your city roads in Unity (`Window > AI > Navigation`). The police will pursue the player, perform aggressive ramming maneuvers up close, and open fire when in range.

```csharp
using UnityEngine;
using UnityEngine.AI;

[RequireComponent(typeof(NavMeshAgent))]
public class PoliceAIController : MonoBehaviour
{
    [Header("Pursuit Settings")]
    [SerializeField] private float baseChaseSpeed = 24f;
    [SerializeField] private float ramDistance = 9f;
    [SerializeField] private float ramForce = 18f;
    [SerializeField] private float engagementRange = 35f;

    [Header("Combat & Damage")]
    [SerializeField] private Transform gunMuzzle;
    [SerializeField] private float fireCooldown = 0.65f;
    [SerializeField] private float weaponDamage = 12f;
    [SerializeField] private float maxHealth = 150f;

    private NavMeshAgent agent;
    private Transform playerTransform;
    private float currentHealth;
    private float nextFireTime;
    private float nextRamTime;
    private int currentWantedStars;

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
            WantedSystem.Instance.OnWantedLevelChanged += HandleWantedLevelChanged;
        }
    }

    private void OnDestroy()
    {
        if (WantedSystem.Instance != null)
        {
            WantedSystem.Instance.OnWantedLevelChanged -= HandleWantedLevelChanged;
        }
    }

    private void HandleWantedLevelChanged(int newLevel)
    {
        currentWantedStars = newLevel;
        if (currentWantedStars <= 0)
        {
            // Player escaped; despawn unit
            Destroy(gameObject, 2f);
        }
        else
        {
            agent.speed = baseChaseSpeed + (currentWantedStars * 2.5f);
        }
    }

    private void Update()
    {
        if (playerTransform == null) return;

        float distanceToPlayer = Vector3.Distance(transform.position, playerTransform.position);

        // Update destination continuously
        if (agent.isOnNavMesh)
        {
            agent.SetDestination(playerTransform.position);
        }

        // Attempt PIT / Ram maneuver when close
        if (distanceToPlayer <= ramDistance && Time.time >= nextRamTime)
        {
            PerformRamManeuver();
        }

        // Fire at player when within engagement range and line of sight
        if (distanceToPlayer <= engagementRange && Time.time >= nextFireTime)
        {
            AttemptShootPlayer();
        }
    }

    private void PerformRamManeuver()
    {
        nextRamTime = Time.time + 3.5f;
        Vector3 dirToPlayer = (playerTransform.position - transform.position).normalized;
        agent.velocity += dirToPlayer * ramForce;
    }

    private void AttemptShootPlayer()
    {
        nextFireTime = Time.time + fireCooldown;
        Vector3 origin = gunMuzzle != null ? gunMuzzle.position : transform.position + Vector3.up * 1.5f;
        Vector3 targetCenter = playerTransform.position + Vector3.up * 1.0f;
        Vector3 direction = (targetCenter - origin).normalized;

        // Add slight spread so police aren't 100% accurate
        direction += Random.insideUnitSphere * 0.06f;

        if (Physics.Raycast(origin, direction, out RaycastHit hit, engagementRange))
        {
            if (hit.transform.CompareTag("Player") || hit.transform.GetComponentInParent<ArcadeVehicleController>() != null)
            {
                PlayerStatsManager stats = FindFirstObjectByType<PlayerStatsManager>();
                if (stats != null)
                {
                    stats.TakeDamage(weaponDamage);
                }
            }
        }
    }

    public void TakeDamage(float amount)
    {
        currentHealth -= amount;
        if (currentHealth <= 0f)
        {
            if (WantedSystem.Instance != null) WantedSystem.Instance.AddHeat(60f);
            if (PlayerStatsManager.Instance != null) PlayerStatsManager.Instance.AddCash(250);
            Destroy(gameObject);
        }
    }
}
```

---

## 3. Mission, Health & Cash Economy System

### A. `Assets/Scripts/Core/PlayerStatsManager.cs` (Cash, Health, Wasted/Hospital Respawn)

```csharp
using System;
using UnityEngine;

public class PlayerStatsManager : MonoBehaviour
{
    public static PlayerStatsManager Instance { get; private set; }

    public event Action<int> OnCashChanged;
    public event Action<float, float> OnHealthChanged;
    public event Action OnPlayerWasted;

    [Header("Economy & Health")]
    [SerializeField] private int startingCash = 500;
    [SerializeField] private float maxHealth = 100f;
    [SerializeField] private int hospitalBill = 200;
    [SerializeField] private Transform hospitalSpawnPoint;

    private int currentCash;
    private float currentHealth;
    private bool isWasted;

    public int CurrentCash => currentCash;

    private void Awake()
    {
        if (Instance != null && Instance != this) { Destroy(gameObject); return; }
        Instance = this;
    }

    private void Start()
    {
        currentCash = startingCash;
        currentHealth = maxHealth;
        OnCashChanged?.Invoke(currentCash);
        OnHealthChanged?.Invoke(currentHealth, maxHealth);
    }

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

    public void TakeDamage(float amount)
    {
        if (isWasted) return;

        currentHealth = Mathf.Clamp(currentHealth - amount, 0f, maxHealth);
        OnHealthChanged?.Invoke(currentHealth, maxHealth);

        if (currentHealth <= 0f)
        {
            TriggerWastedState();
        }
    }

    public void HealFull()
    {
        currentHealth = maxHealth;
        OnHealthChanged?.Invoke(currentHealth, maxHealth);
    }

    private void TriggerWastedState()
    {
        isWasted = true;
        OnPlayerWasted?.Invoke();
        Invoke(nameof(RespawnAtHospital), 3f);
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
    }
}
```

### B. `Assets/Scripts/Gameplay/MissionBeacon.cs` (Timed Getaway & Delivery Heist Loop)

```csharp
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class MissionBeacon : MonoBehaviour
{
    [Header("Mission Configuration")]
    [SerializeField] private string missionTitle = "Neon Coast Dropoff";
    [SerializeField] private Transform dropoffDestination;
    [SerializeField] private float timeLimitSeconds = 75f;
    [SerializeField] private int cashReward = 2500;
    [SerializeField] private float heatGeneratedOnStart = 120f;
    [SerializeField] private float completionRadius = 6f;

    [Header("Visuals")]
    [SerializeField] private GameObject startMarkerVisual;
    [SerializeField] private GameObject dropoffMarkerVisual;

    private bool missionActive;
    private float timeRemaining;
    private Transform playerTransform;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
        if (dropoffMarkerVisual != null) dropoffMarkerVisual.SetActive(false);
    }

    private void OnTriggerEnter(Collider other)
    {
        if (missionActive) return;

        if (other.CompareTag("Player") || other.GetComponentInParent<ArcadeVehicleController>() != null)
        {
            GameObject player = GameObject.FindGameObjectWithTag("Player");
            if (player != null)
            {
                playerTransform = player.transform;
                StartMission();
            }
        }
    }

    private void StartMission()
    {
        missionActive = true;
        timeRemaining = timeLimitSeconds;

        if (startMarkerVisual != null) startMarkerVisual.SetActive(false);
        if (dropoffMarkerVisual != null && dropoffDestination != null)
        {
            dropoffMarkerVisual.transform.position = dropoffDestination.position;
            dropoffMarkerVisual.SetActive(true);
        }

        if (WantedSystem.Instance != null && heatGeneratedOnStart > 0f)
        {
            WantedSystem.Instance.AddHeat(heatGeneratedOnStart);
        }

        Debug.Log($"[Adigungta2027] Mission Started: {missionTitle} | Time: {timeLimitSeconds}s");
    }

    private void Update()
    {
        if (!missionActive || playerTransform == null || dropoffDestination == null) return;

        timeRemaining -= Time.deltaTime;
        if (timeRemaining <= 0f)
        {
            FailMission();
            return;
        }

        float distToDropoff = Vector3.Distance(playerTransform.position, dropoffDestination.position);
        if (distToDropoff <= completionRadius)
        {
            CompleteMission();
        }
    }

    private void CompleteMission()
    {
        missionActive = false;
        if (dropoffMarkerVisual != null) dropoffMarkerVisual.SetActive(false);

        if (PlayerStatsManager.Instance != null)
        {
            PlayerStatsManager.Instance.AddCash(cashReward);
        }

        Debug.Log($"[Adigungta2027] Mission Passed! +${cashReward}");
    }

    private void FailMission()
    {
        missionActive = false;
        if (dropoffMarkerVisual != null) dropoffMarkerVisual.SetActive(false);
        if (startMarkerVisual != null) startMarkerVisual.SetActive(true);

        Debug.Log($"[Adigungta2027] Mission Failed: Time Expired.");
    }
}
```

---

## Quick Unity Scene Checklist to Wire Everything Up

1. **Tags & Layers:** Set your Player object's Tag to `Player`. Create a Layer named `Vehicle`, assign it to your cars, and select `Vehicle` in `AdigungtaPlayerController`'s **Vehicle Layer** dropdown.
2. **GameManager Object:** Create an empty GameObject named `GameManager` and attach `WantedSystem` and `PlayerStatsManager`.
3. **NavMesh:** Select your city road meshes, mark them as **Navigation Static**, and bake the NavMesh so `PoliceAIController` can navigate corners and chase you.
