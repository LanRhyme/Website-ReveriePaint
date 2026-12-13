# FAQ

## Installation and startup

**Won't install / package parse error**

An architecture mismatch is the most common cause: nearly every device installs `arm64-v8a`, and only old 32-bit devices use `armeabi-v7a`. Also confirm the system version is Android 6.0 (API 23) or later.

**Crashes on launch**

1. First rule out a corrupted overwrite install: uninstall and reinstall (projects live in the app's private directory and are lost on uninstall, so back up important works first)
2. If it still crashes, report it in [Issues](https://github.com/LanRhyme/ReveriePaint/issues) with the contents copied from `Settings → Export Logs`

**Does it work on HarmonyOS NEXT?**

Pure HarmonyOS NEXT no longer supports the AOSP graphics stack, so it is **not guaranteed to work**; HarmonyOS 4.x and earlier in compatibility mode are unaffected.

## Painting feel

**Strokes lag behind my hand / there is latency**

Go to Settings → History & Performance and set render scheduling to **Performance**; also check whether the Stabilizer's smoothing distance is too large, whether the canvas is too big and whether several 3D reference layers are present; on a large canvas you can also free reclaimable cache under `⚙ → Canvas → Canvas Info → Runtime Memory`

**Pressure does not respond**

- Settings → Stylus: confirm the pressure curve has not been flattened to zero
- Third-party pens must be recognized by the system itself as a stylus (some Bluetooth pens only enable pressure inside specific apps)
- With a non-pressure pen or when painting with a finger, turn on **Speed-Simulated Pressure**

**Lines are shaky**

Turn on the Stabilizer (Settings → Stylus → **Stabilizer** → **Advanced**), choose **Weighted (Krita)** and set the smoothing distance to medium; raise it temporarily only when you need extremely steady long lines

**A finger touch paints, but I want gestures**

Turn on **Stylus Mode**: Settings → Stylus → Stylus Mode

## Layers

**The clipping mask does nothing**

Clipping looks for the **next layer directly below**: an empty or hidden layer in between, or a base layer that is itself empty, breaks it.

**Inherit alpha does nothing**

It has to sit **inside a layer group**; placed directly at the root it clips to the whole canvas, which looks like it had no effect. See [Clipping Masks & Inherit Alpha](/en/guide/clipping) for details.

**Is there a layer limit?**

No hard limit: it is calculated dynamically from the device's available memory × canvas size, so the bigger the canvas and the more pixels each layer holds, the fewer layers you can open.

**I changed a color and the whole group changed**

Check whether you changed the blend mode or opacity of the group layer itself, or whether the group has **Pass-Through** enabled and blends directly with everything outside the group.

## Multiplayer collab

**I cannot join a room, or it reports an incompatible version**

Collab protocols may be incompatible across major versions. Make sure the host and every member joining have upgraded to the same latest version before entering the room.

**Direct connections stutter or drop mid-session**

Collab has built-in automatic relay fallback and disconnect-reconnect protection: when the direct connection is unstable it switches to a relay automatically, and you can also force relaying by hand in the Collab panel; after network fluctuations or a trip to the background, reconnecting keeps your original member identity and restores the canvas in one tap.

## Projects and saving

**I quit without saving, can it be recovered?**

Yes. Painting is covered by auto-save and snapshots by default: the gallery home page shows an unsaved draft, and you can also restore a version under Settings → General → **Recent Auto-saved Snapshots**

**How do I choose between `.revp` and `.kra`?**

- `.revp`: native to ReveriePaint, with the most complete information (including painting time, vector text and 3D pose data)
- `.kra`: native to Krita, convenient for exchanging with desktop Krita
- Both keep the layer structure; export PSD when delivering to Photoshop

**What should I do about WebDAV sync conflicts?**

Editing the same project on two devices at the same time produces two versions; sync keeps the newer one by modification time and the old one goes into the backup directory. Sync manually once before handing work over between devices.

## Export and timelapse

**Export is very slow**

Large canvases, many layers and high-quality JPEG are the main causes; lower the resolution first, or switch to PNG.

**PSD colors shift after opening**

PSD carries only limited color management information, so a non-sRGB canvas may be interpreted with Photoshop's own default configuration; when color accuracy matters, deliver PNG / TIFF.

**GIF shows banding / MP4 has no transparency**

GIF is limited to 256 colors; MP4 video encoding does not support alpha. Use GIF / ZIP when you need transparency and MP4 when you need image quality.

**Timelapse takes up too much space, or reports no data**

Timelapse saves compressed frames in real time as you paint; you can turn on **Timelapse Recording** in settings or change the recording resolution (720P–4K); when there are too many historical frames, **Thin** drops every other frame and frees about 50% of the space.

## How to report a problem

Attach these three things and problems get located much faster:

1. **Steps to reproduce** (where you tapped, what you painted, at which step it went wrong)
2. **Device and version**: model, Android version, app version (Settings → About)
3. **Logs**: in-app Settings → **Export Logs** (copied to the clipboard), or an `adb logcat` excerpt

Submit at [GitHub Issues](https://github.com/LanRhyme/ReveriePaint/issues/new/choose), or join the creator community to talk it over (see [Feedback & Community](/en/guide/community)).
