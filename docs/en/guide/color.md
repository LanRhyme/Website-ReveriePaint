# Color, Picking & Region Fill

The color panel integrates the hue wheel, square picking, color harmonies, the 3D shading sphere, palettes and multi-channel sliders — picking colors, building schemes and judging value relationships all happen in the same floating window; every other color dialog (gradient stops, layer color labels, text, comic panels, onion skin, theme settings and more) also reuses this full 5-page picker

![Color panel](/docs/doc-color-wheel.webp)

## Panel composition (full 5-page picker)

| Tab | Contents |
| :--- | :--- |
| **Wheel** | An outer hue ring plus an inner HSV saturation/value area; while you drag to pick, a **split-circle bubble comparing the new and old colors** appears so you can check the current pick against the previous color directly |
| **Square** | The classic square saturation/value pad plus a hue strip on the right, with the same old/new color comparison bubble |
| **Harmony** | Two subtabs: **Harmonies** (Complementary, Split Complementary, Analogous, Triadic, Tetradic, each savable to a palette in one tap) and the **3D shading sphere** |
| **Palettes** | Preset and custom palettes: Pinned Palette, Morandi, colors extracted from images and more, with new palettes and quick swatches |
| **Sliders** | RGB / HSV / CMYK full-channel sliders plus direct editing of Hex color codes, with copy / paste of color values |

**Recent Colors** sits permanently at the bottom of the panel, recording the colors used lately (clearable in one tap); tap one to switch back

The View section of the tool rail can also summon the lightweight **Quick Color** and **OKLCH Color** floating windows, so hue and value can be fine-tuned without covering the canvas

## Picking colors

- **Brush picking**: switch to the Eyedropper tool, then tap anywhere on the canvas
- **Long-press picking**: a single-finger long press of about 300ms on the canvas brings up the two-ring picker — the outer ring is the latest sampled color, the inner ring is the brush's original color; drag to keep sampling
  - **Second finger switches layers**: while the picking ring is up, lightly tap the canvas with another finger to switch the sampling scope seamlessly between **Current Layer** and **All Layers**
  - Sensitivity, **Eyedropper Offset** (to avoid finger occlusion) and whether stylus long-press is allowed in Stylus Mode (off by default) all live in Settings → Stylus → **Long Press Eyedropper**
- **Picking from the Reference Window**: images in the Reference Window can be sampled too
- **Foreground/background swap**: the two-way arrow on the tool panel, or the `X` key

## Palettes & palette files

- Supports importing Adobe `.aco` / `.ase` and GIMP `.gpl` palettes
- The dominant colors of the current artwork can be extracted into a palette, exported and shared
- Custom palettes are saved with the project, so switching projects never leaks colors

## 3D shading reference sphere

In the **Harmony → 3D Shading** subtab, the two things easiest to lose track of when painting light and shadow are the **key light direction** and the **position of the terminator**; the shading sphere visualizes both:

- **Drag the sphere** to change the key light angle and elevation
- **Overlay a second fill light** (cool/warm contrast) and adjust the ambient light ratio
- The sphere surface shows the highlight point, the terminator, the bounce light area and the cast shadow area in real time
- **Long-press the sphere** to pick the light color at that spot directly as the foreground color

::: tip How to use it
First place the light source on the shading sphere in the direction that matches your picture and note where the terminator falls; then go back to the canvas and paint region by region. It is reference only and never affects your canvas content
:::

## Paint bucket, Enclose & Fill and gradient fill

The Fill category in the tool rail provides three efficient coloring tools:

### Paint bucket fill (Fill)

- **Sample reference**: **Current Layer** or **All Layers** can serve as the boundary reference (when the line art sits on a layer above, choose **All** to fill straight into the base color layer below)
- **Edge refinement**: adjustable **Tolerance**, **Expand** (grow or shrink by pixels to remove white halos at line-art edges), **Feather** and **Close Gap** (automatically plugs small gaps that are not fully closed to prevent leaks)

### Enclose & Fill tool (Enclose & Fill)

Similar to the closed fill tool in desktop Krita: draw a loop directly on the canvas with the brush to **enclose a region that contains closed shapes**, and when you lift the pen the system recognizes and fills the closed spaces inside that region, ideal for fast base coloring and blocking in hair or clothing

- Supports 4 **Filter Modes**: All Regions / Transparent Only / Specific Color / Exclude Specific Color

### Gradient tool (Gradient)

- **5 gradient types**: Linear, Radial, Angle, Symmetric, Diamond
- **Repeat modes and controls**: None / Loop / Mirror, plus Reverse, Dither, blend mode and opacity adjustment
- **Presets and stop editing**: built-in Classic Presets, the FG to BG / FG to Trans dynamic gradients and saving custom presets; editing a stop calls the full 5-page picker directly

## Related

- Color mixing and layer modes: [Layer System & Blend Modes](/en/guide/layers)
- Brush flow/opacity: [Brushes & Pressure](/en/guide/brush)
