# Frame-by-Frame Animation & Onion Skin

ReveriePaint's animation is a frame-by-frame mode where **each layer is a track**: every bitmap layer is a track holding keyframes, and expanding the timeline below the canvas puts you into animation painting mode.

![Animation timeline](/docs/doc-animation.webp)

## Creating an animation canvas

Tick **Animation Canvas** when creating a canvas; the app automatically opens an animation channel on the topmost animatable layer (the background layer at index 0 is excluded) and applies the default frame rate.

On an existing project you can open the timeline at any time and turn any layer into an animation track.

## Timeline

In floating UI mode the timeline comes in two shapes, a centered floating island and a collapsed capsule, so you can free up canvas view whenever you like; in the track area you can drag the divider handle left or right to resize the track-name column.

| Action | Description |
| :--- | :--- |
| New keyframe | Insert a blank keyframe at the current frame |
| Clone keyframe | Duplicate the current frame's content in place; handy for small changes |
| Exposure stretch | Drag a frame block's right edge to set how long this frame holds (on ones, twos or threes) |
| Nudge reorder | Long-press a keyframe and drag it to another slot; the other frames make room automatically |
| Flip & compare | Long-press the previous or next frame for a quick preview; release to return to painting |
| Playback controls | Play/pause, frame rate, playback range |
| Group aggregation | When a layer group is collapsed, the timeline aggregates its child keyframes with stacked thumbnail previews |
| SRT storyboard & multiple audio tracks | Import an SRT storyboard to split out separate cels and manage multiple audio tracks, handy for lip sync |

## Onion skin

- Previous frames default to **vermilion** and following frames to **teal** (both colors are customizable through the same full 5-page color picker)
- Decay falloff: linear / smooth exponential / constant opacity
- **Keyframes Only**: skip the held frames of a multi-frame exposure and show only keyframes you actually drew
- Onion skin is display-only: it never paints into a layer and does not affect export

### Shift & Trace (temporary alignment)

Use it when checking complicated turns and motion arcs:

- **The stylus always paints on the current frame**
- **Two-finger drag only moves where the reference frame is displayed**, giving you a light-table alignment
- When you lift your fingers the reference frame snaps back; canvas content is untouched

## Foreground / background frames

Elements that must stay put (backgrounds, props) can be marked as foreground/background frames. They show constantly across all frames and do not take part in frame switching; the engine does not duplicate pixels for them, it is only a layer-level exemption.

## Frame rate & duration

- Frame rate sets playback speed and is independent of the frame-sampling density used on export
- Timeline length = the latest end frame across all track keyframes
- Adjusting the playback range lets you loop a single segment; changes to frame rate and playback range can both be undone

## Export

Animation export supports **GIF / MP4 / ZIP (PNG sequence)**, with resolution scale, frame range and transparent background (MP4 has no transparency). See [Export & Timelapse](/en/guide/export#exporting-animation).

## Related

- 3D reference layers work as per-frame pose reference: [3D Reference Layers](/en/guide/layer-3d)
- Layers and blend modes: [Layer system & blend modes](/en/guide/layers)
