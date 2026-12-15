# 插件市场与分发指南

ReveriePaint 内置插件市场由官方纯索引仓库 [ReverieNook/ReveriePaint-Plugins](https://github.com/ReverieNook/ReveriePaint-Plugins) 驱动，用户可在应用内直接浏览、检索、预览文档并安装或更新 `.revplugin` 插件，开发者也可以按照标准化流程提交自己的插件索引

## 浏览与安装插件

1. 打开主页设置 → 工具组 → **「插件管理」**（或绘画页设置 → 高级 → **「插件管理」**）
2. 点击顶部 **「插件市场」** 按钮打开市场弹窗
3. 支持按关键词、作者或标签检索，并按 `script_js`、`filter_shader`、`pixel_wasm`、`resource_pack` 类型筛选；如果已安装插件在市场存在新版本，界面会优先展示 **「可更新」** 筛选与更新徽标
4. 点击任意插件卡片或右侧 **「安装」** / **「更新」** 按钮，会弹出详情与确认窗口，集中展示预览封面图、来源地址、作者、许可证、标签、所需权限（高危权限高亮提醒）以及本地化 `README` 说明文档
5. 确认后应用会带实时进度条下载 `.revplugin` 压缩包，随后执行与本地导入完全一致的安全解压与权限校验；如果压缩包内真实声明的权限超出安装前预览范围，系统仍会再次弹窗请求授权

### 自定义市场源

- 默认市场源为官方 GitHub Pages 地址：`https://reverienook.github.io/ReveriePaint-Plugins/index.json`
- 点击市场弹窗右上角的链接图标，可以填入镜像加速地址或自建插件索引 URL（支持 `http://` 与 `https://`），随时可点击 **「恢复官方源」** 切回默认索引

## 市场仓库架构（纯索引模式）

市场仓库采用 **纯索引模式**，不直接托管 `.revplugin` 二进制包，安装产物由各插件开发者托管在自己的仓库 Release 中：

```text
ReverieNook/ReveriePaint-Plugins
├── index.json                 # GitHub Actions 自动生成并部署到 GitHub Pages
├── template/                  # 新插件提交模板
└── plugin/<plugin-id>/
    ├── manifest.json          # 与 .revplugin 包内原样一致的清单
    ├── market.json            # 市场扩展字段（downloadUrl / repository / i18n 等）
    ├── icon.png               # 可选：插件图标（透明底单色模板图标会自动随主题着色）
    ├── preview.png            # 可选：640x360 预览封面图
    ├── i18n/<locale>.json     # 可选：本地化名称与简介
    ├── README.md              # 必填：英文说明文档
    └── README.zh-CN.md        # 必填：中文说明文档
```

## 投稿发布你的插件

1. 在你自己的仓库中开发、校验并打包 `.revplugin`（推荐使用仓库内置 Skill `.agents/skills/reverie-plugin-dev/`），将 `.revplugin` 附件上传到 GitHub Release
2. Fork [ReverieNook/ReveriePaint-Plugins](https://github.com/ReverieNook/ReveriePaint-Plugins)，参考 `template/` 在 `plugin/<插件ID>/` 目录放入 `manifest.json`、`market.json` 以及可选的 `icon.png`、`preview.png` 和 `i18n/zh-CN.json`
3. 遵循命名与双语文档规范：`manifest.json` 的 `name` 尽量使用英文或中英混合（PR CI 强制校验须包含至少一个英文字母），`description` 必填（建议英文，中文译文放入 `i18n/zh-CN.json` 或 `market.json`），且必须拆分为英文 `README.md` 与中文 `README.zh-CN.md`（或在 `market.json` 同时提供 `readmeUrl` 与 `readmeI18n["zh-CN"]`）
4. 遵循 [许可例外与合规政策](/guide/plugin-policy)：代码插件需开源并填写 `repository` 与 `license`（闭源/商业插件需先通过官方审核），纯创意资源包 `resource_pack` 不受开源或源码仓库限制
5. 本地运行 `bun scripts/validate_plugins.ts` 验证格式无误后提交 Pull Request，审核合并后 CI 会自动重建 `index.json` 并上线 GitHub Pages

## 官方示例插件：绘画倒计时

原内置的悬浮倒计时工具已拆分为官方示例插件 **「绘画倒计时」**（`top.lanrhyme.countdown`，作者 `LanRhyme`），源码托管于 [ReverieNook/reverie-plugin-countdown](https://github.com/ReverieNook/reverie-plugin-countdown) 并已上架官方插件市场：

- 零额外权限（`permissions: []`），完全运行在沙盒 WebView 与 QuickJS 定时任务体系之上
- 支持 1/3/5 分钟预设、1 到 999 分钟自定义时长、暂停/继续/重置、折叠悬浮胶囊进度环以及后台到点提示
- 可作为悬浮工具面板类插件的完整参考范例
