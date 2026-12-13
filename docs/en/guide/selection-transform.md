# Marching-Ants Selection & Liquify

ReveriePaint ships a rebuilt hardware-accelerated selection shading system, MLS continuous mesh warping and a high-precision Liquify deformation engine.

## Selection system and animated marching ants

- **Selection types**: freehand lasso, rectangular / elliptical shapes, polyline, magic wand contiguous-tolerance picking and similar-color selection
- **Animated marching ants**: the moving dashed border is rendered in real time by a GPU shader, staying legible even on dense, complex hair strands and tiny selection edges; at high magnification it is clipped automatically under the inverse viewport transform, and panning never stutters
- **Low-contrast zebra stripes**: areas outside the selection are covered with a low-contrast, semi-transparent diagonal hatch that clearly marks what is unselected without interfering with color judgment
- **Boolean operation state machine**:
  - **New mode**: each marquee resets and creates an independent selection
  - **Add mode (+)**: merges seamlessly with the existing selection
  - **Subtract mode (-)**: cuts precisely out of the existing selection
  - **Intersect mode (∩)**: keeps only the overlapping area and removes isolated fragments
- **Selection floating quick action bar**: the quick action bar expands automatically once a marquee is drawn:
  - **Invert and feather**: invert the selection in one tap, or apply a 1–128 px soft edge falloff
  - **Pixel-level shrink and expand**: widen or narrow the boundary by exactly 1–32 px
  - **Extract and clone**: run **Copy Only**, paste, **Cut to New Layer**, **Copy to New Layer** or **Clear Content** in one tap
- **ARM NEON premultiplied-alpha white-edge removal**: ARM64 NEON vector acceleration refines the anti-aliased sampling boundary, removing the glowing white fringe produced by semi-transparent edges when a selection is float-transformed or pasted

## Free transform

- **Lightweight corner handles and border scaling**: the transform box uses a semi-transparent light-gray look that blocks less of a small selection; only the four corner handles are kept, and the border lines can be dragged directly for single-side or proportional scaling
- **Nudge and smart snapping**: the bottom control bar supports directional nudging (long-press an arrow key to keep accelerating), with toggles for magnetic snapping, grid snapping and angle-constrained snapping
- **Instant mirror**: flip the current selection's image horizontally or vertically in one tap
- **Perspective and MLS continuous warp**: drag the four corners freely for perspective skew, and use **2D MLS (moving least squares)** continuous smooth mesh warping consistent with Krita's core, completely eliminating hard creases and seams
- **Per-gesture undo within the session**: while a transform is previewed, every drag or warp gesture can be undone and redone on its own, and confirming commits the whole result to the canvas

## Free canvas adjustment (crop tool)

When resizing the canvas with the crop tool, two-finger pinch zoom, pan and rotation are supported, and the crop frame and image scaling give continuous real-time feedback.

## High-performance Liquify

Five high-precision, anti-aliased push-pull distortion tools based on a **Catmull-Rom cubic convolution resampling kernel**, preventing strokes from blurring after repeated passes:

| Deformation mode | How it acts | Typical use |
| :--- | :--- | :--- |
| **Push** | Pushes pixels along the stroke drag direction | Adjust facial feature proportions, reshape body curves and bone structure |
| **Bloat** | Expands outward from the brush center | Enlarge pupils, add volume to highlights |
| **Pucker** | Pulls inward toward the brush center | Narrow the chin, shrink nostril details |
| **Rotate CW** | Twists clockwise around the nib | Adjust curled cloth folds, spin hair tips |
| **Rotate CCW** | Twists counter-clockwise around the nib | Adjust reverse dynamic arcs |

- **Logarithmic size slider and parameter memory**: the Liquify brush size uses a logarithmic scale and adapts to the canvas size, and the last Liquify parameters are remembered after leaving the tool
- **Adaptive point insertion along the path**: high-frequency touch events are adaptively subdivided and interpolated along the drag path, removing stroke breaks and kinks caused by fast push-pull
- **Strictly confined to the active selection and Alpha Lock**: Liquify deformation is strictly confined inside the active selection, and on a layer with Alpha Lock enabled only the pixel positions of the color channels change, with the outline edge strictly forbidden to expand
