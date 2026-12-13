# 35+ Filters & Line-Art Extraction

ReveriePaint bundles a complete GPU / native-accelerated filter matrix that can be applied instantly to the current paint layer (or locally inside a selection), or used to create a non-destructive **Filter Layer** whose parameters can be fine-tuned again and again.

## Interaction

- **Top pill slider for quick adjustment**: in filter or adjustment mode, the top pill progress groove can be swiped horizontally to adjust the main parameter quickly, with minimal controls that never cover the artwork
- **Filter Layer**: create one from the type menu in the full layers panel to apply a color-grading or blur effect non-destructively to the layers below; rasterizing a filter layer automatically applies the effect layer by layer to the affected layers beneath it

## Full filter catalogue

| Category | Included filters and underlying algorithms |
| :--- | :--- |
| **Color** | **HSV Hue/Saturation/Value**, **HSL Hue/Saturation/Lightness**, RGB/CMYK Curves, Levels, Vibrance, Color Balance, Temperature & Tint, Shadows & Highlights, Exposure, Grayscale, Invert, Threshold (binarize) |
| **Blur & Smooth** | Gaussian Blur, Motion Blur, Radial / Zoom Blur, Surface Blur, Defocus Blur (Bokeh) |
| **Enhance** | Bloom / Glow, Sharpen, Drop Shadow, Edge Neon Glow, Find Edges (Sobel), including **Transparent Line Art** mode, Emboss |
| **Maps & Channels** | Gradient Map (reusing the full 5-page color picker to edit color stops), Luminance to Alpha (line-art extraction), Color to Alpha (one-tap keying), Luminance to Opacity |
| **Artistic & Distort** | Halftone Dots, Mosaic / Pixelate, Oil Painting (Kuwahara), Noise / Grain, Scanlines (CRT), Glitch (Chromatic Aberration), Ripple Distortion, Twirl / Swirl |

## Core filters in practice

### Luminance to Alpha and Find Edges (line-art extraction)

Sketch by hand on real paper, then photograph it with the tablet camera and import it into the project:
1. Select the layer that holds the photo
2. Open the filter menu and choose **Maps & Channels > Luminance to Alpha** (or **Enhance > Find Edges** with Transparent Line Art mode enabled)
3. Pure white and pale gray paper turns into a transparent channel instantly, fully preserving the black hand-drawn pencil texture and line detail and saving the tedious manual cut-out

### Gradient Map (one-tap color over a black-and-white sketch)

A coloring workhorse in thick-paint illustration workflows:
- After finishing a black-and-white sketch with light, shadow and gray values, apply the Gradient Map filter
- By adding color stops such as deep red, warm yellow and cool white highlights on the gradient bar (the full 5-page color picker is available for precise color choice), the system automatically maps gray values to the corresponding color steps and lays in the overall mood quickly

### Bloom

Simulates the scattering halo that a camera's wide aperture and airborne dust give bright light sources, injecting airy translucency into glinting character eyes, magic auras and backlit sunsets.
