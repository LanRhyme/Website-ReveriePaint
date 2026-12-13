# Shaders, WASM, Resource Packs & Packaging Guide

## 1. GLES real-time filters (`filter_shader`)

A `filter_shader` plugin runs on a dedicated off-screen `EGL pbuffer + GLES2` thread; the host binds a fixed full-screen quad vertex shader (`vTexCoord` normalized top-down), so the plugin only needs to supply a Fragment Shader file

### Uniform conventions

| Uniform | Type | Meaning |
| :--- | :--- | :--- |
| `uInput` | `sampler2D` | Source layer pixels (**premultiplied RGBA**) |
| `uResolution` | `vec2` | Document pixel size `(width, height)` |
| `uTime` | `float` | Session time (`0.0` for static filters) |
| `uSeed` | `float` | Random seed (`0.0..1.0`) |
| `u<key>` | `float` / `vec4` / `vec2` | Bound one-to-one to the parameter with the same `key` in `params.json` (`color` is straight RGBA, `point2d` is a normalized coordinate with the y axis pointing down) |

::: warning Premultiplied alpha caveat
Both `uInput` and the output `gl_FragColor` are **premultiplied RGBA** (`rgb <= a` on semi-transparent pixels). Before any brightness, contrast or invert math in the shader, always un-premultiply first with `vec3 straight = src.rgb / max(src.a, 1e-5)` and multiply by `src.a` again afterwards, otherwise semi-transparent pixel edges wash out or bleed color
:::

Canonical example (`sample-tint-filter/shaders/main.frag`):

```glsl
precision mediump float;
varying vec2 vTexCoord;
uniform sampler2D uInput;
uniform float uamount;
uniform vec4 utint;

void main() {
  vec4 src = texture2D(uInput, vTexCoord);
  if (src.a <= 0.0001) {
    gl_FragColor = vec4(0.0);
    return;
  }
  vec3 straight = src.rgb / src.a;
  vec3 mixed = mix(straight, utint.rgb, clamp(uamount, 0.0, 1.0));
  gl_FragColor = vec4(mixed * src.a, src.a);
}
```

## 2. WASM pixel algorithms (`pixel_wasm`)

ReveriePaint statically embeds the `wasm3` interpreter. A WASM module must export `memory` and a processing function (on-demand calls through `wasm.run` inside scripts are supported too), and two memory protocols are available:

1. **Non-zero pointer protocol (recommended, friendly to Rust `#![no_std]` / C++ UB)**: export `rv_alloc(size: i32) -> i32` and `process_buf(ptr: i32, w: i32, h: i32, paramsPtr: i32, paramsLen: i32) -> i32`; the host asks `rv_alloc(pixelBytes + paramsLen)` for a non-zero linear address and writes the pixels and params there, avoiding null-pointer UB at address `0`
2. **Compatibility protocol (linear offset `0`)**: export `process(w: i32, h: i32, paramsOffset: i32, paramsLen: i32) -> i32`; pixels are written at offset `0` and the params JSON follows immediately after

- **Premultiplied RGBA and automatic growth**: linear-memory pixels are always **premultiplied RGBA8** (for an invert, compute `a - c` and keep `a`); the host calls `ResizeMemory` automatically as needed (cap `64 MiB`, module file cap `16 MiB`, `pixel_wasm` filter pixel cap `16M px`, `wasm.run` cap `4M px`), and a return of `0` means success
- **Safe host imports (`env`, no WASI / filesystem)**: `env.rv_log(ptr, len)` and the single-precision math functions `sinf` / `cosf` / `tanf` / `sqrtf` / `powf` / `expf` / `logf` / `atan2f` / `floorf` / `ceilf` are linked on demand, and any WASI import is rejected
- **True instruction-level timeout interruption**: the `wasm3` interpreter loop has a lightweight atomic deadline check built in, so on timeout it traps at once and returns `"wasm timed out"` without leaking the worker thread (`pixel_wasm` filters default to `4000 ms` plus a `5000 ms` backup watchdog; `wasm.run` defaults to `2000 ms` and is configurable from `100..4000 ms`)

::: warning C/C++ null-pointer optimization trap
This only applies when using the offset-`0` compatibility protocol: because address `0` is equivalent to `NULL`, `-O2` optimizes plain dereferences away. You must use `volatile uint8_t *` (Rust `read_volatile`/`write_volatile`, Zig `allowzero volatile`), or switch to the `rv_alloc` + `process_buf` protocol
:::

Multi-language scaffolds and compile commands (`pack_plugin.py --init . --type pixel_wasm --lang c|rust|zig`):

```bash
# C (default)
clang --target=wasm32 -O2 -nostdlib -Wl,--no-entry \
      -Wl,--export=process -Wl,--export-memory -o main.wasm main.c

# Rust (#![no_std] cdylib) / Zig (wasm32-freestanding)
# After scaffolding with --lang rust or --lang zig, just run ./pack.sh to compile to plugin/wasm/main.wasm automatically
```

## 3. Resource packs (`resource_pack`)

`resource_pack` declares one or more of the following in `manifest.json` and requests the `palette_write` permission:

- **Palettes (`palette`)**: accepts `reverie-palette` JSON (`{"palettes":[{"name","colors":["#RRGGBB"]}]}`) or GIMP `.gpl` text; up to `16` palettes per package and `256` colors per palette
- **Gradients (`gradient`)**: JSON in the form `{"format":"reverie-gradients","gradients":[{"name","stops":[{"pos":0.0,"color":"#RRGGBB"}]}]}`, each with `2..16` strictly increasing stops, up to `32` gradients
- **Patterns (`pattern`)**: manifest-style JSON `{"format":"reverie-patterns","patterns":[{"name","file":"patterns/paper.png"}]}`, up to `32` entries, a single PNG `<= 2048px` per side / `<= 16MB`
- **Brush collections (`brushes`)**: a string array such as `[ "brushes/ink.kpp", "brushes/sketch.abr" ]` (up to `32` entries, `<= 32 MiB` each); after import they are grouped by plugin name and snapshotted, and bundled brushes are never overwritten

## 4. Packaging, local testing & troubleshooting

### Packaging a standard `.revplugin` archive

```bash
# Option 1: standalone plugin repository (with the vendor/reverie-paint submodule wired in), package plugin/ into dist/ from the root in one step
./pack.sh

# Or call the validating packager inside the submodule directly:
python3 vendor/reverie-paint/.agents/skills/reverie-plugin-dev/scripts/pack_plugin.py --pack .

# Option 2: manual ZIP packaging (be sure to run it inside the plugin/ root, and do not zip the outer directory or the submodule)
cd plugin
zip -r ../dist/my-plugin.revplugin . -x ".*" "__MACOSX/*"
```

### Troubleshooting & local verification

- When installation fails with an error, check first: whether `manifest.json` sits directly in the ZIP root, whether the version is three-part Semver, whether permission names are all lowercase and valid, whether any path is undeclared or misspelled, and whether a tool / panel / dialog was put into a non-`script_js` plugin by mistake
- When it misbehaves after being enabled: open **Run log** in the plugin manager page to inspect `PluginDiagnostics` exception stacks and timeout records, or bind the plugin in **Script console** and call `host.invoke` statement by statement to pin down the return values
- Repository maintainers can run `./gradlew :app:testDebugUnitTest` (pure model unit tests) and `./scripts/test_plugin_sandbox.sh` (local QuickJS / wasm3 sandbox tests) for end-to-end regression
