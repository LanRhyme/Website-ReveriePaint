# Alpha Lock & Layer Isolation

Two switches that "focus on one layer": one restricts you to painting only inside existing pixels, the other lets you see only that layer.

## Alpha Lock (lock transparency)

Swipe a card left in the layers panel, or turn on **Alpha Lock / Lock Transparency** in `Layer Settings`.

Once enabled, the layer's transparent pixels are write-protected: every stroke, eraser, paint bucket, Liquify pass and filter can only affect **the existing opaque area**.

### Typical uses

- **Two-tone shading**: after flatting the base colors, enable Alpha Lock and press in the shadow areas directly with a large brush, and the edges follow the outline automatically
- **Line art recoloring**: enable the lock on the line art layer and sweep a large brush of deep red / deep brown across the whole area to get colored line art
- **Local color grading**: after locking, layer a low-opacity color on top and let it "show through", and it will not seep into blank areas of the canvas

::: tip Difference from a clipping mask
Alpha Lock locks the layer onto itself and needs no other layer; a clipping mask borrows the shape of the layer below, and both can be on at once — the lock handles "not painting outside this layer", clipping handles "not painting outside the base".
:::

## Layer isolation

Use it when there are so many layers that part of the artwork is hard to see:

- **Long-press the eye icon** (about 300 ms): only this layer is shown and the rest are temporarily hidden
- **Long-press again**: restores the previous visibility combination without turning layers back on one by one
- The panel row shows an isolation status marker, so you do not forget you are still in isolation mode

Good for checking: whether line art is closed, whether base color has missed spots, whether shadow edges bleed color; with a solid background it is easier to spot white specks and dirty edges.

## Transparency masks

When you need local transparency non-destructively, use a **transparency mask** rather than the eraser:

- `Layer Settings → Add Mask → Transparency Mask`
- On the mask, black = transparent, white = kept, gray = semi-transparent
- The mask can be inverted, shown on its own, and applied (merged into the layer's pixels)
- Deleting the mask restores everything completely, which the eraser cannot do
- Exporting `.kra` fully supports Krita's native `pixelselection` transparency masks, and importing `.psd` automatically converts layer masks into transparency masks

Prefer masks for gradient fade-outs, locally softened edges and irregular erasing.

## Related

- Clipping and inherit alpha: [Clipping Masks & Inherit Alpha](/en/guide/clipping)
- Layer type overview: [Layer System & Blend Modes](/en/guide/layers)
