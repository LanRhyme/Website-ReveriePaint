# Projects, Gallery & WebDAV Backup

Project safety rests on three layers: **auto-save** (day to day) → **snapshot recovery** (accidents) → **cloud sync** (across devices). This page also covers gallery management and the home-screen widgets.

## Gallery management & home-screen widgets

### Gallery interactions & sorting

- **Artwork sorting and size**: sort persistently by recently modified, name or most strokes, switch between three card sizes, toggle artwork details and use a full-width floating search bar
- **Stacks (collections)**: drag one artwork over another and hover for 400 ms to merge them into a new stack, drag a multi-selection in as a batch, create a new canvas directly inside a stack (inheriting the current stack) and set a custom stack cover
- **Quick menu**: tap an artwork card or long-press it to open the artwork details (with **View Replay**, rename, export, copy, **Host Collab from Canvas** and more)
- **Importing external projects and images**: the home page can import `.revp`, `.kra` and `.psd` project files directly, or import an image to create a canvas; while painting, when you drop in or share an image from outside you can also insert it into the current canvas as a new layer (or add it via **⚙ → Canvas → Import Image**)

### Android home-screen widgets

Two kinds of native home-screen widgets are available:

- **Recent artwork showcase (4×2 / 2×2)**: shows the cover and spec details of your latest artwork; one tap goes straight into the canvas to keep painting
- **Creation dashboard and check-in card (4×2 / 2×2)**: shows your consecutive creation streak, total painting time and a 52-week activity heatmap, with one-tap new canvas

## The `.revp` project format

`.revp` is ReveriePaint's native project format; at heart it is a ZIP container:

| Contents | Description |
| :--- | :--- |
| Document metadata | Canvas size, DPI, color space, orientation, layer tree (order, grouping, blend modes, visibility), text vectors and 3D poses, animation parameters |
| Per-layer PNG | One lossless pixel payload per layer; hierarchy inside groups is organized as directories |
| Thumbnail | The preview shown in the gallery |

Timelapse frame sequences are stored separately in the app's private directory and follow the project's lifecycle (they are renamed, moved between stacks or deleted along with the project).

**Incremental save**: on the next save, unchanged layers reuse the PNG bytes from the previous output without re-encoding or recompressing, which sharply cuts the time and size cost of repeatedly saving big projects.

## Auto-save & snapshots

Settings → General:

| Item | Effect |
| :--- | :--- |
| Enable Auto-save | Saves silently in the background at the interval without interrupting strokes |
| Save Interval | Trigger frequency |
| Auto-save Toast Notification | Non-blocking notice after a save completes |
| Snapshot Retention Count | Cap on historical snapshots; the oldest one is dropped beyond it |

Snapshots are stored separately from regular saves and never overwrite each other. To return to an earlier state, go to **Settings → General → Recent Auto-saved Snapshots** and pick a version to restore or clean up.

## Crash recovery

The app has native crash interception built in: when accidents such as a graphics-stack crash or a system kill happen, it writes the current state into a protective snapshot as far as possible.

When you reopen the app, if the gallery home shows an **Unsaved project snapshot detected** banner, tap it to recover the draft from before the crash. No banner means the last exit took the normal path and the project is saved.

## WebDAV cloud sync

Standard WebDAV is supported: Nutstore, Nextcloud, Synology NAS and others all work.

Setup: Settings → Sync & Backup → enter the server address, username and authorization password.

Sync behavior:

- **Upload / pull on demand**: acts on a single project from the gallery; the whole library is never re-uploaded
- **Incremental comparison**: only changed project packages are transferred
- **Delete propagation (tombstones)**: a project deleted locally records a tombstone, and the cloud copy is cleaned up on the next sync so old versions cannot pull it back
- **Conflict handling**: when the same project is modified in two places, the newer one by modification time is kept and the old version goes into a backup directory

::: tip Handoff across devices
Sync manually once before continuing on a second device, and open the project only after the sync finishes, so you do not open an old version and save it back over the newer one.
:::

## Local backup & archiving

Besides WebDAV, **Sync & Backup** also offers local archiving: projects, custom brushes (bundled factory resources are filtered out automatically to avoid conflicts), palettes, stylus settings and preferences are packaged into one archive for moving to a new device or long-term storage. On import you choose which categories to restore (a failed restore rolls back automatically so the original projects are not damaged).

## Related

- Export formats and timelapse: [Export & Timelapse](/en/guide/export)
- Collaborative painting: [Multiplayer Collab (Beta)](/en/guide/collab)
- Auto-save and performance settings: [Settings & Performance](/en/guide/settings)
