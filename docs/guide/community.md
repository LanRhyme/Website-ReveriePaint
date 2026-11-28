# 问题反馈教程与创作者群

遇到程序异常、闪退或可复现的缺陷，建议优先在 GitHub Issues 提交反馈以便开发者追踪与修复进展；如果暂时没有 GitHub 账号，也可以先在创作者社群反馈

![通过 GitHub Issue 记录反馈](/docs/doc-feedback-issue.webp)

## 提 Issue 前先确认三件事

1. **确认是否为最新版本**：先到 [官网下载页](https://reveriepaint.lanrhyme.top/download/) 或 [GitHub Releases](https://github.com/LanRhyme/ReveriePaint/releases) 检查是否已有新版修复
2. **确认架构包匹配**：绝大多数设备使用 `arm64-v8a`，32 位旧设备使用 `armeabi-v7a`
3. **搜索已有 Issue**：先在 [Issues 列表](https://github.com/LanRhyme/ReveriePaint/issues) 搜索关键词，如果已有相同问题，直接在原 Issue 下补充你的设备信息即可，无需重复新建

## 手把手提 Issue 四步教程

### 第一步：准备日志与复现信息

不同问题获取日志的方式不同：

- **功能异常 / 卡顿 / 导入失败**：打开应用内「设置 → 导出日志」，一键将运行日志复制到剪贴板
- **发生底层闪退（崩溃弹窗）**：当 C++ 引擎或驱动异常触发原生崩溃拦截器时，弹窗会自动抓取最多 48 帧 Native 符号堆栈与寄存器上下文，直接点击弹窗上的**「复制并导出」**即可保存完整诊断日志
- **无法进入应用就闪退**：可通过电脑连接 USB 调试后抓取日志：
  ```bash
  adb logcat -d -s AndroidRuntime:E ReveriePaint:* DEBUG:* > reverie_crash.txt
  ```

### 第二步：打开模板并分类提交

1. 登录 GitHub 后点击进入 [新建 Issue 页面](https://github.com/LanRhyme/ReveriePaint/issues/new/choose)
2. 根据反馈类型选择对应模板（例如「Bug Report / 缺陷报告」或「Feature Request / 功能建议」）

### 第三步：按清晰结构填写内容

标题尽量一句话说清「在什么场景下出了什么问题」（例如：`[Bug] 4K 画布开启对称后使用液化工具闪退`），正文按以下模板填写：

```markdown
## 设备与版本
- 设备型号：例如 小米平板 6 Pro / 三星 Tab S9
- 系统版本：例如 Android 14 / HyperOS 1.0
- 应用版本：例如 v1.11.3 (arm64-v8a)

## 复现步骤
1. 新建 4096×4096 画布
2. 开启垂直对称辅助
3. 切换至液化工具在画布涂抹，第 2 笔时应用闪退

## 预期与实际结果
- 预期：正常推拉变形
- 实际：直接弹出崩溃拦截弹窗或退回桌面

## 日志 / 截图附件
（将复制的日志粘贴在下方代码块，或直接把截图/录屏拖入编辑框）
```

### 第四步：上传附件并提交

- **截图与录屏**：直接将图片或 MP4 录屏拖拽到 GitHub 编辑框即可自动上传（录屏对还原触控手势与压感问题帮助极大）
- **问题工程 / 笔刷样本**：如果是特定 `.revp`、`.psd`、`.abr` 或 `.bundle` 引发的导入/渲染异常，可将文件打包为 `.zip` 拖入上传，或附上云盘链接
- **隐私提醒**：上传截图前请留意遮挡 WebDAV 服务器地址、用户名或个人密码等敏感信息

点击页面底部 **Submit new issue** 即完成提交，后续修复进展会在同一页面收到通知

## 创作者社群

欢迎加入画师社群交流作画技巧、分享笔刷、反馈体验建议或获取测试预览包：

::: tip 官方创作者交流群
- **QQ 交流群**：`729283213` — [点击唤起 QQ 加入交流群](https://qm.qq.com/q/729283213)
- **Discord 社区**：[点击加入 ReveriePaint Discord](https://discord.gg/METJeXY92t)
:::
