# Main Interface & Toolbar Customization

ReveriePaint uses an immersive fullscreen workspace tuned for touchscreens — system bars hide automatically when you enter the canvas and come back when you leave — and offers flexible customization of the tool rail and floating panel layout.

![Main workspace overview](/docs/doc-ui-main.webp)

## Studio Home

The app opens on Studio Home by default (you can switch the default start page to the gallery under Settings → General). The bottom bar has three slots — **Home / Gallery / Settings** — plus a separate **+** button to create a new canvas:

- **Greeting and continue painting**: greets you by time of day and shows your current streak; the featured easel card presents the latest artwork preview, canvas details and a **Continue painting** action, with a horizontal switcher for recent drafts
- **Modular cards**: daily quote, creation-rhythm heatmap, studio news, quick canvas, studio shortcuts, color inspiration, top brushes and creation overview cards can be combined freely; plugins can also declare their own home widgets through `homeWidgets[]`
- **Free-form layout**: tap **Edit layout** in the top-right corner to drag cards into any order, hide cards, restore them from the **Hidden cards** tray below, or reset to the default layout in one tap
- **Theme wallpaper and shader backdrop**: supports a custom home wallpaper and multiple AGSL animated shader backdrops; the shader yields to a custom wallpaper, stays static when interface animations are off, and lowers its frame rate under power-saving mode or low battery

## Tool rail and custom icons

The left tool rail groups tools by function: brush, fill, shapes, selection, transform, view (pan / zoom / reference / quick windows) and assist tools (text / Liquify / Measure / drawing guides / symmetry / perspective / Shading Assist / comic panels).

- **Custom tool rail order**: show, hide and reorder tools freely in the **Customize Toolbar** panel
- **Custom tool icons**: give each tool a custom icon made from text, an emoji, a built-in icon or a gallery image; transparent monochrome images are tinted automatically to follow the current Morandi accent color

![Tool groups in the left rail](/docs/doc-ui-leftbar.webp)

## Floating panel layout and opacity

In the **Theme & Appearance** or **Floating Layout Setup** panel you can arrange the three main controls around the canvas as independent modules:

- **Docked by default vs free floating**: keep the classic edge-docked layout, or switch to floating capsules (on by default on large tablets)
- **Three independently docked components**: the top bar (TopBar), tool rail (Tools) and slider panel (Sliders) each get their own docking side and alignment preference, with vertical avoidance in the same corner so they never overlap
- **Floating margin and independent scaling**: adjust the inner padding between floating capsules and the screen edge (floating margin), and scale floating panels independently without the global UI font scale affecting them
- **UI opacity**: set the opacity of **Main Interface Panels** (tool rail and top bar) and **Floating Panels** (layer, brush and color popups) separately

## Quick floating panels and the quick action bar

To speed up high-frequency actions, ReveriePaint adds quick floating widgets that can be docked and dragged freely:

- **Quick brush panel**: keeps your favorites and most-used brushes on hand; tap to switch brushes, long-press to enter edit mode and drag to reorder
- **Quick layers / quick color / OKLCH color windows**: lightweight always-on windows that stay out of the main sightline
- **Custom quick action bar**: docks to a canvas edge or any empty area, with freely configured slots for common actions
  - View Flip H / View Flip V (View Flip, mirrors the display only)
  - Fit and recenter in one tap (Fit & Reset View)
  - Open the layers panel instantly (Toggle Layers Panel)
  - Toggle selection and invert selection (Invert Selection)
  - Clear the current layer (Clear Layer)
- **Long-press reordering**: long-press an icon on the quick bar to feel a light haptic tick, then reorder or remove actions freely; drag a floating window out past the screen edge by its handle to free up drawing space

## Reference window

Tap **Reference** in the view group of the tool rail to open a separate reference window:

- **Two independent pages**: switch between **Image Reference** and a thumbnail reference of the **Current Canvas**; zoom and pan state is kept per page and never interferes with the other
- **Pick colors directly**: use the eyedropper or a long-press to sample colors from the reference image in the window

## View flip vs full flip

"Flip canvas" is split into two operations with entirely different meanings, one for "take a quick look" and one for "really change the artwork":

| Aspect | View flip | Full flip |
| :--- | :--- | :--- |
| What it acts on | Mirrors the **display** only, not a single pixel changes | Mirrors the pixels of every paintable layer, layer by layer |
| Cost | Zero; instant switching no matter how many layers there are | Requires redrawing every layer, noticeably slow with many layers |
| Undo stack | Never enters the undo stack | Packed into a **single** composite undo step, so one undo rolls it back |
| Export and timelapse | Does not affect export results and is not recorded in the timelapse | Really changes the artwork, so it is recorded |
| Typical use | Check compositional balance, paint a few strokes in comparison, switch back at any time | Mirror the artwork for good once the drawing is final |

### Ways to trigger

There are three entry points: the **Flip Horizontal / Flip Vertical** icons in the **Transform & Adjust** group on the **Canvas** page of the settings panel, the quick action bar, and the keyboard and quick commands.

| Entry | Interaction | Result |
| :--- | :--- | :--- |
| Settings panel → Canvas → Transform & Adjust → Flip Horizontal / Vertical | **Single tap** | View flip (the icon highlights while that axis is flipped) |
| Settings panel → Canvas → Transform & Adjust → Flip Horizontal / Vertical | **Long-press** | Full flip, which also resets the view flip on that axis |
| **View Flip H / V** on the quick action bar | Tap | View flip, toggling between the "not flipped" and "flipped" highlight states |
| External keyboard `H` / quick command "View Flip Horizontal" | Trigger | View flip (horizontal) |

A long-press full flip resets the view flip at the same time; otherwise the two mirrors stack and the canvas looks like it "flipped without changing". Full flip has no default shortcut, so a stray touch cannot rewrite pixels.

### Pivoting on the current view center

View flip pivots on the **center of the current on-screen view**, not the canvas center: whatever sits at the center stays at the center before and after the flip, so you never have to drag the canvas back to find the spot you were painting, and it still holds when the canvas is rotated — the mirror axis rotates with it, so the artwork is never thrown to the diagonally opposite corner, and switching back and forth repeatedly never accumulates drift.

::: warning How to read it while painting
Under view flip, stroke placement, selections and color picking all follow the mirrored display, so "you paint where you see" always holds. Interface readouts such as the Measure tool's numbers do not mirror and stay upright and readable, while the text tool preview counts as artwork content and does mirror — it previews exactly what will be written into the layer once you commit.
:::

## Canvas view locks, aids and the undo bar

The top bar and settings offer fine-grained control over viewport gestures and canvas display:

- **Independent zoom lock (Zoom Lock)**: once locked, two-finger pinch no longer changes the canvas zoom level; only two-finger pan and roaming remain
- **Independent rotation lock (Rotation Lock)**: once locked, the two-finger rotation gesture is disabled, thoroughly preventing the canvas from picking up a slight tilt while you paint with two-finger roaming
- **Pixel grid (Pixel Grid)**: when you zoom past 1600%, single-pixel boundaries appear automatically, which suits pixel-art touch-up
- **Interpolate zoom smoothing**: **off** by default so pixel edges stay crisp when you zoom in on details; when on, zooming shows bilinear smoothing
- **Static canvas background grid**: the workspace background and transparent base support a faint static grid, with customizable grid size and opacity
- **Quick sliders**: always-on control of brush size and opacity (switchable to flow), laid out as one slider or two side by side
- **Floating undo bar**: a capsule slider summoned by long-pressing the panel's undo button or by repeated gesture undo; drag it left or right to undo and redo quickly in a row (a master switch in the view display settings controls it)

![Top bar settings panel](/docs/doc-ui-settings.webp)

## Left-hand mode and edge palm rejection

The input layer is hardened against the palm contact and system-gesture conflicts that come with painting on large tablets:

- **Whole-interface mirroring**: with left-hand mode enabled in preferences, the tool rail, quick sliders, top bar and all floating panels mirror to the right side of the screen
- **Dynamic exclusion of system edge gestures**: Android system APIs exclude the left and right back-gesture strips across the full height, so starting a stroke at the canvas edge can never accidentally trigger the system back-to-home or back-out gesture
- **Dynamic edge buffer**: painting at the screen edge automatically enables dynamic coordinate damping to prevent edge touch samples from jumping
