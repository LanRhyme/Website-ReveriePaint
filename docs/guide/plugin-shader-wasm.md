# Shader、WASM、资源包与打包调试指南

## 1. GLES 实时滤镜 (`filter_shader`)

`filter_shader` 插件在独立离屏 `EGL pbuffer + GLES2` 线程执行，宿主绑定固定全屏四边形顶点着色器（`vTexCoord` 顶向下归一化），插件提供 Fragment Shader 文件即可

### Uniform 约定

| Uniform | 类型 | 含义 |
| :--- | :--- | :--- |
| `uInput` | `sampler2D` | 源图层像素（**预乘 Pre-multiplied RGBA**） |
| `uResolution` | `vec2` | 文档像素尺寸 `(width, height)` |
| `uTime` | `float` | 会话时间（静态滤镜为 `0.0`） |
| `uSeed` | `float` | 随机种子 (`0.0..1.0`) |
| `u<key>` | `float` / `vec4` / `vec2` | 与 `params.json` 中同 `key` 参数一一绑定（`color` 为直通 RGBA，`point2d` 为 y 轴向下归一化坐标） |

::: warning 预乘 Alpha 注意事项
`uInput` 与输出 `gl_FragColor` 均为**预乘 RGBA**（半透明像素 `rgb <= a`），在着色器内进行亮度、对比度或反相运算前务必先还原 `vec3 straight = src.rgb / max(src.a, 1e-5)`，运算完毕后再乘回 `src.a`，否则会导致半透明像素边缘发白或溢色
:::

范式示例 (`sample-tint-filter/shaders/main.frag`):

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

## 2. WASM 像素算法 (`pixel_wasm`)

ReveriePaint 静态内置 `wasm3` 解释器，要求 WASM 模块导出 `memory` 与处理函数（同时支持脚本内 `wasm.run` 按需调用），提供两种内存协议:

1. **非零指针协议（推荐，Rust `#![no_std]` / C++ UB 友好）**: 导出 `rv_alloc(size: i32) -> i32` 与 `process_buf(ptr: i32, w: i32, h: i32, paramsPtr: i32, paramsLen: i32) -> i32`，宿主向 `rv_alloc(pixelBytes + paramsLen)` 申请非零线性地址并写入像素与参数，规避地址 `0` 空指针 UB
2. **兼容协议（线性偏移 `0`）**: 导出 `process(w: i32, h: i32, paramsOffset: i32, paramsLen: i32) -> i32`，像素写入偏移 `0`，参数 JSON 紧随其后

- **预乘 RGBA 与自动扩容**: 线性内存像素均为**预乘 RGBA8**（如反色应计算 `a - c` 并保留 `a`）；宿主按需自动 `ResizeMemory`（上限 `64 MiB`，模块文件上限 `16 MiB`，`pixel_wasm` 滤镜像素上限 `16M px`，`wasm.run` 上限 `4M px`），返回 `0` 表示成功
- **安全宿主导入 (`env`，无 WASI / 文件系统)**: 按需链接 `env.rv_log(ptr, len)` 与单精度数学函数 `sinf` / `cosf` / `tanf` / `sqrtf` / `powf` / `expf` / `logf` / `atan2f` / `floorf` / `ceilf`，拒绝任何 WASI 导入
- **真实指令级超时中断**: `wasm3` 解释器循环内置轻量级原子 deadline 检查，超时直接 trap 返回 `"wasm timed out"` 而不泄漏工作线程（`pixel_wasm` 滤镜默认 `4000 ms` + `5000 ms` 兜底看门狗；`wasm.run` 默认 `2000 ms`，可配 `100..4000 ms`）

::: warning C/C++ 空指针优化陷阱
仅在使用偏移 `0` 兼容协议时，因地址 `0` 等价于 `NULL`，`-O2` 会优化消除普通解引用，必须使用 `volatile uint8_t *`（Rust `read_volatile`/`write_volatile`、Zig `allowzero volatile`），或改用 `rv_alloc` + `process_buf` 协议
:::

多语言脚手架与编译命令（`pack_plugin.py --init . --type pixel_wasm --lang c|rust|zig`）:

```bash
# C（默认）
clang --target=wasm32 -O2 -nostdlib -Wl,--no-entry \
      -Wl,--export=process -Wl,--export-memory -o main.wasm main.c

# Rust (#![no_std] cdylib) / Zig (wasm32-freestanding)
# 使用 --lang rust 或 --lang zig 初始化后直接运行 ./pack.sh 即可自动编译至 plugin/wasm/main.wasm
```

## 3. 资源包 (`resource_pack`)

`resource_pack` 在 `manifest.json` 中声明以下一项或多项并申请 `palette_write` 权限:

- **色板 (`palette`)**: 支持 `reverie-palette` JSON（`{"palettes":[{"name","colors":["#RRGGBB"]}]}`）或 GIMP `.gpl` 文本，每包最多 `16` 个色板、每板最多 `256` 色
- **渐变 (`gradient`)**: JSON 格式 `{"format":"reverie-gradients","gradients":[{"name","stops":[{"pos":0.0,"color":"#RRGGBB"}]}]}`，每条 `2..16` 个严格递增色标，最多 `32` 条
- **图案 (`pattern`)**: 清单式 JSON `{"format":"reverie-patterns","patterns":[{"name","file":"patterns/paper.png"}]}`，最多 `32` 条，单张 PNG 边长 `<= 2048px` / `<= 16MB`
- **笔刷合集 (`brushes`)**: `[ "brushes/ink.kpp", "brushes/sketch.abr" ]` 字符串数组（最多 `32` 条，单条 `<= 32 MiB`），导入后按插件名自动分组并建快照，绝不覆盖内置笔刷

## 4. 打包、本地测试与故障排查

### 打包 `.revplugin` 标准压缩包

```bash
# 方式一: 独立插件仓库（已接入 vendor/reverie-paint 子模块），在根目录一键打包 plugin/ 到 dist/
./pack.sh

# 或直接调用子模块内校验打包器:
python3 vendor/reverie-paint/.agents/skills/reverie-plugin-dev/scripts/pack_plugin.py --pack .

# 方式二: 手动 ZIP 打包（务必进入 plugin/ 根目录执行，勿把外层目录与子模块打进去）
cd plugin
zip -r ../dist/my-plugin.revplugin . -x ".*" "__MACOSX/*"
```

### 排查与本地验证

- 安装失败报错时优先检查: `manifest.json` 是否直接在 ZIP 根目录、版本号是否为三段 Semver、权限名是否全小写合法、是否存在未声明或拼错路径、工具/面板/对话框是否误放在非 `script_js` 插件内
- 启用后运行异常处理: 打开管理页 **「运行日志」** 查看 `PluginDiagnostics` 异常堆栈与超时记录，或使用 **「脚本控制台」** 绑定插件逐句调用 `host.invoke` 定位返回值
- 仓库维护者可运行 `./gradlew :app:testDebugUnitTest`（纯模型单测）与 `./scripts/test_plugin_sandbox.sh`（QuickJS / wasm3 本机沙盒测试）完成端到端回归
