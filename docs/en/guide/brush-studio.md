# Brush Studio, Engines & Krita Import

ReveriePaint's brush system is built directly on the **Krita brush engines (PaintOp)**, preserving Krita's multi-engine architecture and parameter semantics in full, and it imports mainstream industry brush formats such as `.kpp`, `.bundle`, `.abr` and `.myb`

::: tip Consult the official Krita manual
Because the underlying brush engines and parameter names match desktop Krita, advanced tuning can always be cross-checked against the engine and sensor descriptions in the [official Krita Chinese reference manual · brushes](https://docs.krita.org/zh_CN/reference_manual/brushes.html)
:::

![Brush panel import entry](/docs/doc-brush-import.webp)

## Brush Studio: 8 core tuning tabs

Tap the adjustment icon at the top right of the brush panel, or long-press the lower-right corner of a brush card, to open the full Brush Studio (the built-in scratchpad at the top supports tilt, barrel rotation and live pressure test strokes):

| Studio tab | Core tuning items | Description and matching Krita concepts |
| :--- | :--- | :--- |
| **General** | Size, opacity, flow, search across all blend modes, painting mode (**Wash / Build-up**), Independent Eraser Mode toggle | Quickly set the brush's base attributes, with search across every blend mode and a switch for the color accumulation mechanism |
| **Tip & Shape** | Auto Brush tip (round / square / spikes), brush tip library (built-in / custom import), Fade, Softness, Feather Profile (Default / Gaussian / Soft), anti-aliasing, random horizontal/vertical flip (Flip X/Y), Tip Application | Supports importing custom PNG/GBR tips, adjusting tip density, noise randomness and roundness angle |
| **Stroke** | Spacing, Scatter Jitter, Streamline, Edge Sharpness, Taper, Airbrush Mode | Controls the distance between neighboring dabs, the random scatter range and the lingering spray flow rate |
| **Dynamics** | Sensor bindings and curve editor: pressure, speed, stroke direction, random jitter, fade, tilt elevation, **barrel rotation (Axis RZ)** | Maps physical stroke behavior onto size, opacity, flow, angle and scatter |
| **Color & Smudge** | Color source (Plain Color / Gradient / Uniform Random / Total Random / Pattern / Locked Pattern), hue/saturation/value random jitter, Secondary Color Mix, pressure-driven color mixing, Smudge Rate and Smudge Length, Color Rate | Enriches strokes with random color variation and simulates wet watercolor painting and the physical color mixing of thick oil paint |
| **Texture** | Paper grain overlay, texture scale, contrast, brightness and cutout threshold | Reproduces the slightly bumpy roughness of watercolor paper and dry brush skips |
| **Dual Brush** | Second tip overlay (Masking Brush), mask blend mode and independent spacing | Blends the textures of two tips into grain, wet edges or splatter |
| **Preset** | Krita render engine switching, size min/max limits (can scale with canvas), snapshot comparison, reset to the factory/imported baseline, save as a new preset | Built on an "immutable snapshot + sparse override" architecture: parameter edits record only diff keys, so a lossless reset is always available |

### Key concepts at a glance (aligned with Krita semantics)

- **Painting mode: Wash vs Build-up**:
  - **Wash**: going back and forth within one stroke never exceeds the opacity ceiling you set, suiting flat fills and soft transitions
  - **Build-up**: every tip dab accumulates its own alpha, so repeated passes within one stroke keep getting deeper, suiting pencil hatching and layered watercolor
- **Tip Application**:
  - **Alpha Mask**: treats the texture's grayscale as a transparency mask and colors it with the foreground color (the most common choice)
  - **Image Stamp**: keeps the tip image's own original colors as they are
  - **Lightness Map / Gradient Map**: maps the texture's lightness onto the foreground color or the current gradient
- **Non-destructive snapshot architecture**: every preset edit is stored only in a sparse override diff layer, so a one-tap **Reset** returns exactly to the imported or factory baseline without ever polluting the original preset

## Supported Krita brush engines at a glance

At the engine layer ReveriePaint statically registers the complete set of **15 Krita brush engines (PaintOp)**, switchable on the **Preset** tab or importable directly as the matching preset:

| Engine name | Internal engine | Typical use and characteristics |
| :--- | :--- | :--- |
| **Pixel engine** | Pixel | The most general core engine: line art, flat color, thick paint, watercolor texture and the vast majority of imported brushes |
| **Color Smudge** | Color Smudge | Smudges the underlying color while mixing in the foreground color, suiting thick-paint kneading, transitions and finger-smudge effects |
| **Round Marker** | Round Marker | A fast, lightweight hard-edged round brush, suiting quick sketches, inking and flat color blocks |
| **MyPaint engine** | MyPaint | Fully compatible with the brush physics of open-source MyPaint (`.myb`), strong at pencils and wet/dry media |
| **Spray** | Spray | Randomly sprays dots, shapes or tip patterns distributed over an area, suiting star fields, leaves and texture noise |
| **Sketch** | Sketch | Automatically generates criss-crossing lines from the stroke history, suiting rough sketches, hair and mesh structures |
| **Hairy** | Hairy | Simulates many independent bristles and ink consumption, suiting oil paint brush marks and calligraphic strokes |
| **Hatching** | Hatching | Automatically generates parallel or cross-hatched lines, suiting comic screentones and traditional pen hatching shadows |
| **Curve** | Curve | Draws smooth elastic ribbon curves along the motion path, suiting streamers, hair strands and flowing ornaments |
| **Particle** | Particle | Simulates multi-particle trajectories from physical acceleration and gravity, suiting smoke, light effects and abstract strokes |
| **Grid** | Grid | Fills pixels on fixed rectangular grid cells, suiting pixel art and mosaic textures |
| **Experiment** | Experiment | Fills vector color blocks in real time along a closed path, suiting silhouettes and quick concept blocking |
| **Tangent Normal** | Tangent Normal | Paints normal map direction vectors directly, serving 3D texturing and game asset production |
| **Deform** | Deform | Brush-level real-time pushing, inflating, pinching and rotating of pixels |
| **Clone / Filter brush** | Clone / Filter | Used for local pixel clone repair, or to paint filter effects locally like a brush |

## Brush formats & cross-app import

- **System share import (preferred)**: tap a brush file directly in QQ, WeChat, a cloud drive or a file manager, choose **Open with other app** or **Share**, then pick **ReveriePaint** and the import finishes in seconds
- **Native Krita presets (`.kpp` / `.bundle`)**: import a single `.kpp` brush preset or a complete `.bundle` resource pack; for `.bundle`, tips and textures in the pack's subdirectories are extracted automatically and aligned by MD5 checksum, so missing textures never fall back to a round brush
- **Deep Photoshop ABR (`.abr`) support**:
  - Uses **zero-copy dual-stream parsing** with a 64 KB page cache and random access, so even importing a 200 MB+ `.abr` collection does not run out of memory
  - Automatically recognizes Photoshop's native tool semantics: smudge (`SmTl`) and mix (`MixB`) map automatically to Krita's `colorsmudge` smudge engine, with 28 blend modes mapped precisely
  - Underneath, it automatically parses the sampled raster stamps and fills in the pressure curves and flow-control XML descriptors in Krita's spec
- **MyPaint brushes (`.myb` / `.zip` brush packs)**: imports MyPaint brush zip packs directly, creates brush groups from the pack's `order.conf`, associates matching `_prev.png` (or same-named `.png`) icons with each `.myb`, and supports nested directories; standalone `.myb` files can still be imported directly
- **Whole-group bundle export**: export several custom-tuned brushes, or presets that carry their own tip textures, as a standard `.bundle` resource pack in one tap, handy for backup or sharing between devices

![Opening a file received in QQ](/docs/doc-brush-qq.webp)

## Stroke stabilization & smoothing algorithms

The **Stroke** tab of Brush Studio and the global stylus settings offer several levels of smoothing:

- **Raw**: outputs the stylus' most original millisecond-level high-frequency physical samples with zero filtering latency, suiting high-speed sketching
- **Basic**: light smoothing filters out finger tremor while keeping high responsiveness
- **Weighted**: a leading multi-point weighted average filter removes the polyline feel, suiting medium-speed hatching
- **Stabilizer**: introduces a damped virtual cursor with a lagging drag radius, giving the stroke a clear pulled-thread feel, built for high-precision inking and perfectly closed line art
