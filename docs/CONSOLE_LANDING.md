# Floating console landing

The branded main landing retains the actual animated city canvas. A floating original menu enters in a staggered downward sequence. Focus/hover highlights choices; Play opens the city panel and Back/Escape returns. Existing Continue, Training, Scenario Library, World saves, settings and help retain their real functions. No race card or unfinished destination is introduced by this release.

Navigation supports mouse/touch, arrows/Enter/Escape and the browser-standard gamepad mapping (D-pad/left stick, A select, B back). Controller mapping is implemented; physical PS5 hardware certification is not claimed. A browser interaction unlocks original synthesized selection/focus/back sounds. The note button toggles menu sound. No sound recording or paid audio service is used; autoplay restrictions are respected. Reduced-motion mode disables menu animation and the pre-existing orbit behavior.

Menu text supports English, German, Yorùbá and Nigerian Pidgin. The official banner remains unchanged. Saves and city mechanics retain their existing formats. Tests follow the real city submenu before entering Hamburg, rather than accessing a hidden control. Desktop, phone and short-landscape captures are actual browser views, not generated concept art.

The in-progress neon race is kept separately and is not published by this landing release. Source inventory counts and city coverage are unchanged.


## Published receipt

PR #21, merge `38097a76a109ad9871a6dca0e312f4cfa3e494c1`; exact tested head `2bbb2b5217831e87a9b6bee7fa6c069e1ae34131`. CI `49924297049` passed 73 pure tests and all twelve browser suites. Pages `49925725069` succeeded. The public release marker and 98 game files match the staged bytes. Four public check groups passed on desktop, phone, short landscape and reduced motion, including actual navigation, working settings/save dialogs, four text languages, user-gesture audio/mute and city entry, with no page errors. Receipts: `docs/previews/landing-live-console-evidence.json` and `landing-live-files.json`; actual captures use `landing-live-console-*`. A transient HTTP 503 on an unchanged audio file during the first byte audit recovered on retry; the completed audit verified its exact bytes. Physical controller testing remains outstanding.
