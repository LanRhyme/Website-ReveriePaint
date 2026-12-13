# Clipping Masks & Inherit Alpha

These two features look like "two names for the same thing", but their clipping scopes are entirely different, and using the wrong one produces "the mask is clearly on, yet color still spills outside".

## One-line distinction

| | **Clipping Mask** | **Inherit Alpha** |
| :--- | :--- | :--- |
| Clipping basis | The **next layer directly below** | The union of visible pixels of **all layers below within the same group** |
| Needs a layer group | No | **Must** be inside a layer group |
| Best for | Coloring attached to a single layer (shadow stuck to line art) | Coloring a whole set of elements (a character illustration split across layers) |
| Panel icon | The clipping marker on the card | `α` |

The shortcut button at the top of the layers panel can switch between the two (Settings → Layers → **Layer Header Shortcut for Inherit Alpha**).

## Clipping masks

Turn on the clipping mask on the target layer and it only shows inside the opaque area of **the layer below it**:

- A shadow layer with clipping enabled stuck onto the base color layer → anything painted outside is clipped away too
- To change the shape: edit the pixels of the base color layer below, and the clipped layer above follows automatically
- There can be several clipped layers, stacked and all sticking to the same base; their order follows the layers panel from bottom to top
- **Smart continuous clipping mask**: when a new layer is created between a clipping mask base and the clipped layers above it, the new layer automatically inherits and enables the clipping mask state
- Clipping inside a group only affects adjacent layers within that group; a group itself can also be clipped, sticking to the next layer outside the group

::: tip Common pitfall
If an empty layer or a layer with clipping off sits between the clipped layer and its base, the clipping "stops working" — clipping looks for **the next visible layer immediately adjacent**, so after reordering, confirm that they are still adjacent.
:::

## Inherit alpha

The clipping basis for inherit alpha is **the union of all layers below it inside the same group**:

```
[Group] Character color group
  ├── Highlights (Inherit Alpha ✓ + Overlay)
  ├── Shadows (Inherit Alpha ✓ + Multiply)
  └── Base color (off, responsible for laying in the shape)
```

- However the shadows and highlights are painted, they only appear where "base color plus the other layers below in the group" have been painted
- When the base color's shape changes, the shadows and highlights above follow automatically
- **It must be placed in a group**: placed directly at the root it punches down through the background layer, which amounts to clipping to the whole canvas and looks like it has no effect

::: warning Why a group is mandatory
The "below" of inherit alpha is computed over the subtree of the group it belongs to; at the root, what lies below is the background layer and the whole artwork, so the clipping scope becomes the entire canvas.
:::

## Which one to use

- Only two layers: **clipping mask**, more direct
- A whole set (base color + shadow + highlight + texture): **inherit alpha**, clipped uniformly inside the group, with no reconnecting needed when layers are added or removed
- Several layers to clip at once without grouping: enable clipping on each layer separately against the same base

## Difference from Alpha Lock

Alpha Lock locks **the layer's own** transparent pixels (you can only paint on existing pixels) and does not involve other layers; clipping and inherit alpha **borrow someone else's shape**. The three often work together: enable Alpha Lock on the base color layer to paint the shadow areas, and clipping masks on the layers above to paint highlights.

See [Alpha Lock & Layer Isolation](/en/guide/alpha-lock) for details.
