# Shapes, Perspective, Text & Comic Panels

ReveriePaint ships a high-precision geometric drawing engine, multi-mode symmetry and perspective assistance, QuickShape, independent multi-text vector layers and a comic panel tool, covering illustration and concept art, mechanical perspective and serialized comic production alike.

## Geometric shapes & QuickShape

### Standard geometric drawing

- **Standard primitives**: line, rectangle, ellipse, regular polygon, star and polyline tools
- **Bezier path tool**: add control handles interactively and adjust the smooth curvature; on confirm the path is rasterized with the current brush tip
- **Independent fill and stroke control**: configure stroke only, fill only, or stroke with an underlying fill

### QuickShape (dwell-to-shape)

Draw a line, rectangle, ellipse or polygon freehand with the brush, then **hold the nib still for a moment** and the stroke is recognized and snapped into a clean geometric shape (the trigger dwell time and angle snapping can be customized in gesture settings):

- **Drag to fine-tune**: without lifting the nib after the shape forms, drag to change its size, angle and vertices
- **Works with symmetry and perspective**: QuickShape is supported with symmetry guides or 3D perspective assistance enabled, and the geometric shape and its mirrored branches preview and commit in sync

## Drawing-guide grids and perspective system

The drawing guides panel uses a two-tab layout, **Spatial Guides** and **QuickShape**, supporting one-tap enable/disable with a tap highlight as well as assisted snapping controls:

- **2D Grid**: customize grid size, position offset, rotation angle and the semi-transparent guide-line color
- **Isometric grid**: 2.5D axonometric perspective grid with the same position and angle adjustments, suited to pixel scenes, miniature models and architectural concept art
- **Multi-mode perspective system**:
  - **1-point, 2-point, 3-point and 5-point fisheye perspective**: two modes, **Vanishing Rays** and **3D Grid** (adjustable pitch, yaw, roll, FOV, ground grid and solid cube)
  - **5-point fisheye perspective**: spherical grid and center rays, with directional curve drawing and snapping controls
  - **Off-canvas extreme vanishing points**: pinch the viewport smaller with two fingers, then drag a vanishing point beyond the canvas's physical bounds, suited to wide-field, deep-focus scenes
  - **Radial ray density and snapping**: adjust how dense the perspective rays are on the fly; with assisted snapping on, each stroke locks onto the nearest perspective direction, which effectively prevents stroke wobble

## Symmetry

- **4 symmetry modes**: vertical (left-right mirror), horizontal (top-bottom mirror), rotational and kaleidoscope (mirror plus rotation), with a customizable radial count
- **Axis center and angle adjustments**: independent X / Y center sliders plus a **Reset Center** shortcut; the outer handle rotates freely from 0°–180° and magnetically snaps in 45° steps
- **Live pressure-symmetry response**: mirrored strokes stay strictly in sync with the main stroke's pressure, so line width and density are identical on both sides
- **Atomic symmetry undo**: the main stroke and all mirrored sub-strokes from one stroke are packed into a single atomic operation, and undo clears them together with no leftovers

## Standalone multi-text vector layers

Pick the **Text** tool in the left tool rail to create an independent vector text layer on the canvas:

- **Multiple text blocks per layer**: one text layer can hold several independent text boxes, each edited inline with a tap
- **Layout and styling**: switch between horizontal and vertical writing, drag the bounding handles to wrap text, adjust font and size, line height and letter spacing, alignment, and color with the full 5-page color picker
- **Non-destructive storage**: text vector data is written into the `.revp` project in full and can be edited again at any time; when you need pixel-level edits or filter processing, rasterize it to a paint layer in the layers panel

## Comic panel tool

Designed for single-page comics and webtoon storyboards, and usable with the **B5 Comic** preset canvas:

- **Panel groups and clipping masks**: once a panel container is created, the panel paint layers inside are automatically clipped to the panel frame, so strokes never spill outside it
- **Interactive split and merge**: split existing panels horizontally, vertically or diagonally, merge several panels, duplicate, move, and adjust border radius, thickness and color
- **Centering snap and undo protection**: panels snap to center and to alignment guides while dragged, and every split, style and order change goes onto the undo stack

## Shading Assist (Beta)

A semi-automatic lighting aid for anime characters and character art (the on-device depth-estimation model is downloaded on first use when prompted):

- Estimates spatial volume and surface normals from the current line-art and flat-color layers, then combines them with a draggable 3D light direction to generate anime-style two-tone shadows, jaw and neck cast shadows and reinforced cloth-fold boundaries; the result can be exported as a separate shadow layer for further refinement
