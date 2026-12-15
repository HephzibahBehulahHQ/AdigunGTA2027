# Adigungta2027 — Module 9: Pause Menu, Cheat Code Terminal, Master Controls Overlay & Finale Boss Showdown

This final module (`README9.md`) completes **Adigungta2027** with a full Pause/Settings menu (`Escape`), a classic GTA-style Cheat Code Input Terminal (supporting `HESOYAM`, `AEZAKMI`, `FULLCLIP`, `TURBO`, and `CHAOS`), a live Controls Cheatsheet overlay (`F1`), and the **Endgame Syndicate Kingpin Heavy Gunship Finale**.

---

## Folder Structure (v9.0)

```text
Adigungta2027/
├── README9.md
└── Assets/
    ├── Editor/
    │   └── AdigungtaV9Bootstrap.cs
    └── Scripts/
        └── Endgame/
            ├── CheatCodeTerminal.cs
            ├── PauseAndControlsOverlay.cs
            └── SyndicateFinaleBossMission.cs
```

---

## 1. `Assets/Scripts/Endgame/CheatCodeTerminal.cs`

Supports classic cheat codes typed directly during gameplay:
- `HESOYAM` — Full Health, Full Armor & `+$25,000`
- `AEZAKMI` — Clear All Wanted Stars Instantly
- `FULLCLIP` — Unlock All Weapons, Max Ammo & Refill Grenades
- `TURBO` — Spawn a Neon Supercar right in front of you
- `CHAOS` — Trigger 5-Star Maximum Wanted Level

```csharp
using System;
using UnityEngine;

public class CheatCodeTerminal : MonoBehaviour
{
    public static event Action<string> OnCheatActivated;

    private string typedBuffer = string.Empty;

    private void Update()
    {
        foreach (char c in Input.inputString)
        {
            if (char.IsLetter(c))
            {
                typedBuffer += char.ToUpper(c);
                if (typedBuffer.Length > 16)
                    typedBuffer = typedBuffer.Substring(typedBuffer.Length - 16);

                CheckCheats();
            }
        }
    }

    private void CheckCheats()
    {
        if (typedBuffer.EndsWith("HESOYAM"))
        {
            typedBuffer = string.Empty;
            PlayerStatsManager.Instance?.HealFull();
            PlayerStatsManager.Instance?.BuyFullArmor(0);
            PlayerStatsManager.Instance?.AddCash(25000);
            OnCheatActivated?.Invoke("CHEAT ACTIVATED: Health, Armor & +$25,000!");
        }
        else if (typedBuffer.EndsWith("AEZAKMI"))
        {
            typedBuffer = string.Empty;
            WantedSystem.Instance?.ClearWantedLevel();
            OnCheatActivated?.Invoke("CHEAT ACTIVATED: Wanted Level Cleared!");
        }
        else if (typedBuffer.EndsWith("FULLCLIP"))
        {
            typedBuffer = string.Empty;
            if (PlayerStatsManager.Instance != null)
            {
                for (int i = 0; i < PlayerStatsManager.Instance.AllWeapons.Count; i++)
                {
                    PlayerStatsManager.Instance.AllWeapons[i].unlocked = true;
                    PlayerStatsManager.Instance.AllWeapons[i].currentAmmo = PlayerStatsManager.Instance.AllWeapons[i].maxAmmo;
                }
                PlayerStatsManager.Instance.EquipWeapon(2);
            }
            GameObject.FindGameObjectWithTag("Player")?.GetComponent<ThrowableGrenadeSystem>()?.RefillGrenades();
            OnCheatActivated?.Invoke("CHEAT ACTIVATED: Full Arsenal & Max Ammo!");
        }
        else if (typedBuffer.EndsWith("TURBO"))
        {
            typedBuffer = string.Empty;
            SpawnCheatSupercar();
            OnCheatActivated?.Invoke("CHEAT ACTIVATED: Spawned Neon Supercar!");
        }
        else if (typedBuffer.EndsWith("CHAOS"))
        {
            typedBuffer = string.Empty;
            WantedSystem.Instance?.AddHeat(500f);
            OnCheatActivated?.Invoke("CHEAT ACTIVATED: 5-STAR MAXIMUM HEAT!");
        }
    }

    private void SpawnCheatSupercar()
    {
        GameObject player = GameObject.FindGameObjectWithTag("Player");
        if (player == null) return;

        GameObject car = new GameObject("CheatNeonSupercar");
        car.layer = 8;
        car.transform.position = player.transform.position + player.transform.forward * 5.5f + Vector3.up * 0.8f;
        Rigidbody rb = car.AddComponent<Rigidbody>();
        rb.mass = 1150f;

        GameObject body = GameObject.CreatePrimitive(PrimitiveType.Cube);
        body.transform.SetParent(car.transform);
        body.transform.localPosition = new Vector3(0f, 0.45f, 0f);
        body.transform.localScale = new Vector3(2.1f, 0.8f, 4.5f);
        body.layer = 8;
        body.GetComponent<Renderer>().material.color = new Color(0.95f, 0.1f, 0.9f);

        WheelCollider fl = AddWheel(car, "FL", new Vector3(-1f, 0.35f, 1.4f), out Transform flm);
        WheelCollider fr = AddWheel(car, "FR", new Vector3(1f, 0.35f, 1.4f), out Transform frm);
        WheelCollider rl = AddWheel(car, "RL", new Vector3(-1f, 0.35f, -1.4f), out Transform rlm);
        WheelCollider rr = AddWheel(car, "RR", new Vector3(1f, 0.35f, -1.4f), out Transform rrm);

        GameObject exit = new GameObject("ExitPoint");
        exit.transform.SetParent(car.transform);
        exit.transform.localPosition = new Vector3(-2.2f, 0.5f, 0f);

        ArcadeVehicleController avc = car.AddComponent<ArcadeVehicleController>();
        avc.ConfigureWheels(fl, fr, rl, rr, flm, frm, rlm, rrm, exit.transform);
    }

    private WheelCollider AddWheel(GameObject parent, string label, Vector3 pos, out Transform mesh)
    {
        GameObject cObj = new GameObject($"Col_{label}");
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

## 2. `Assets/Scripts/Endgame/PauseAndControlsOverlay.cs`

```csharp
using UnityEngine;

public class PauseAndControlsOverlay : MonoBehaviour
{
    private bool isPaused;
    private bool showControls = true;

    private void Update()
    {
        if (Input.GetKeyDown(KeyCode.Escape))
        {
            isPaused = !isPaused;
            Time.timeScale = isPaused ? 0f : 1f;
            Cursor.lockState = isPaused ? CursorLockMode.None : CursorLockMode.Locked;
            Cursor.visible = isPaused;
        }

        if (Input.GetKeyDown(KeyCode.F1))
        {
            showControls = !showControls;
        }
    }

    private void OnGUI()
    {
        if (showControls && !isPaused)
        {
            GUI.Box(new Rect(15, 70, 310, 225), "ADIGUNGTA2027 CONTROLS [F1 Hide]");
            GUI.Label(new Rect(25, 95, 290, 195),
                "WASD: Move / Drive | Shift: Sprint / Nitro\n" +
                "F: Enter/Exit Car | Mouse0: Shoot / Drive-By\n" +
                "Mouse1: Sniper Zoom | G: Frag Grenade\n" +
                "V: Melee (Foot) / Vigilante (Car)\n" +
                "C: Taxi Shift | Q: Car Radio | H: Hire Crew\n" +
                "B: Buy Property | U: Tune Car | L: Launder\n" +
                "1/2/3: Weapons | F5: Save | F9: Load\n" +
                "Cheats: HESOYAM, AEZAKMI, FULLCLIP, TURBO");
        }

        if (isPaused)
        {
            GUI.Box(new Rect(Screen.width * 0.5f - 160, Screen.height * 0.5f - 120, 320, 240), "ADIGUNGTA2027 — PAUSED");

            if (GUI.Button(new Rect(Screen.width * 0.5f - 110, Screen.height * 0.5f - 65, 220, 38), "Resume Game [ESC]"))
            {
                isPaused = false;
                Time.timeScale = 1f;
                Cursor.lockState = CursorLockMode.Locked;
                Cursor.visible = false;
            }

            if (GUI.Button(new Rect(Screen.width * 0.5f - 110, Screen.height * 0.5f - 15, 220, 38), "Quick Save [F5]"))
            {
                SaveLoadSystem.Instance?.SaveGame();
            }

            if (GUI.Button(new Rect(Screen.width * 0.5f - 110, Screen.height * 0.5f + 35, 220, 38), "Quick Load [F9]"))
            {
                SaveLoadSystem.Instance?.LoadGame();
            }
        }
    }
}
```

---

## 3. `Assets/Scripts/Endgame/SyndicateFinaleBossMission.cs`

```csharp
using System;
using UnityEngine;

[RequireComponent(typeof(Collider))]
public class SyndicateFinaleBossMission : MonoBehaviour
{
    public static event Action<string> OnFinaleBanner;

    [SerializeField] private int finaleGrandPrize = 50000;

    private bool finaleActive;
    private HelicopterPursuitAI bossGunship;

    private void Start()
    {
        GetComponent<Collider>().isTrigger = true;
    }

    private void OnTriggerEnter(Collider other)
    {
        if (finaleActive) return;
        if (!other.CompareTag("Player")) return;

        StartFinaleShowdown();
    }

    private void StartFinaleShowdown()
    {
        finaleActive = true;
        WantedSystem.Instance?.AddHeat(450f);

        GameObject bossObj = new GameObject("KingpinHeavyGunship");
        bossObj.transform.position = transform.position + new Vector3(0f, 30f, 35f);

        GameObject body = GameObject.CreatePrimitive(PrimitiveType.Cube);
        body.transform.SetParent(bossObj.transform);
        body.transform.localScale = new Vector3(3.6f, 2.4f, 8.5f);
        body.GetComponent<Renderer>().material.color = new Color(0.85f, 0.05f, 0.15f);

        GameObject rotor = GameObject.CreatePrimitive(PrimitiveType.Cube);
        rotor.transform.SetParent(bossObj.transform);
        rotor.transform.localPosition = new Vector3(0f, 1.6f, 0f);
        rotor.transform.localScale = new Vector3(13f, 0.15f, 0.6f);

        bossGunship = bossObj.AddComponent<HelicopterPursuitAI>();
        bossGunship.SetRotor(rotor.transform);

        OnFinaleBanner?.Invoke("FINALE SHOWDOWN: Shoot Down the Kingpin Heavy Gunship ($50,000)!");
    }

    private void Update()
    {
        if (!finaleActive) return;

        if (bossGunship == null)
        {
            finaleActive = false;
            PlayerStatsManager.Instance?.AddCash(finaleGrandPrize);
            WantedSystem.Instance?.ClearWantedLevel();
            OnFinaleBanner?.Invoke($"ADIGUNGTA2027 CONQUERED! Kingpin Defeated (+${finaleGrandPrize:N0})!");
        }
    }
}
```

---

## 4. `Assets/Editor/AdigungtaV9Bootstrap.cs`

```csharp
#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

public class AdigungtaV9Bootstrap : EditorWindow
{
    [MenuItem("Adigungta2027/Install Module 9 (Cheats, Pause Menu & Finale Gunship Boss)")]
    public static void InstallModule9()
    {
        GameObject gm = GameObject.Find("GameManager") ?? new GameObject("GameManager");
        if (gm.GetComponent<CheatCodeTerminal>() == null) gm.AddComponent<CheatCodeTerminal>();
        if (gm.GetComponent<PauseAndControlsOverlay>() == null) gm.AddComponent<PauseAndControlsOverlay>();

        GameObject finaleTrigger = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
        finaleTrigger.name = "SyndicateFinaleShowdownBeacon";
        finaleTrigger.transform.position = new Vector3(0f, 0.3f, -88f);
        finaleTrigger.transform.localScale = new Vector3(11f, 0.35f, 11f);
        finaleTrigger.GetComponent<Renderer>().sharedMaterial.color = new Color(0.95f, 0.05f, 0.2f);
        finaleTrigger.GetComponent<Collider>().isTrigger = true;
        finaleTrigger.AddComponent<SyndicateFinaleBossMission>();

        Debug.Log("[Adigungta2027 v9.0] Cheat Codes, Pause Menu [ESC], Controls Overlay [F1], and Kingpin Finale Boss installed!");
    }
}
#endif
```
