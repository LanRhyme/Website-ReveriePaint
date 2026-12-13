# Brushes & Pressure

The brush panel handles "which brush to pick, how thick and how light that brush is"; deeper material such as the 15 Krita brush engines, tip shape, Dynamics, texture and color dynamics lives in [Brush Studio](/en/guide/brush-studio) (the parameter semantics match the [official Krita brush manual](https://docs.krita.org/zh_CN/reference_manual/brushes.html)), and this page only covers the parameters you actually tune during everyday painting

## Opening brush settings

- Tap the **Brush** tool in the left tool rail and the brush settings panel opens on the right (Size / Opacity / Flow / Blend Mode / Spacing / Ratio / Softness / Angle)
- **Studio** at the top right of the panel opens Brush Studio for tip shape and dynamics

![Brush settings panel](/docs/doc-brush-settings.webp)

### Panel views & organization

- **Five compact preview modes**: switch freely between **Icon + Name + Stroke**, **Name + Stroke**, **2-Column Stroke**, **List View** and **Grid View**, rendering each brush's real stroke in real time
- **Quick locate & filtering**: one tap scrolls to the group of the currently selected brush, and the top right of the panel filters by category (Pencils, Ink, Watercolor, Blending, Erasers, Pixel, Textures, Shapes and more)
- **Favorites & organization**: long-press a card to enter multi-select, then batch-move brushes to a custom group, batch-delete or export them as a `.bundle` to share; built-in categories cannot be deleted, and deleting a group returns its built-in brushes to **All**; keep frequently used brushes in **Favorites**, because the Quick Brushes window only shows what is in there

## The five everyday parameters

Open the **General** or **Tip & Shape** page in Brush Studio, or adjust the first two directly with the quick side slider:

| Parameter | What it does | Typical use |
| :--- | :--- | :--- |
| **Size** | Tip diameter in pixels | Small brushes for blocking in, large ones for base color; `[` `]` step it up or down quickly |
| **Opacity** | Maximum density of a single stroke | Line art 100%, flat color 60–80%, layering 30% |
| **Flow** | How fast repeated passes accumulate within one stroke | Low flow + several passes = a natural gradient transition |
| **Spacing** | Gap between neighboring tip dabs (as a percentage of the diameter) | Small spacing for solid lines, large spacing for dotted or grainy strokes; scatter brushes usually pair with wide spacing |
| **Softness** | Hardness of the tip edge | 100% keeps the original hard edge, lower values get softer (airbrush / soft light) |

::: tip Opacity vs Flow
- **Opacity** decides how deep one stroke can go; moving the brush slowly does not darken it
- **Flow** decides how fast repeated passes within the same stroke build up; lower the flow when you want to "knead" colors apart

With both low you most easily create the illusion that paint never shows up, so first check that you are not stacking a low-opacity brush onto a light color
:::

## Quick eraser mode

Supports the Krita-style Independent Eraser Mode (turn it on from the quick actions panel, a stylus side button, a shortcut or Brush Studio): the current brush preset, size and pressure dynamics all stay unchanged, and only the underlying switch flips to erase mode; trigger it again to go back to painting

## Speed-simulated pressure

Without a pressure-sensitive pen, or when painting with a finger, turn on **Speed-Simulated Pressure** in Settings (it can be limited to fingers and pens without pressure): the system maps stroke speed dynamically to line width and density, so fast strokes thin out automatically and slow strokes stay full and thick

## Stabilizer & smoothing

Use these when your hand shakes; path: Settings → Stylus → Stabilizer (Advanced)

| Option | Description |
| :--- | :--- |
| Smoothing Algorithm | **Off** / **Basic** / **Weighted (Krita)**, the last one feels closest to desktop Krita |
| Distance | Min/max distance, can be linked; larger values steady the line but make the lag more noticeable |
| Scale with zoom | Smoothing distance is converted to pixels with the canvas zoom, so painting zoomed in does not suddenly feel sluggish |
| Smooth Pressure | Gaussian smoothing on pen-down pressure, removing the jumps at light pressure |
| Tail Aggressiveness | Speeds up the taper when you lift, reducing the trailing smear of long-distance smoothing |

::: warning More smoothing is not better
Maxing out the smoothing distance noticeably slows the start of a stroke, and fast long lines easily whip out at the end; day to day, **Weighted (Krita)** with a medium distance is the usual choice — raise it temporarily only when you need a very steady long line
:::

## Quick sliders & brush size limit

- **Quick Slider**: pinned to the canvas edge, it controls size and opacity by default; in Settings you can switch it to flow, swap it for a single slider or change the slider length
- **Brush Max Size Follows Canvas**: when on, the maximum brush size is set to 1/2 of the canvas' longer side automatically, so brushes are not "too small" on a large canvas
- **Brush Cursor**: can be set to a crosshair, a circle ring or the system pointer; in Stylus Mode **Outline reflects actual size** can also be set separately — the ring scales with pressure in real time

## Pressure & stylus hardware

Pressure curves, barrel rotation, tip test strokes, writing vibration and paper-feel acoustics are covered in [Stylus & Pressure Acoustics](/en/guide/stylus); per-brand pen compatibility is on that page too

## Common feel problems

| Symptom | Check here first |
| :--- | :--- |
| Strokes are very light and never build up | Whether opacity/flow are too low; whether the brush has Independent Eraser Mode on or a blending category selected |
| Lines look faint with rough edges | Whether Tip Softness is too low and spacing too large; try a hard-edged brush |
| Strokes lag behind the pen noticeably | Set render scheduling to **Performance**; smoothing distance too large; a large canvas with many layers also adds first-stroke latency |
| Pressure does nothing | On the stylus page, confirm the pressure curve has not been zeroed out; for a finger or a pen without pressure, turn on **Speed-Simulated Pressure** |
| Every parameter changes after switching brushes | Normal: each brush remembers its own parameters (snapshot + sparse override diff architecture); tap **Save Preset** to keep your changes |
