# Feedback Tutorials & Creator Community

If you run into an app error, a crash or a defect you can reproduce, file it on GitHub Issues first so the developer can track and fix it; if you do not have a GitHub account yet, you can also report it in the creator community first

![Recording feedback through a GitHub issue](/docs/doc-feedback-issue.webp)

## Three things to confirm before filing an issue

1. **Confirm you are on the latest version**: check the [official download page](https://reveriepaint.lanrhyme.top/download/) or [GitHub Releases](https://github.com/LanRhyme/ReveriePaint/releases) first to see whether a newer build already fixes it
2. **Confirm the architecture package matches**: the vast majority of devices use `arm64-v8a`, while older 32-bit devices use `armeabi-v7a`
3. **Search the existing issues**: search keywords in the [Issues list](https://github.com/LanRhyme/ReveriePaint/issues) first. If the same problem is already there, just add your device details to the original issue instead of opening a duplicate

## A hand-held, four-step issue tutorial

### Step 1: prepare logs and reproduction information

How you capture logs depends on the problem:

- **Feature misbehaving / stutter / import failure**: open **Settings → Export Logs** in the app to copy the runtime log to the clipboard in one tap
- **A native crash (crash dialog)**: when the C++ engine or a driver fault trips the native crash interceptor, the dialog automatically captures up to 48 frames of native symbol stack plus the register context; tap **Copy & Export** on the dialog to save the full diagnostics log
- **Crashes before the app even opens**: capture the log over USB debugging from a computer:
  ```bash
  adb logcat -d -s AndroidRuntime:E ReveriePaint:* DEBUG:* > reverie_crash.txt
  ```

### Step 2: open a template and submit under the right category

1. Sign in to GitHub, then open the [new issue page](https://github.com/LanRhyme/ReveriePaint/issues/new/choose)
2. Pick the template that matches your feedback (for example **Bug Report** or **Feature Request**)

### Step 3: fill in the content with a clear structure

Keep the title to a single sentence that says "what went wrong, and in what situation" (for example, `[Bug] Crash in Liquify after enabling symmetry on a 4K canvas`), and fill in the body with this template:

```markdown
## Device & version
- Device model: e.g. Xiaomi Pad 6 Pro / Samsung Tab S9
- OS version: e.g. Android 14 / HyperOS 1.0
- App version: e.g. v1.11.3 (arm64-v8a)

## Steps to reproduce
1. Create a 4096×4096 canvas
2. Turn on vertical symmetry guides
3. Switch to the Liquify tool and paint on the canvas; the app crashes on the 2nd stroke

## Expected & actual result
- Expected: normal push / pull distortion
- Actual: the crash interceptor dialog pops up, or the app drops back to the home screen

## Logs / screenshot attachments
(Paste the copied log into the code block below, or drag the screenshots / screen recording straight into the editor)
```

### Step 4: upload attachments and submit

- **Screenshots and screen recordings**: drag images or MP4 recordings straight into the GitHub editor and they upload automatically (a recording helps enormously with reproducing touch gestures and pressure problems)
- **The problem project / brush sample**: if a specific `.revp`, `.psd`, `.abr` or `.bundle` triggers the import / rendering fault, zip the files into a `.zip` and drag it in, or attach a cloud-drive link
- **Privacy reminder**: before uploading a screenshot, remember to mask sensitive details such as the WebDAV server address, username or personal password

Tap **Submit new issue** at the bottom of the page to finish submitting; progress on the fix will arrive as notifications on that same page

## Creator community

You are welcome to join the artist community to trade painting techniques, share brushes, send experience feedback or get preview test builds:

::: tip Official creator community
- **QQ group**: `729283213` — [Open QQ to join the group](https://qm.qq.com/q/729283213)
- **Discord community**: [Join the ReveriePaint Discord](https://discord.gg/METJeXY92t)
:::
