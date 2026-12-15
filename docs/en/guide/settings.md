# Settings & Performance

Settings live in two places: **the painting page top bar ⚙** (immediate settings related to the canvas) and **home page gear → Settings** (app-level preferences). This page is organized around the problem you are trying to solve.

## Strokes lagging / heat / memory monitoring

Settings → History & Performance:

| Option | Description |
| :--- | :--- |
| **Render Scheduling Policy** | `Performance` (default, no throttling, highest power draw) / `Balanced` (capped at 90fps) / `Power Saver` (capped at 50–60fps, more frames merged) |
| **Max Undo Steps** | More steps means more memory; for long sessions 20–50 steps is recommended |

The low-latency features (stroke prediction) are **off by default for new installs**, because front-buffered direct presentation can hit compatibility problems in the system driver layer on some devices. To make strokes follow your hand more closely, turn on **Ultra-low Latency Prediction** manually under Settings → Stylus, and use it long-term only once the device has proved stable.

### Runtime memory monitoring & manual cleanup

The painting page's **⚙ → Canvas → Canvas Info** offers a live **Runtime Memory** card:

- Tap it to see live memory use for the app and for each part of the canvas
- One-tap **Release Cache** only clears rebuildable buffers and swaps cold tiles out to disk; canvas content and undo history are untouched
- You can also clear the current undo history behind a second confirmation to free more memory

::: tip Troubleshooting order for stutter
1. Set render scheduling to **Performance**
2. Turn off 3D reference layers you do not need
3. Reduce the Stabilizer's smoothing distance
4. Check **Runtime Memory** under Canvas Info and tap **Release Cache** if needed, or use fewer layers
:::

## Stylus & gestures

Settings → Stylus / Gestures:

- **Stylus Mode**: when on, fingers only perform gestures and no longer paint; single-finger pan in Stylus Mode has its own toggle
- **Tap gestures**: two-finger tap to undo, three-finger tap to redo and a quick two-finger pinch-in to fit the canvas can each be turned off separately
- **Continuous Undo / Redo on Hold**: when off, only single taps respond, which prevents palm mis-touches
- **Long Press Eyedropper**: eyedropper sensitivity, eyedropper offset, and whether a stylus long-press picks color in Stylus Mode (off by default)
- **Three-Finger Swipe Down**: a toggle plus custom entries (independent of the quick action bar)
- **Gesture Shortcuts**: configure single-finger double tap (such as quick Layers at Point picking), tap-and-slide, three-finger slide for brush adjustment and similar actions
- **Back Key Behavior**: No Action / Open Menu / Back; with **Allow Edge Swipe Back** off, system gestures are excluded across the whole screen
- **Interface Animation Speed**: Standard / Fast (0.1s) / Off

## Theme, wallpaper & display

Settings → Theme & Appearance / Display & Color:

- **Theme color and style derivation**: four built-in color derivation styles (Morandi, Neutral, Earthy and Vibrant); Android 12+ devices enable Monet dynamic color by default (you can also pick the primary color manually)
- **Home page custom wallpaper**: import a custom wallpaper as the home page background, with Gaussian blur, opacity, dim mask overlay and fill scale controls
- **Home page animated shader backdrop**: three built-in AGSL presets (watercolor fluid, soft stardust, paper ripple) that can be turned off; pauses automatically when the app is not visible and lowers its frame rate under power saving or low battery
- **Canvas Opening Wave Effect**: toggles the organic wave transition when entering a canvas from the gallery
- **Language**: Follow System / Simplified Chinese / English / Japanese / Traditional Chinese / Cat Language
- **Interpolate Zoom**: **off** by default so pixel edges stay crisp when zoomed in; turning it on gives bilinear smoothing
- **Pixel Grid**: draws single-pixel boundaries at extreme zoom; essential for pixel art
- **Canvas background static grid**: adjust the size and opacity of the transparent workspace grid
- **Canvas Rotation** and **Snap Rotation** (snaps to an exact projection angle within ±1° by default)
- **Layer row height** / **Quick Slider Length**: panel density

## Efficiency & aids

- **Quick Slider**: controls brush size / opacity (can be switched to flow)
- **Panel Pin & Drag**: pin the layers and brush panels and drag them around the canvas
- **Layer header shortcut**: set it to **Inherit Alpha** or **Clipping Mask**
- **Brush Max Size Follows Canvas**: the maximum brush size is set automatically to half the canvas's long edge
- **Shortcuts**: customize 147 key bindings with an external keyboard connected (see [Gestures & Shortcuts](/en/guide/gestures#external-keyboard-shortcuts))

## Save & backup

Settings → General:

- **Auto-save**: interval, silent notification, **Recent Auto-saved Snapshots** (restore drafts / clean up backups)
- **Snapshot Retention Count**: once the cap is reached, the oldest version is dropped
- **Prompt to save on exit**
- **Default start page**: open Studio Home or the Gallery at launch (Settings → General)
- **Timelapse recording settings**: recording toggle, minimum capture interval, recording resolution (720P–4K), WebP compression quality and the frame cap
- **Sync & Backup**: WebDAV cloud sync and local archiving (see [Projects, Gallery & WebDAV Backup](/en/guide/project))

## Creation stats & copyright

- **Creation data and calendar stats**: totals for cumulative painting time, strokes drawn, artworks produced and exports, presented as a 52-week daily creation heatmap plus your most-used canvas ratios and brush preferences
- **Author Profile**: multiple profiles that switch quickly; the signature, organization and copyright notice can be embedded when exporting images or timelapse videos
- **Export logs & Developer Options**: the Developer Options sub-page in Settings holds the performance HUD, diagnostic logs and debug toggles; when you hit a problem you can export the runtime log to the clipboard in one tap

## About & updates

- An in-app changelog popup that adapts to the current language automatically, works offline and is bilingual
- Check for updates on launch, check for updates manually, and a MirrorChyan fast-download entry
- Third-party Open Source Licenses list, Contributors, the Afdian sponsor list and the Studio Pass
