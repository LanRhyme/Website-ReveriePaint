# Installation & First Painting

This page walks through the whole flow, from downloading to saving. If ReveriePaint is already installed and you just want to know how the interface is laid out, head to [Interface Tour](/en/guide/interface).

## System requirements

| Item | Recommendation |
| :--- | :--- |
| Android version | 6.0 (API 23) or later |
| CPU architecture | Prefer `arm64-v8a`; older 32-bit devices use `armeabi-v7a` |
| Memory | 4 GB works for everyday painting; 8 GB or more suits large canvases with many layers |
| Storage | A single `.revp` project embeds thumbnails and layer data, plus timelapse frame caches — leave plenty of free space |

::: warning About HarmonyOS NEXT
Pure HarmonyOS NEXT no longer ships the AOSP compatibility layer, and both graphics drivers and native libraries are restricted, so **it is not guaranteed to work**. Standard Android devices (including HarmonyOS 4.x and earlier in compatibility mode) are unaffected.
:::

## Getting the installer

ReveriePaint is distributed through several official channels; the contents are identical:

- [Official fast-download page](https://reveriepaint.lanrhyme.top/download/) — auto-detects the latest Release, adds a gh-proxy mirror for faster access in mainland China, and lets you switch between the 64-bit and 32-bit builds
- [GitHub Releases](https://github.com/LanRhyme/ReveriePaint/releases) — the official native build distribution
- [MirrorChyan](https://mirrorchyan.com/en/projects?rid=ReveriePaint&os=android) — accelerated via a mainland CDN

![GitHub Releases download entry](/docs/doc-install-repo.webp)

Every stable release ships separate packages for both architectures (32-bit and 64-bit devices are now fully supported):

- **`arm64-v8a` (recommended)** — better performance and a larger address space; most modern tablets and phones should install this package
- **`armeabi-v7a` (32-bit compatibility)** — full engine support for older 32-bit devices, some customized ROMs and e-ink tablets

![Release assets list](/docs/doc-install-release.webp)

::: tip Installing over an existing version
New versions can be installed over the old one directly. Projects, brushes and preferences live in the app's private directory and are not replaced. When upgrading across major versions, make a backup in Settings first (see [Projects & Backup](/en/guide/project)).
:::

## Your first painting

### 1. Create a canvas

The app opens on Studio Home by default (you can switch the default start page to the gallery under Settings → General). Tap the **+** in the bottom center to create a canvas. Switch to **Gallery** on the bottom bar to manage all works: sort by last modified, name or stroke count, switch between three card sizes, merge stacks by dragging, and start a [Multiplayer Collab](/en/guide/collab) session directly.

![New canvas](/docs/doc-create.webp)

Presets are on the left (Current Screen, Square 2K/4K, 4K UHD, A4 Print, B5 Comic and more). On the right you can change the size, resolution (DPI), orientation, animation canvas, and the **Host as Collab Room** toggle.

| Preset | Best for |
| :--- | :--- |
| Current Screen | Exactly fills the screen — good for quick sketches |
| Square 2048 / 4096 | Avatars, illustrations, social media images |
| 4K UHD (3840×2160) | Landscape scenes, concept art |
| A4 / Letter / B5 Comic | Print output and comic drafts |

::: tip Choosing a size
DPI only affects print size and the physical feel reference for brushes — not the pixel count. Canvas pixels = width × height, and **more pixels means fewer usable layers** (the engine derives the limit from memory). If unsure, start with **Current Screen** or Square 2048.
:::

Tap **Create Canvas** at the bottom right once you're happy, and you go straight to the painting screen.

### 2. Make your first stroke

- Draw directly on the canvas with a finger or a stylus
- Tap any brush in the left brush strip to switch
- The quick sliders adjust **Brush Size** and **Opacity** by default
- Made a mistake? **Two-finger tap** to undo, **three-finger tap** to redo

### 3. Save

The top bar's **⚙ → Canvas** page holds **Save** and **Save As**. You can also tap the close button at the top right of the top bar — you'll be prompted to save when exiting.

Projects are stored as `.revp` in the app's private directory by default. You can also export them to shared storage in Settings, or sync them to the cloud over WebDAV.

## Common first-day questions

| Symptom | Cause and fix |
| :--- | :--- |
| A finger touch paints, but you want gestures | Turn on **Stylus Mode**: Settings → Stylus → Stylus Mode. Afterwards fingers only handle two-finger zoom and pan |
| Edges look jagged / you want smooth display | Zoom interpolation is off by default to keep pixels sharp; enable **Interpolate Zoom** under Settings → Display & Color for smooth display |
| Strokes lag behind your hand | Set **Render Scheduling Policy** to **Performance** under Settings → History & Performance; on low-end devices switch to **Balanced** to keep temperatures down |
| Won't install / crashes on launch | First check that the architecture matches (see above). If it still fails, attach the app log to an [Issue](https://github.com/LanRhyme/ReveriePaint/issues) |

For more, see the [FAQ](/en/guide/faq).
