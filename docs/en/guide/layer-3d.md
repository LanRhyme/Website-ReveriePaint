# 3D Reference Layers

A 3D reference layer is **3D assistance that never dirties your artwork**: pose and light a human, head or cat model inside the layer, trace lines and check perspective against it, then bake the current view into a standard pixel layer when you need final art.

![3D reference layer](/docs/doc-3d-layer.webp)

## Create

In the full layer panel (top right), choose **New 3D Reference Layer** from the **Layer Types** menu at the top; the model library opens. The quick layer panel has no entry for this.

| Model | Contents |
| :--- | :--- |
| Human Standard Mannequin (Male / Female) | Blender Studio CC0 assets with realistic muscle and bone structure |
| Full Body Mannequin (Standing / Seated) | 8-head proportions and structural blocks; good for blocking in a composition quickly |
| Asaro Planar Head Mannequin | Classic head planes in space for lighting and structural practice |
| 3D Domestic Cat | Detailed topology and a quadruped rig, with upright ears, whiskers and tail |
| Perspective Cube / Sphere / Cylinder | Spatial blocks, diffuse shading and pushed-perspective studies |
| Import Model | `.glb` / `.vrm` / `.pmx` / `.obj` |

![Select 3D reference model](/docs/doc-3d-picker.webp)

The models come from the Blender Studio human base meshes and community CC0 resources; the license is recorded in `assets/3d_models/CREDITS.md`.

## Before posing: three render styles

| Style | Use |
| :--- | :--- |
| **Clay** | Structural relationships only; closest to sculptural drawing |
| **Shading** | Clear light-shadow boundary and plane breaks; good for practising light and shadow zones |
| **Wireframe** | Topology, perspective and volume direction only |

## Viewport controls

A small floating toolbar (hugging the canvas edge, draggable):

| Mode | Action |
| :--- | :--- |
| **Rotate** | Drag to rotate the model; pinch with two fingers to zoom |
| **Pan** | Drag the model's position on the canvas to line up the composition |
| **Lighting** | Drag to change the key light direction and study the forms under different lighting |
| **Reset** | Back to the default camera position |
| Zoom in / out / reset zoom | Control the model's display size on the canvas separately |

Viewport controls only change **how the reference layer is presented**; they never touch canvas pixels and do not count toward the undo stack.

## Pose & bones

The **Pose & Bones** panel in the toolbar is split into four blocks:

### Quick pose presets

- **Human**: Standing, Sitting, Combat Action, Arms Crossed, Hands on Hips, Kneeling
- **Cat**: Standing, Sitting, Loaf, Walking, Curled Up, Pounce Ready, Rearing Up, Looking Back, Stretching

Tap once to switch to that pose; the current pose is pushed onto the undo stack first (`Undo Pose / Redo Pose`).

### Bone rigging

Once **Bone Rigging** mode is on, **tap a joint directly on the canvas** to select it and drag to rotate. The selected bone is highlighted, and the panel offers **Reset This Bone** for it; you can also drag a joint on the canvas to nudge its position.

### Joint fine-tuning (axis sliders)

With a joint selected, the sliders fine-tune it per axis, which is more controllable than dragging:

- Pitch / Yaw / Roll
- Human: head, spine, left and right upper arm, left and right elbow, left and right thigh, left and right knee
- Cat: head up and down, head turn, spine arch, curl, limb flexion, tail raise and sway
- The top bar filters by **body part**: All / Head / Torso / Forelimbs / Hindlimbs / Arms / Legs / Tail
- There is also **Model Rise (ground tweak)** for aligning the model with the canvas

Fine-tuning **rebinds bones instead of stretching the mesh**: when a bone moves, the mesh keeps its original volume and deformation quality and never stretches like clay.

## From reference to final art

- **Extract Outline**: extract the silhouette of the current view as a new layer, then ink directly on top of it
- **Rasterize Layer**: bake the current view and lighting into a standard pixel layer you can keep painting on and apply filters to

![More menu of the 3D tool](/docs/doc-3d-menu.webp)

- Once rasterized you can no longer rotate the model or edit bones; if you want to keep it adjustable, duplicate the layer before rasterizing

## Usage tips & caveats

- 3D layers take part in layer compositing and export, and just like normal layers they have visibility, opacity and blend mode
- Reference layers are good for settling pose and perspective, so **do not trace the mannequin's light-shadow boundary directly**: the planes are cut from the model's topology and may not match the light source you want
- 3D layers cost real-time rendering; two or three per project is still acceptable, but rasterize or hide them once the art is final
- On save, the 3D layer's model, pose, joint offsets and lighting direction are all written into `.revp` and restored when you reopen the file
- In exported PSD / KRA files the 3D layer contributes as the composited result of the current view and does not carry editable 3D data
