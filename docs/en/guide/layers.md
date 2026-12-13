# Layer System & Blend Modes

The layer tree is inherited directly from Krita: groups nest without limit, and blend modes, opacity and masks all follow Krita semantics. On top of that, switching the selected layer briefly flashes the current layer's outline in the theme accent color, so you can locate it at a glance in a complex stack.

![Layers panel](/docs/doc-layers-panel.webp)

## Two layer panels

The painting screen has two entry points with identical content and different purposes:

| Panel | Location | Best for |
| :--- | :--- | :--- |
| **Quick Layers** panel | Small floating card at the bottom right of the canvas | Quick layer switching, toggling the eye, inline opacity adjustment, long-press drag to reorder |
| **Layers** panel | Panel expanded from the top right | Full layer tree, multi-select batch grouping / deleting / merging, color tags, type menu, mask operations |

The top row of the full panel holds a set of icons: `+` new paint layer, 📁 new layer group, the layer icon (layer type menu), alignment / ordering actions and more; on the right are panel collapse and close. From the layer type menu you can create **Fill Layer / Filter Layer / Stroke Layer / New 3D Reference Layer**, add a transparency mask and a local selection mask under the **Masks** group, or flatten the current composite into one layer with **Stamp Visible Layers**.

![Full layers panel](/docs/doc-layers-full.webp)

In both panels, layer rows read from bottom to top as the artwork reads from front to back:

- **Eye**: visibility; long-press the eye to enter [layer isolation](/en/guide/alpha-lock#layer-isolation)
- **Thumbnail**: content preview, refreshed in real time as you paint
- **Name and blend mode tag**: double-tap the name to rename; a non-Normal blend mode shows its mode tag directly, and tapping it jumps to the blend mode picker
- **Inline opacity pill**: drag left or right to adjust the current layer's opacity, with a water-level fill as the visual indicator
- **α icon**: the switch for inherit alpha / clipping mask (Settings decides which one the header shortcut uses)
- **Swipe a card left**: calls up copy, lock, clear and delete shortcut buttons (quick panel)
- **Swipe right to multi-select**: batch grouping, batch deletion, or merging the selected layers into the current layer together
- **Drag to reorder**: hold the drag handle to adjust stacking order and multi-level indent snapping; drop onto a group header to place the layer inside the group

![Layer action menu](/docs/doc-layers-menu.webp)

## Layer types

| Type | Description | Typical use |
| :--- | :--- | :--- |
| **Paint Layer** | A normal raster pixel layer you can paint on freely | Line art, coloring, background |
| **Group** | Holds child layers, with its own opacity and blend mode | Managing "character" and "background" separately |
| **Text Layer** | Independent multi-text vector layer with inline editing and horizontal or vertical layout | Comic dialogue, poster typesetting |
| **Panel Group** | Panel container that automatically clips the panel paint layers inside to the frame | Comic panels and separate coloring inside them |
| **Fill Layer** | Solid color or pattern for the whole layer; recolor it and the change applies instantly without eating your strokes | Base color, mood color, quick color testing |
| **Stroke Layer** | Outlines the layer's pixels as configured (inside / outside / centered) | Sticker-style line art, text outlines, sprite silhouettes |
| **Filter Layer / Adjustment Layer** | Non-destructive color and blur filters (brightness-contrast, HSV/HSL, curves and more) | Overall color grading with parameters you can change at any time |
| **Clone Layer** | References the pixels of another layer | Reusing the same material, parking intermediate results |
| **3D Reference Layer** | Interactive 3D figure and model reference layer | Pose blocking, lighting reference, line-art extraction |
| **Transparency Mask** | Grayscale mask attached to a layer: black is transparent, white is kept | Local fade-outs, gradient transitions, irregular erasing |

The `+` in the layers panel creates a paint layer by default; other types are created from the layer type menu at the top or from the corresponding tools (text / panel).

::: tip Fill Layer vs paint bucket
A **Fill Layer** is a solid color (or pattern) for the whole layer, and changing its color never damages the strokes above it, so it suits trying out color schemes at any time; the **paint bucket** paints color into the current paint layer, which is a pixel operation, so prefer a fill layer while setting up base colors.
:::

## Blend modes

More than 20, grouped by purpose into four sets:

| Group | Modes |
| :--- | :--- |
| **Basic and darkening** | Normal, Multiply, Darken, Color Burn |
| **Lightening and glow** | Screen, Lighten, Color Dodge, Add / Linear Dodge |
| **Contrast and blending** | Overlay, Soft Light, Hard Light, Vivid Light |
| **Color and components** | Hue, Saturation, Color, Luminosity |

Where to set it: tap the blend mode tag on a layer row, swipe a layer card right → `Layer Settings`, or use the panel's `⋮ → Layer Settings`. Group layers have blend modes too, which act on the group's composited result as a whole.

Common combinations:

- **Multiply**: shadows, deepening line art
- **Screen / Add**: highlights, glow, light spots
- **Overlay / Soft Light**: overall mood, texture overlay
- **Color / Luminosity**: change the color tone without changing the light-dark relationship

## Groups

- A group's layers composite among themselves first, then the group's own opacity and blend mode apply to the whole result
- **Pass-Through**: a group can be set to pass-through mode, where child layers blend directly with content outside the group (similar to Photoshop's "Pass Through"); this is especially useful for color adjustment groups
- A group's collapse arrow folds its child layers; nesting is unlimited, but keeping it within three levels is recommended, and the panel will be easier to use

## Layer operations and undo

| Action | Entry point |
| :--- | :--- |
| New / delete / duplicate | The `+` in the panel header, swiping a card left, the duplicate and delete buttons in the top bar |
| Batch group / batch delete | Swipe right to multi-select layers, then run it with one tap from the action bar |
| Move up and down, move into and out of groups | Long-press drag, or the move items in `Layer Settings` |
| Merge down, merge visible, rasterize | `Layer Settings` (merge down automatically bakes the target layer's opacity so the composite result stays identical) |
| Clear layer content | Swipe a card left to **Clear**, or use `Layer Settings → Clear Layer Content` |
| Add mask / remove mask / invert mask / apply mask | `Layer Settings` |
| Color tags | Pick a color tag in Layer Settings (full 5-page color picker) to identify groups of layers easily |

All layer operations (add, delete, move, merge, mask, rename, show/hide, color tag, group pass-through) go onto the undo stack, and one undo steps back one action; merge-type operations are packed into a single step.

## Related pages

- Clipping masks and inherit alpha: [Clipping Masks & Inherit Alpha](/en/guide/clipping)
- Alpha Lock and layer isolation: [Alpha Lock & Layer Isolation](/en/guide/alpha-lock)
- 3D reference layers: [3D Reference Layers](/en/guide/layer-3d)
