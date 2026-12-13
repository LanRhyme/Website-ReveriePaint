# Touch Gestures & Shortcuts

The canvas ships a native, hardware-level multi-touch gesture engine that cleanly separates one-finger color picking, two-finger roaming, three-finger sliding and multi-finger undo.

## Common gestures at a glance

| Gesture | Effect | Behavior and details |
| :--- | :--- | :--- |
| `Two-finger pinch / rotate / move` | Viewport pan, zoom and rotation | Smooth transition around the midpoint between the two fingers; damping holds the view after you release |
| `Two-finger tap` | Undo | A quick tap instantly steps back one stroke or one layer change |
| `Two-finger hold` | Rapid continuous undo | Hold to keep walking back through history quickly until you release |
| `Three-finger tap` | Redo | A quick tap instantly restores the steps just undone |
| `Three-finger hold` | Rapid continuous redo | Hold to keep walking forward through history quickly |
| `Three-finger slide left/right or up/down` | Smooth brush adjustment | Slide with three fingers to adjust the current brush size and opacity continuously |
| `Three-finger quick swipe down` | Three-finger quick menu (customizable) | Opens a ring of capsules in the middle of the screen, Cut / Copy / Paste by default, with contents and order freely configurable |
| `Quick two-finger pinch inward` | Fit to screen (Pinch to Fit) | Instantly centers the canvas and scales it to the best full-screen fit, with a smooth transition |
| `One-finger double-tap on the canvas` | Quick layer pick at the touch point (customizable) | Searches top-down and lists every visible layer under the touch point, so you can switch the active layer in one tap |
| `One-finger long-press on the canvas` | Floating live eyedropper ring | Opens a vertical two-ring color picker that keeps clear of your finger and samples continuously as you move; tap the canvas with a second finger to switch between **Current Layer** and **All Layers** |

## Gesture mapping and the three-finger quick menu

### Extended gesture mapping

Gesture settings let you map actions to **one-finger double-tap**, **tap and slide** and other gestures, binding them to quick layer pick at the touch point, view flip, reset rotation, quick eraser toggle, undo/redo and other high-frequency actions.

### Three-finger swipe-down quick menu (capsule ring)

Quick-swipe down with three fingers anywhere on the canvas and a ring of capsules opens in the middle of the screen: the action capsules run clockwise starting from straight up, the center holds the **Quick Menu** button (tap it to customize), and the gaps between capsules are deliberate so the artwork is never covered as one block.

- **Default actions**: three clipboard operations — Cut, Copy, Paste
- **What can be arranged**: any entry in the quick action pool can be added — undo / redo, eraser toggle, color picking, swap foreground and background, brush size up and down, Alpha Lock, new layer, duplicate layer, merge down, clear layer, view flip, recenter view, view lock, disable touch, switch to previous tool and more
- **Automatic paging**: at most 6 items per page; beyond that, paging arrows and a page number appear at the bottom
- **Clipboard status**: the bottom of the menu always shows whether the action targets the selection or the whole layer; when the current layer has no pixels to copy, the layer type is unsupported or the clipboard is unavailable, the matching buttons grey out
- **Paste scope**: the clipboard only works inside the current artwork, and every paste creates a new layer, so you can move or discard it on its own at any time
- **Can be switched off entirely**: turn off **Three-finger swipe down to edit** in the settings panel; three-finger tap to redo is unaffected

### Customizing menu contents and order

Tap the **Quick Menu** button in the center of the menu, or **Customize quick menu** in the three-finger menu section of the settings panel, to open the arrangement panel:

- **Two tabs, Selected / Add**: on the Add tab, tap to add; on the Selected tab, use the up and down arrows to reorder and tap `−` to remove
- **Draft-style editing**: every addition, removal and reordering goes into a draft first and **only takes effect when you tap Save**; closing the panel discards the changes, and rotating the screen does not lose the draft
- **Restore defaults**: go back to the default Cut / Copy / Paste trio in one tap
- **At least one item**: the menu cannot be emptied down to zero items
- **Independent of the quick action bar**: arranging the three-finger menu never changes the actions on the quick action bar; the two keep separate configurations

## One-finger long-press picking and two-finger layer switching

Small physiological tremors while painting with a finger easily turn into an accidental canvas drag, so the system adds double debouncing and smooth hand-off:

- **moveSlop movement threshold**: while the long-press timer is running, slight movement inside the threshold counts as a steady long-press and does not interrupt summoning the eyedropper
- **Smooth timeout fallback to pan**: if the finger travels beyond the threshold, the system smoothly drops the color-picking decision and transitions seamlessly into canvas panning, ruling out stutter and viewport jumps
- **Anti-occlusion vertical offset**: the eyedropper ring shifts upward so it sits above your finger or pen tip; the outer ring is the latest sampled color and the inner ring the brush's original color
- **Second finger switches the sampled layer**: while the ring is summoned by a long-press, a light tap on the canvas with another finger switches the sampling source seamlessly between **Current Layer** and **All Layers**; stylus long-press picking is off by default (it can be enabled in the stylus settings)

## Stylus-only mode and touch isolation

- **Stylus-only drawing**: once on, the canvas only accepts active stylus tip signals; fingers only handle two-finger zoom and pan, and a palm resting anywhere on the canvas produces no stray strokes (one-finger pan can optionally be enabled, or use the Pan tool)
- **Hold Space to pan**: with a keyboard connected, holding `Space` switches temporarily to pan mode and releasing restores the previous brush or eraser instantly

## External keyboard shortcuts

**147** Krita-grade configurable shortcut actions are built in, covering the full range of tool, view, edit, layer, selection and filter operations:

- **Two slots and conflict detection**: each action has a primary and an alternate key slot, with search filtering, conflict detection and one-tap replacement
- **Built-in presets**: Krita, Photoshop, CSP and one-handed presets ship with the app, and preset configurations can be imported and exported as text
- **Long-press a tool key to switch temporarily**: long-press a tool shortcut (280 ms or more) to switch to that tool temporarily and release to snap back to the previous one; a short press switches permanently

| Common default key | Function | Common default key | Function |
| :--- | :--- | :--- | :--- |
| `B` | Switch to the brush tool | `E` | Switch to the eraser tool |
| `V` | Switch to move and free transform | `L` | Switch to the free lasso selection |
| `G` | Switch to the paint bucket and gradient tool | `I` | Switch to the eyedropper tool |
| `[` / `]` | Quickly shrink / grow the brush size | `X` | Swap foreground and background colors |
| `Ctrl + Z` | Undo | `Ctrl + Shift + Z` | Redo |
| `Ctrl + C` / `Ctrl + V` | Copy / paste | `Ctrl + A` / `Ctrl + D` | Select all / deselect |
| `Ctrl + I` | Invert the selection / invert colors | `Space (hold)` | Temporary pan of the canvas |
| `H` | Flip the view horizontally (display only) | `R (hold)` | Trigger the free canvas rotation gesture |

::: tip Flip shortcuts
`H` triggers a **view flip**, not a pixel flip: it only changes how you see the canvas and leaves the canvas data untouched, so it responds instantly no matter how many layers there are. To really mirror pixels, use **Full Flip** by long-pressing a flip icon in the canvas panel (see [View flip vs full flip](/en/guide/interface#view-flip-vs-full-flip)).
:::
