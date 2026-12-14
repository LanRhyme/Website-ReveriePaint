# Multi-Brand Styluses & Pressure Acoustics

ReveriePaint ships a low-level, hardware-grade stylus protocol adaptation layer covering mainstream Android tablets and active stylus solutions

## Supported device lineup

- **Wacom EMR passive electromagnetic pens**: Samsung Galaxy Tab S series (S Pen, with **Air Actions** gesture mapping), Lenovo Xiaoxin Pad Pro / YOGA EMR pens, with native zero latency and hover cursor detection
- **Branded active capacitive styluses**: Xiaomi Smart Pen / **Xiaomi Focus Pen Pro** (with gesture virtual button compatibility), HUAWEI M-Pencil (turn off the HarmonyOS side screenshot assistant), HONOR Magic-Pencil, OPPO Pencil and vivo Pencil
- **External professional graphics tablets and pen displays**: Gaomon, Huion and Wacom One / Intuos tablets connected directly over USB-OTG or Bluetooth, with full support for tilt, barrel rotation and side-button mapping

## Barrel rotation & tilt sensors

- **Generic barrel rotation (Axis RZ)**: hooks the standard `AXIS_RZ` rotation axis and aligns with the Krita and Qt angle conventions, letting styluses with rotation hardware turn a flat tip and the hatching direction in real time
- **Stylus side buttons and double-tap**: map barrel buttons or a double-tap to common actions such as switching to the eraser, summoning the quick menu, picking color or panning with the hand tool, and directly bind actions, tools, panels and press-and-hold shortcuts declared by enabled plugins (including press-and-release callbacks on physical barrel buttons)
- **Ultra-low latency stroke prediction**: a self-developed software prediction algorithm reduces the follow latency of fast strokes (off by default for new installs to keep every device stable; turn it on under Settings → Stylus and test device compatibility)
- **Latency and stylus diagnostics report**: built-in diagnostics show the detected device summary, screen refresh rate, scheduling and front-buffer state, and recent stroke latency telemetry

## Bezier pressure curve tuning

Under **Settings → Stylus** there is a global pressure mapping editor built on cubic Bezier splines:

- **Linear**: physical input pressure keeps a true 1:1 mapping to output brush width and density
- **Soft**: a light touch already reaches full ink density, suiting artists with a light hand who like brisk hatching
- **Hard**: you have to press firmly to release the maximum brush size, suited to fine carving and controlling subtle width differences
- **S-Curve**: flat at both ends and steep and sensitive in the middle, boosting the contrast and tension between light and heavy strokes

Without a pressure-sensitive pen, or when painting with a finger, the same panel can turn on **Speed-Simulated Pressure** to generate width variation from stroke speed automatically

## Paper-feel haptics & acoustics engine (PaperSoundEngine)

By capturing the instantaneous stroke speed, pressure change rate and acceleration vectors in real time, it realistically synthesizes physical paper-and-pen friction feedback on the device speaker and linear motor:

- **Pencil**: a fine granular friction sound, delicate and soft for slow hatching, crisp and rustling at speed
- **Ink**: a smooth, deep damped sound of wet ink flowing
- **Tick**: a micro-haptic confirmation tick with a sense of rhythmic phrasing
- **Dynamic low-pass filtering**: the acoustic synthesizer opens the cutoff frequency dynamically with stroke speed, restoring the immersive experience of drawing on sketch paper
