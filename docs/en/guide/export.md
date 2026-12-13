# Export & Timelapse

Finished artwork has two exits: **export a still image / animation / timelapse** (the **Export** page of the settings panel), and the **timelapse player** (review your painting process in the gallery and compress it into a timelapse video).

## Exporting a still image

Where: top bar **⚙ → Export**

![Export panel](/docs/doc-export.webp)

| Format | Description | Layered |
| :--- | :--- | :--- |
| **PNG** | Lossless flattened image with an alpha channel; the most common choice | No |
| **JPEG** | High-quality compression, small files, good for sharing | No |
| **WebP** | Modern web format with better compression and alpha support | No |
| **TIFF** | Publication-grade lossless bitmap | No |
| **PSD** | Photoshop layered file; keeps layers, blend modes, clipping relationships and masks | Yes |
| **KRA** | Native Krita project; keeps clipping masks, blend modes and native transparency masks | Yes |
| **REVP** | Native ReveriePaint project; keeps painting time and all layer data | Yes |

Export options:

- **Resolution**: scale the output by a multiplier
- **Quality**: compression quality for JPEG / WebP
- **Embed Author Metadata**: write the signature from Settings → Author Profile into the image metadata

After export you can go straight to **Save to Photos** (`Pictures/ReveriePaint`) or use the system share sheet.

::: tip Which one
- Posting to social media: **PNG** (transparency) or **JPEG / WebP** (small files)
- Handing off to PS: **PSD**
- Archiving an editable project: **REVP** (native, most complete); to interchange with desktop Krita, use **KRA**
:::

## Exporting animation

Same entry point; switch to the **Export Animation** page. This applies to frame-by-frame animation with a timeline.

| Format | Traits |
| :--- | :--- |
| **GIF** | Best compatibility, large files, 256 colors max, no semi-transparent smoothing |
| **MP4** | Small files and good quality, **no transparent background**; width and height are rounded to even numbers automatically |
| **ZIP** | Exports a zipped PNG frame sequence, convenient for importing into other software for further processing |

Configurable: resolution scale, export frame range (all frames / custom start and end), transparent background (GIF and ZIP only).

Export shows progress and a **Cancel Export** action; for large, long animations, try a lower resolution on a short segment first.

## Timelapse & playback

While you paint, ReveriePaint throttles frame captures on pen-up and layer changes to keep them cheap (custom recording resolution 720P / 1080P / 2K / 4K, WebP compression quality and a per-project frame cap, with unchanged static frames dropped automatically).

Open the project details in the gallery and choose **View Replay** to enter the full-screen timelapse player:

![Replay page](/docs/doc-replay.webp)

### Player interactions

- Play / pause, play from start, loop playback, step one frame forward or back (long-press to jump to the start or end), and scrub the timeline with a horizontal drag in full screen
- Speed control: preset speeds, ultra-high 32x / 64x / 128x, plus a free custom speed from `0.25x ~ 128x`

### Timelapse export & thinning

Tap **Export Timelapse** in the export panel or the timelapse player; it exports straight through hardware H.264 encoding:

| Option | Description |
| :--- | :--- |
| Format | **MP4** (default, easy to share) / **GIF** / **ZIP** (PNG frame sequence) |
| Duration | Target running time of the finished video (such as 15s / 30s / original speed); the sampling density is derived automatically |
| Time Range | All frames or a custom start and end range |
| Resolution | Scale the output resolution proportionally |
| Overlay author watermark | Stamp the signature from the Author Profile onto the finished video |
| Hold final artwork for 1s | The finished artwork stays still at the end |

Only GIF and MP4 can go straight to the system gallery; ZIP goes through the system file save dialog.

::: tip Timelapse storage thinning
If long-term painting has piled up a lot of history frames, use **Thin** under Settings → Export (or timelapse management): it thins the history frames by half, dropping every other one while keeping the key changes at both ends, which frees about 50% of disk space immediately. You can also clear the current project's timelapse frames in one tap.
:::

## Common questions

| Symptom | Cause |
| :--- | :--- |
| PSD colors shift a little in PS | PSD carries limited color management information; if the canvas used a non-sRGB color profile, PS may read it with its own default profile |
| Exported GIF shows banding | GIF has only 256 colors; for images with many gradients, switch to MP4 |
| MP4 has no transparent background | Video codecs do not support alpha, which is a format limit; use GIF / ZIP if you need transparency |
| It reports no timelapse data | Check that **Enable Timelapse Recording** is on in Settings, or that a new canvas has not produced frames because nothing has been drawn yet |
| Export is very slow | Large canvases, many layers and high-quality JPEG are the main costs; lower the resolution or switch to PNG first |
