# ReveriePaint User Manual

ReveriePaint is a native Android painting app built on the **Krita rendering core**. Strokes, layers, blend modes, filters and animation all run on the same Krita engine, while the interface is rebuilt from scratch for touch — no desktop-style menu tree, and every high-frequency action within two fingers' reach around the canvas.

::: tip How to use this manual
- First time here: start with [Installation & First Painting](/en/guide/install) and you will have a first stroke on the canvas, saved, within ten minutes.
- Already painting: jump straight to [Layers](/en/guide/layers), [Clipping Masks](/en/guide/clipping), [3D Reference Layers](/en/guide/layer-3d), [Animation](/en/guide/animation) or [Multiplayer Collab](/en/guide/collab).
- Looking up a specific action: use the search box at the top right, or press `Ctrl + K` / `⌘K`.
:::

## Docs map

| Section | What it covers | Popular entry points |
| :--- | :--- | :--- |
| **Getting started** | Installation, first painting, interface layout, gestures and shortcuts | [Interface Tour](/en/guide/interface) · [Gestures & Shortcuts](/en/guide/gestures) |
| **Painting** | Brush parameters, pressure, Brush Studio, color, shapes/text/comic panels and guides, selections and filters | [Brush & Pressure](/en/guide/brush) · [Brush Studio](/en/guide/brush-studio) |
| **Layers** | Layer types, blend modes, clipping masks, Alpha Lock, 3D reference layers | [Layer System](/en/guide/layers) · [3D Reference Layers](/en/guide/layer-3d) |
| **Animation** | Frame-by-frame timeline, onion skin, SRT storyboards, animation and timelapse export | [Frame Animation](/en/guide/animation) · [Export & Timelapse](/en/guide/export) |
| **Projects & collab** | Multiplayer Collab, `.revp` projects, auto-save and snapshot recovery, WebDAV sync, settings | [Multiplayer Collab](/en/guide/collab) · [Projects & Backup](/en/guide/project) · [Settings](/en/guide/settings) |
| **Plugins & extensions** | `.revplugin` sandboxed plugin architecture, manifest, Host API, UI, shaders/WASM and AI prompts | [Plugin System](/en/guide/plugins) · [AI Development Prompts](/en/guide/plugin-ai-prompts) · [Host API](/en/guide/plugin-api) |
| **Reference** | FAQ, feedback, documentation contributions | [FAQ](/en/guide/faq) |

## Requirements

| Item | Requirement |
| :--- | :--- |
| OS version | Android 6.0 (API 23) or later |
| CPU architecture | `arm64-v8a` recommended; older 32-bit devices can use the `armeabi-v7a` package |
| Stylus | Supports Wacom EMR passive pens (Samsung S Pen and similar), mainstream active capacitive styluses, and external drawing tablets |
| Layer limit | Not hard-coded; estimated dynamically from available memory and canvas size |
| License | GPL-3.0-or-later open source (with [Plugin License Exception](/en/guide/plugin-policy)), no account required, no mandatory network access |

## Capabilities

- **Studio Home**: time-of-day greeting and a continue-painting feature card, customizable cards (daily quote, creation rhythm, news, color inspiration, plugin widgets and more), free-form drag layout and multiple animated shader backdrops
- **Painting**: Krita brush engines (including MyPaint-style brushes, pixel brushes and watercolor-style smudge brushes), 35+ filters, Stabilizer, Krita weighted smoothing, speed-simulated pressure and barrel rotation
- **Aids & creative tools**: standalone multi-text vector layers, comic panel tool, 1–3 point and 5-point fisheye perspective, rotational symmetry and kaleidoscope, dwell-to-shape and Shading Assist (Beta)
- **Color & picking**: a unified 5-page color picker (wheel / square / harmonies / palettes / sliders), plus an OKLCH floating picker and a 3D lighting sphere
- **Layers**: nested groups, 20+ blend modes, clipping masks, inherit alpha, Alpha Lock, transparency masks, stroke layers, fill layers, adjustment layers, filter layers and clone layers
- **References**: 3D reference layers (human, head, cat and other models with posable skeletons, adjustable lighting and line-art extraction) and a two-page independently zoomable reference window
- **Animation**: frame-by-frame timeline, onion skin, layer-group aggregation, SRT storyboards with multiple audio tracks, and animation export (GIF / MP4 / PNG sequence)
- **Collab & projects**: multiplayer online Collab (Beta), native `.revp`, Krita `.kra`, layered PSD import/export, auto-save and crash snapshot recovery, WebDAV cloud sync
- **Plugins & extensions**: `.revplugin` sandboxed extension system with QuickJS script macros/panels/WebView, Studio Home widgets, GLES shader filters, WASM pixel algorithms and resource-pack import (see [Plugins](/en/guide/plugins) and [AI Prompts](/en/guide/plugin-ai-prompts))
- **Timelapse**: real-time frame-captured timelapse with free-speed preview and MP4 / GIF / PNG sequence export

## Interface at a glance

![Main painting screen overview](/docs/doc-ui-main.webp)

Four regions: the left tool rail and brush strip, the canvas in the middle, floating panels on the right (layers / brush / color), and the top bar (undo, redo, new layer, delete, duplicate, settings, close). Every panel can be dragged, pinned or collapsed — see [Interface Tour](/en/guide/interface).

## Download & feedback

- Download: [GitHub Releases](https://github.com/LanRhyme/ReveriePaint/releases) · [MirrorChyan mirror](https://mirrorchyan.com/en/projects?rid=ReveriePaint&os=android)
- Feedback: [GitHub Issues](https://github.com/LanRhyme/ReveriePaint/issues/new/choose) (attaching a log is fastest — see [FAQ](/en/guide/faq))
- Source: [LanRhyme/ReveriePaint](https://github.com/LanRhyme/ReveriePaint)
