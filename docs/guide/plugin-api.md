# Host API 全量方法与权限手册

ReveriePaint 沙盒默认全拒绝（Fail-Closed），脚本仅能调用经过 `host.invoke` 或 `window.reverie` 暴露的白名单方法，且必须已在 `manifest.json` 中声明对应权限

## 1. 权限分级表（17 项）

| 权限名 (`wireName`) | 风险 | 允许的能力范围 |
| :--- | :--- | :--- |
| `document_meta` | `LOW` | 读取文档/工程列表只读元信息、视图缩放旋转镜像、订阅粗粒度事件、查询内置滤镜与笔刷列表、定时重入已声明脚本、按需执行包内 WASM (`wasm.run`) |
| `layer_read` | `LOW` | 读取图层树/缩略图/包围盒/蒙版/文本/动画状态、读取图层像素、轮询笔迹、渲染画布叠加层 |
| `selection_read` | `LOW` | 读取当前选区信息与引擎命名选区列表 |
| `palette_read` | `LOW` | 读取色板列表与当前前景色 |
| `collab_read` | `LOW` | 读取茶绘在线成员、光标、图层归属与非破坏派生事件流 |
| `workspace` | `LOW` | 插件私有应用级 Blob 暂存区 (`workspace.*`)，各插件互相隔离 |
| `layer_write` | `HIGH` | 图层增删改移组/合并/盖印/属性/蒙版/文本写、滤镜与调整层、像素写回、图层几何变换、填充、动画、笔刷态与 dab 级画笔写、撤销重做 |
| `selection_write` | `HIGH` | 选区修改、魔棒/相似色按颜色选区、存储选区加载与删除 |
| `palette_write` | `HIGH` | 用户色板 CRUD，以及资源包色板/渐变/图案/笔刷导入 |
| `canvas_write` | `HIGH` | 画布调整大小、裁剪、翻转与写入工程内嵌资产（协同模式下禁止） |
| `export` | `HIGH` | 保存工程 (`document.save`) 与发起导出 (`export.request` / `export.encode`)，目标路径由 SAF 确认 |
| `network` | `HIGH` | HTTP/HTTPS 同步或流式网络请求 (`net.*`) |
| `brush_write` | `HIGH` | 创建/更新/删除/复制用户笔刷预设、注册笔刷资源及写入笔刷引擎参数（内置预设只读） |
| `stylus_write` | `HIGH` | 修改压感曲线、速度压感、预测、悬停光标、侧键映射与手势屏蔽 (`gesture.*`) |
| `model_infer` | `HIGH` | 下载 `models.json` 声明的模型、执行推理与写回图层 |
| `file_io` | `HIGH` | 拉起 SAF 选文件或选保存路径中转字节流（插件永远看不到 URI 与路径） |
| `plugin_bus` | `HIGH` | 跨插件消息广播与订阅 (`bus.emit` / `bus.poll`)，须与 `manifest.bus` 白名单配合使用 |

## 2. 调用协议与常见错误信封

- QuickJS 中通过 `JSON.parse(host.invoke(method, argsObject))` 消费返回值
- WebView 中通过 `window.reverie.invoke(method, args)` 或异步 `await window.reverie.invokeAsync(method, args)` 调用
- 统一信封格式: 成功返回 `{"ok": true, "value": ...}`，失败返回 `{"ok": false, "error": "..."}`
- 常见错误: `permission denied`、`document changed during script run`、`script run superseded`、`engine timeout`、`main thread timeout`、`save restricted in collab`、`layer locked`、`plugin filter session active`

## 3. 全量方法目录

### 文档、视口、事件与导出

| 方法 | 权限 | 关键参数与语义 |
| :--- | :--- | :--- |
| `document.info` / `document.list` | `document_meta` | 读取宽高、名称、层数、选区标志及安全工程数量（不含磁盘路径） |
| `document.save` | `export` | 复用手动保存落盘 `.revp`，受协同保存限制拦截 |
| `export.request` / `export.encode` | `export` | `{format}`（`png/jpg/jpeg/webp/kra/psd`）拉起绘画页 SAF 导出确认宿主 |
| `events.poll` / `events.latest` | `document_meta` | 订阅 `document.opened/saved/closed`、`layers.changed`、`layer.activeChanged`、`selection.changed`、`brush.changed/sizeChanged/opacityChanged/flowChanged`、`color.changed`、`tool.changed`、`tool.options.changed`、`guide.changed`、`viewport.changed`、`history.changed`、`filter.committed`、`stylus.changed/button`、`animation.frameChanged`、`canvas.resized`、`panel.opened/closed/collapsed/boundsChanged` 与 `shortcut.down/up` |
| `pointer.current` / `pointer.poll` | `document_meta` | 零分配追踪画笔/指针坐标、悬停态、压感、倾角与侧键状态 |
| `canvas.resize` / `crop` / `flip` | `canvas_write` | 尺寸上限 `16384`，协同模式禁止 |
| `canvas.zoomTo` / `setRotation` / `setMirror` / `setPan` | `document_meta` | 控制显示视口，`zoom` 范围 `0.05..64`，`deg` 范围 `-360..360`，手势锁定期间拒绝 |
| `view.holdRotate` / `holdPan` / `view.get` | `document_meta` | 置位/释放旋转与抓手保持态或读取视口快照 |
| `tool.current` / `tool.list` / `tool.select` | `document_meta` | 查询当前工具快照、枚举内建与自身工具，或切换内建工具/自身插件工具/画笔橡皮模式 |
| `tool.options.get` / `tool.options.set` | `document_meta` / `layer_write` | 读写防抖、填充、圈涂、选区、渐变、形状、液化、取色器与标尺等非笔刷工具选项 |
| `guide.get` / `guide.set` | `document_meta` / `layer_write` | 读写绘图参考线显示、辅助绘制、对称轴数与旋转及透视/网格配置 |

### 图层、蒙版、文本与工程内嵌资产

| 方法 | 权限 | 关键参数与语义 |
| :--- | :--- | :--- |
| `layers.list` / `info` / `tree` / `thumbnail` / `bounds` | `layer_read` | 列表、单层详情、父子树结构、缩略图 base64 与有效像素包围盒 |
| `layers.extras.struct` / `findByUuid` | `layer_read` | 查询扩展属性或按稳定 UUID 定位扁平索引 |
| `layers.create` / `rename` / `remove` / `duplicate` / `mergeDown` | `layer_write` | 图层新建、改名、删除、上方复制及向下合并（索引 `0` 背景层受保护） |
| `layers.move` / `moveIntoGroup` / `extras.moveOut` / `group` | `layer_write` | 调整扁平位置、入组/移出组或批量建组（单次 `<= 64` 层） |
| `layers.setActive` / `setVisible` / `setOpacity` / `setBlendMode` | `layer_write` | 切换活动层及修改基础合成属性 |
| `layers.setAlphaLocked` / `setClipped` / `setLocked` / `setColorLabel` | `layer_write` | 锁定、剪贴、锁定态及 `0..8` 颜色标签 |
| `layers.setProps` / `extras.setAlphaInherited` / `extras.setPassThrough` / `extras.stamp` | `layer_write` | 引擎回读复核批量写属性、组穿透与可见层盖印 |
| `layers.flip` / `layers.transform` / `layers.fill` | `layer_write` | 水平/垂直翻转、2D 仿射变换及填充层 `#RRGGBB` 换色 |
| `layers.stampImage` | `layer_write` | 把 Base64 PNG/WebP（`data`）或本插件 `workspace` key（`workspace`）原位合成到目标图层；单张最长边 `<= 2048`、编码 `<= 16 MiB`，不限制画布总像素；按画布裁剪、不按选区裁剪，单步撤销 |
| `mask.add` / `remove` / `invert` / `apply` / `status` | `layer_write` / `layer_read` | 图层蒙版操作与状态查询 |
| `text.get` / `text.set` | `layer_read` / `layer_write` | 读取与更新文本图层内容、排版及样式 |
| `asset.list` / `asset.read` / `asset.write` | `document_meta` / `canvas_write` | 读写工程 `.revp` 内嵌插件资产，键强制隔离在 `reverie.anim.plugin.<pluginId>.*` |
| `undo` / `redo` | `layer_write` | 单步撤销与重做 |

### 像素、填充、内置滤镜、调整层与变形

| 方法 | 权限 | 关键参数与语义 |
| :--- | :--- | :--- |
| `pixels.read` / `pixels.write` | `layer_read` / `layer_write` | Base64 **预乘 RGBA8** 读写；单区 `<= 1M px`，文档总量 `<= 4M px`，存在选区时自动按选区裁切 |
| `wasm.run` | `document_meta` | 加载包内相对 `.wasm` 模块（`<= 16 MiB`）就地处理 Base64 预乘 RGBA8 缓冲（`1..4096` 边长、`<= 4M px`、`timeoutMs 100..4000` 默认 `2000`），返回 `{width, height, format: "rgba8_premul", data}` |
| `fill.patterns` / `fill.gradient` / `fill.pattern` | `layer_read` / `layer_write` | 读取包内声明图案列表并绘制渐变或图案填充 |
| `filters.list` / `filter.apply` / `applyType` / `curves` | `document_meta` / `layer_write` | 枚举 36 个内置滤镜（`reverie-f0..35`），应用基础/参数滤镜或 256B RGB 曲线 LUT |
| `adjust.create` / `adjust.get` / `adjust.set` | `layer_write` / `layer_read` | 非破坏调整层增查改，支持 768B（曲线）与 1024B（渐变映射）LUT |
| `transform.perspective` / `transform.warp` | `layer_write` | 四点透视变形与 `4..256` 点网格变形 |

### 选区、色板、笔刷与手写笔

| 方法 | 权限 | 关键参数与语义 |
| :--- | :--- | :--- |
| `selection.info` / `list` | `selection_read` | 查询活动选区及最多 16 条引擎命名存储选区 |
| `selection.selectAll` / `clear` / `invert` / `fromLayer` | `selection_write` | 全选、清空、反选及按图层 Alpha 建选区 |
| `selection.feather` / `grow` / `shrink` / `smooth` | `selection_write` | `1..250 px` 选区羽化、扩缩与平滑 |
| `selection.color.contiguous` / `similar` | `selection_write` | 魔棒与相似色按像素选区 |
| `selection.save` / `load` / `delete` | `selection_write` | 保存、加载或删除命名存储选区 |
| `selection.copy` / `cut` / `paste` | `selection_write` / `layer_write` | 复制或剪切当前选区到文档剪贴板，或将剪贴板内容粘贴为新图层 |
| `palettes.list` / `colors.current` / `colors.recent` / `colors.set` / `palettes.create` / `rename` / `delete` / `addColor` / `removeColor` | `palette_read` / `palette_write` | 读取色板、前景色与最近色，设置前景色（无需 `layer_write`），并管理用户自定义色板与色块 |
| `brush.setSize` / `setOpacity` / `setFlow` / `setColor` / `selectPreset` | `layer_write` | 修改实时画笔滑块与切换笔刷预设 |
| `brush.presets.list` / `get` / `create` / `update` / `delete` / `duplicate` | `document_meta` / `brush_write` | 管理用户自定义笔刷预设（内置预设只读） |
| `brush.engine.get` / `set` / `outline` / `secondaryColor` | `document_meta` / `brush_write` | 读写当前笔刷引擎实时参数与轮廓 |
| `brush.resource.register` / `list` / `preset.import` / `export` | `brush_write` / `document_meta` | 内容寻址注册笔尖资源与导入导出 KPP 预设 |
| `stroke.latest` / `stroke.poll` | `layer_read` | 轮询旁路 256 容量、32ms 节流的最近笔画事件 |
| `stroke.draw.begin` / `add` / `end` / `cancel` / `path` | `layer_write` | 按文档坐标点序列驱动当前笔刷真实落墨，一笔计作单步撤销 |
| `stylus.settings.get` / `setPressureCurve` / `setSpeedPressure` / `setPrediction` / `setFeedback` / `setCursor` / `setPenMode` / `setButton` | `document_meta` / `stylus_write` | 读写手写笔响应曲线与 7 品牌侧键设置 |
| `gesture.suppress` / `unsuppress` / `suppressed` | `stylus_write` | 按工具在武装期屏蔽长按吸色等宿主手势 |

### 动画、茶绘、叠加层与异步基础设施

| 方法 | 权限 | 关键参数与语义 |
| :--- | :--- | :--- |
| `animation.info` / `animation.keyframes.list` / `tracks.list` / `exposure.list` / `storyboard.get` / `audio.list` / `camera.list` / `cycles.list` / `animation.onionSkin.get` | `layer_read` | 只读查询动画时间轴、轨道、分镜、音频与摄影机 |
| `animation.setFps` / `setCurrentTime` / `setPlaybackRange` / `setLength` / `keyframe.*` / `onionSkin.set` | `layer_write` | 修改动画参数与关键帧（播放/落笔/分镜保护期拒绝） |
| `collab.state` / `layers` / `cursors` / `events` | `collab_read` | 查询多人茶绘房间的在线状态与图层归属 |
| `overlay.set` / `clear` / `get` | `layer_read` | 渲染文档坐标的画布矢量/像素叠加层（限 128 指令、33ms 节流） |
| `panel.open` / `panel.close` / `panel.list` / `dialog.open` / `dialog.close` | 无 | 主动在 `cursor`/`center`/四角或指定坐标宽高处打开、关闭或枚举自声明面板与对话框 |
| `panel.setBounds` / `panel.getBounds` | 无 | 运行期实时修改或读取面板宽高 (`120..560` x `96..640 dp`)、位置与折叠态，可选 `persist` |
| `panel.setIcon` / `panel.setStatus` / `ui.toast` | 无（`workspace` 源需 `workspace`） | 动态修改工具栏/浮球面板图标（含矢量命令与 `persist`/`reset`），在收起态显示状态与进度，或弹出画布轻提示 |
| `store.get` / `set` / `delete` / `keys` / `clear` | 无 | 插件私有字符串 KV（`key <= 64B`、`value <= 8KB`、总量 `<= 64KB`），`delete` 返回 `{deleted}`、`keys` 返回 `{keys}`、`clear` 返回 `{cleared}` |
| `settings.get` / `set` / `getAll` / `reset` | 无 | 插件独立持久化设置存储（`plugin_settings_<pluginId>`），自动与 `settings.params` 默认表融合并实时刷新详情设置页 |
| `workspace.put` / `get` / `list` / `delete` | `workspace` | 应用级私有大块字节工作区，支持 Widget `image` 直接引用 |
| `file.pick` / `read` / `save` / `cancel` | `file_io` | 经由 SAF 选择器由用户指定来源/目的地并读写字节 |
| `net.fetch` / `request` / `stream` / `result` / `cancel` | `network` | 同步 `<= 4 MiB`（`<= 5s`）或异步 `<= 32 MiB`（`<= 30s`）HTTP/HTTPS（禁 Cookie、限 3 跳） |
| `jobs.after` / `jobs.cancel` / `jobs.afterScript` | 无 / `document_meta` | 最长 10 分钟延时回调，每插件最多 8 个挂起任务，到点仍核对权限与代际 |
| `model.list` / `fetch` / `infer` / `result` / `cancel` / `apply` | `model_infer` | 按 `models.json` 下载校验 ONNX 模型并推理写回图层 |
| `bus.emit` / `bus.poll` | `plugin_bus` | 向 `manifest.bus` 白名单主题收发跨插件消息 |

> `panel.*` 与 `dialog.*` 仅作用于 `panels[]` / `dialogs[]` 声明的浮动面板与对话框；`homeWidgets[]` 没有运行期开闭或尺寸接口，刷新由主页卡片宿主管理（点击刷新按钮会以 `action = null` 重新调用控件树入口，或重载 HTML 小组件）

### `tool.options.*` 与 `guide.*` 参数分段说明

- **`tool.options.get({ section? })` / `tool.options.set({ section?, ... })`** 支持以下 9 个分段（也可一次传入多个分段对象）:
  - `stabilizer`: `type` (`0..2`)、`amount` (`0..1`)、`distanceMin` / `distanceMax` (`1..300`)、`distanceLocked`、`smoothPressure`、`scalableDistance`、`tailAggressiveness`
  - `fill`: `tolerance` (`1..100`)、`sampleLayers` (`0..1`)、`expand` (`-32..64`)、`feather` (`0..32`)、`closeGap` (`0..32`)、`opacity` (`0..1`)、`compositeOp`
  - `encloseFill`: `tolerance`、`sampleLayers`、`expand`、`feather`、`closeGap`、`regionMode` (`"all"|"transparent"|"specific_color"|"except_specific_color"`)、`includeContour`、`erase`、`specificColor`
  - `selection`: `mode` (`0..3`)、`lassoSubMode` (`0..2`)、`tolerance`、`sampleLayers`、`feather`、`closeGap`、`expand`、`smooth`
  - `gradient`: `type` (`0..2`)、`repeat` (`0..2`)、`reverse`
  - `shapes`: `strokeWidth` (`0.5..200`)、`fillMode` (`0..2`)、`keepAspect`
  - `liquify`: `mode` (`0..6`)、`brushSize` (`8..1000`)、`strength` (`0.05..1`)、`hardness` (`0..1`)
  - `picker`: `sampleLayers` (`0..1`)；`measure`: `strokeWidth` (`0.5..20`)
- **`guide.get()` / `guide.set({ ... })`** 支持 `visible`、`mode` (`"off"|"grid_2d"|"isometric"|"perspective"|"symmetry"`)、`assistedDrawing`、`opacity`、`colorHex`、`gridSize` / `gridOffsetX` / `gridOffsetY` / `gridRotationDeg`、`symmetryType` / `symmetryCenterX` / `symmetryCenterY` / `symmetryRotationDeg` / `symmetryRayCount` / `symmetryRotational`，以及 3D / 鱼眼透视参数 (`perspectiveRayCount` / `perspective3d` / `perspectiveYawDeg` / `perspectivePitchDeg` / `perspectiveRollDeg` / `perspectiveFovDeg` / `perspectiveShowGround` / `perspectiveShowCube` / `perspectiveGridDensity` / `perspectiveFisheye` / `fisheyeCenterX` / `fisheyeCenterY` / `fisheyeRadius`)
