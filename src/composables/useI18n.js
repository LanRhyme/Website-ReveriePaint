import { ref, computed } from 'vue'

const STORAGE_KEY = 'rp_lang'

export const SUPPORTED_LANGS = [
  { id: 'zh-CN', label: '简体中文', short: '简' },
  { id: 'zh-TW', label: '繁體中文', short: '繁' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'ja', label: '日本語', short: '日' }
]

function normalizeLang(lang) {
  if (!lang) return 'zh-CN'
  const lower = lang.toLowerCase()
  if (lower === 'zh' || lower === 'zh-cn' || lower === 'zh-hans') return 'zh-CN'
  if (lower === 'zh-tw' || lower === 'zh-hk' || lower === 'zh-mo' || lower === 'zh-hant') return 'zh-TW'
  if (lower.startsWith('en')) return 'en'
  if (lower.startsWith('ja')) return 'ja'
  if (lower.startsWith('zh')) return 'zh-CN'
  return 'en'
}

function getInitialLang() {
  if (typeof window === 'undefined') return 'zh-CN'
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    const normalized = normalizeLang(saved)
    if (SUPPORTED_LANGS.some(l => l.id === normalized)) return normalized
  }
  const browserLang = navigator.language || navigator.userLanguage || ''
  return normalizeLang(browserLang)
}

const currentLang = ref(getInitialLang())

export const messages = {
  'zh-CN': {
    header: {
      tagline: 'Android 原生数字绘画',
      nav: {
        features: '核心特性',
        toolkit: '快捷窗口',
        origin: '设计原则',
        get: '获取应用',
        docs: '使用文档'
      },
      download: '下载',
      mobileDownload: '前往 Releases 下载 APK',
      menu: '导航菜单',
      langTitle: '界面语言'
    },
    hero: {
      titleLine1: '把桌面级图像内核，',
      titleLine2: '装进安卓平板',
      sub: '基于 Krita C++ 原生图像引擎开发，提供 240+ 官方笔刷预设、动态稀疏瓦片图层、多品牌手写笔压感调校与事件流延时回放，遵循 GPL-3.0 协议免费开源，无广告与内购',
      downloadApk: '下载 APK',
      docs: '使用文档',
      source: 'GitHub',
      colophon: 'Android 7.0+ · Krita C++ 内核 · 240+ 笔刷 · 25 种混合模式 · 35 种实时滤镜 · GPL-3.0',
      deviceAlt: 'ReveriePaint 主画布，展示图层面板、笔刷工具栏与画作绘制界面'
    },
    features: {
      title: '专业创作工作流',
      sub: '保留桌面级参数与笔刷控制权，针对 Android 平板触控与手写笔交互深度适配',
      blocks: [
        {
          id: 'bench',
          label: '笔刷工作台',
          title: 'Krita 引擎笔刷工作台',
          body: '完整接入 Krita 笔刷渲染核心，支持生成式矢量笔尖、贴图笔尖库、默认/高斯/柔和羽化算法、圆度与罗盘旋转调节，并在右侧离线试画板实时预览笔触效果',
          tags: ['生成式矢量笔尖', '贴图笔尖库', '三种边缘羽化', '右侧实时试画板'],
          alt: '笔刷工作台界面，左侧为笔尖外形与参数滑块，右侧为实时试画板'
        },
        {
          id: 'pen',
          label: '手写笔适配',
          title: '多品牌手写笔与压感曲线',
          body: '内置可编辑压感映射曲线与五档预设模板，针对主流 Android 平板手写笔提供按键映射、侧滑手势与触觉震动适配，同时完整兼容标准 Android 触控笔协议',
          tags: [
            'OPPO Pencil 2 Pro',
            'HUAWEI M-Pencil',
            'HONOR Magic-Pencil',
            '三星 S Pen',
            '小米灵感触控笔',
            'vivo / iQOO Pencil',
            '通用 Android 协议'
          ],
          alt: '手写笔设置页，包含自定义压感映射曲线与多品牌手写笔适配列表'
        },
        {
          id: 'stats',
          label: '创作数据',
          title: '本地创作统计与活跃日历',
          body: '自动汇总累计作画时长、绘制笔画、作品数量与导出记录，并生成 52 周创作热力日历、常用画幅比例及高频笔刷偏好统计，所有数据仅保存在本地',
          tags: ['累计时长与笔画', '52 周活跃热力日历', '常用画幅比例', '高频笔刷排行'],
          alt: '创作数据与成就页，展示累计作画时长、总笔画、52 周活跃热力日历与常用画笔统计'
        }
      ]
    },
    toolkit: {
      title: '自由排布的悬浮快捷窗口',
      sub: '参考窗、取色器、图层面板与常用笔刷条均可独立悬浮停靠，按绘画习惯随时呼出或收起',
      showcase: {
        alt: 'ReveriePaint 画布上同时悬浮展开参考窗、HSV 与 OKLCH 取色窗口、图层面板与快捷笔刷栏'
      },
      colors: [
        {
          title: '悬浮参考窗',
          desc: '支持载入外部高分辨率参考图，也支持实时镜像投影当前主画布；可自由拖曳位置、双指缩放与独立锁定'
        },
        {
          title: '多模式悬浮取色',
          desc: '支持经典 HSV 色轮与感知亮度均匀的 OKLCH 切片/色轮/滑块同屏呼出，并内置色彩调和与 3D 受光球'
        },
        {
          title: '浮动图层面板',
          desc: '将图层管理、图层组嵌套、剪贴蒙版、Alpha 锁定与 25 种混合模式收敛在轻量浮窗内，用完即收'
        },
        {
          title: '快捷工具与笔刷条',
          desc: '支持自定义 28 个常用工具槽位与笔刷快捷条贴边悬浮，单手即可快速切换笔刷、橡皮、吸管与套索'
        }
      ],
      specsTitle: '底层架构与核心细节',
      specsSub: '围绕 Android 平板性能与离线创作可靠性构建',
      specs: [
        {
          title: '动态稀疏瓦片图层',
          desc: '按需分配瓦片内存，百层大尺寸画布依然保持流畅响应；完整支持剪贴蒙版、Alpha 锁定与 25 种混合模式'
        },
        {
          title: '35 种实时无损滤镜',
          desc: '覆盖色彩调整、高斯与动态模糊、边缘增强、通道映射及空间变形，所有滤镜均支持实时画布预览'
        },
        {
          title: '逐帧动画时间轴',
          desc: '内置逐帧手绘动画轨道与洋葱皮透视辅助，可直接完成动画草稿绘制与预览'
        },
        {
          title: '事件流延时回放',
          desc: '以极低内存开销记录笔迹、图层与滤镜演变，随 .revp 工程完整归档，支持 0.5x–4x 倍速拖动回放'
        },
        {
          title: '触控手势与纸感反馈',
          desc: '支持双指平移缩放旋转、双指轻点撤销、三指重做、长按吸色，以及纸面摩擦音效与压感震动反馈'
        },
        {
          title: '独立离线工程',
          desc: '全部数据打包为独立 .revp 文件保存在本地，支持后台多档自动保存与意外恢复，完全离线运行'
        }
      ]
    },
    origin: {
      title: '设计原则',
      sub: '专注数字绘画本身，不以移动端为由削减核心功能',
      pillars: [
        {
          title: '保留桌面级参数',
          desc: '完整移植 Krita 物理颜料计算与多维度笔刷设置，让画师在 Android 平板上同样拥有精准的笔触与图层控制'
        },
        {
          title: '完全离线，零广告内购',
          desc: '无开屏广告、无会员订阅、不收集任何画作或隐私数据，断网环境下依然可正常新建、编辑与导出工程'
        },
        {
          title: 'GPL-3.0 开放源码',
          desc: '应用源码与 .revp 工程归档格式全部开源，遵循 GPL-3.0 协议开放给所有创作者与开发者'
        }
      ]
    },
    get: {
      title: '下载 ReveriePaint',
      sub: '完全免费开源，支持 Android 6.0 及以上设备（64 位 / 32 位）',
      specLine: 'Android 6.0+ (API 23) · arm64-v8a / armeabi-v7a · GPL-3.0 开源协议',
      primaryLinks: [
        { text: '极速下载 APK', href: '/download/', primary: true },
        { text: '使用文档', href: '/docs/' },
        { text: 'GitHub Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { text: 'Mirror酱通道', href: 'https://mirrorchyan.com/zh/projects?rid=ReveriePaint&os=android' }
      ],
      communityTitle: '创作者交流群',
      communityBody: 'QQ 群 729283213 · 交流平板绘制体验、分享笔刷配置与反馈问题',
      copyQQ: '复制群号 729283213',
      copiedQQ: '已复制 729283213',
      joinQQ: '加入 QQ 群',
      copyCommunity: '复制群号 729283213',
      copiedCommunity: '已复制 729283213',
      joinCommunity: '加入 QQ 群',
      sourceTitle: '开源与贡献',
      sourceBody: '基于 Kotlin、Jetpack Compose 与 Krita C++ 内核开发，欢迎提交 Issue 或 PR',
      repoLink: 'GitHub 仓库',
      issueLink: '提交 Issue'
    },
    download: {
      breadcrumbCurrent: '下载',
      headerLabel: '下载',
      title: '下载 ReveriePaint 最新版',
      sub: '专为 Android 平板与手机打造的原生专业数字绘画工具，搭载 Krita C++ 核心图像处理内核，提供官方原源与 gh-proxy 国内极速直链下载',
      latestPill: '正式版',
      specs: {
        size: '安装包大小',
        date: '发布日期',
        minSystem: '最低系统',
        arch: '适配架构',
        license: '开源协议'
      },
      arch: {
        title: '选择设备芯片架构',
        hint: '64 位主流推荐 · 32 位老旧兼容',
        arm64Name: '64 位 (ARM64-v8a)',
        arm64Badge: '主流推荐',
        arm64Desc: '适用于绝大多数现代 64 位安卓平板与手机',
        armv7Name: '32 位 (ARMv7)',
        armv7Badge: '兼容旧机',
        armv7Desc: '适用于老旧 32 位设备、特定系统或墨水屏平板',
        armv7Note: '下个里程碑版本起正式自动随 Release 分发'
      },
      proxy: {
        title: '选择下载通道与加速镜像',
        hint: '默认官方源 · 支持一键切换 gh-proxy 加速镜像',
        nodes: {
          direct: {
            name: 'GitHub 官方源',
            badge: '默认官方',
            desc: 'GitHub 官方原始发布直链'
          },
          ghProxyCom: {
            name: 'gh-proxy.com',
            badge: '国内加速',
            desc: 'gh-proxy 骨干镜像加速，国内免翻墙满速直连'
          },
          ghproxyNet: {
            name: 'ghproxy.net',
            badge: '备用镜像',
            desc: '高带宽镜像备用加速节点'
          },
          ghProxyOrg: {
            name: 'gh-proxy.org',
            badge: '多线加速',
            desc: '多线路负载均衡加速节点'
          }
        }
      },
      actions: {
        downloadNow: '立即高速下载 APK',
        officialSource: 'GitHub 官方源',
        copyLink: '复制下载直链',
        copiedLink: '已复制直链',
        armv7UnavailableTitle: '当前版本暂未开放 32 位在线下载',
        armv7UnavailableSub: '底层构建与 CI 自动化已就绪，将于下个里程碑版本起正式随 Release 发布',
        switchArm64: '切换至 64 位版本',
        urlLabel: '当前调用链接'
      },
      channels: {
        label: '备用渠道',
        title: '备用与多元分流渠道',
        sub: '若上述通道下载受限，可通过以下途径高速获取应用包与最新构建',
        mirrorTitle: 'Mirror酱 国内镜像',
        mirrorDesc: '专为大陆安卓用户打造的开源软件托管镜像，国内云服务器高速节点直连',
        mirrorCta: '前往 Mirror酱',
        qqTitle: 'QQ 群文件',
        qqDesc: '群号 729283213，群文件保存历史版本安装包、笔刷预设包与内测构建',
        qqCopy: '复制群号 729283213',
        qqCopied: '已复制群号',
        qqJoin: '一键加群',
        discordTitle: 'Discord 社区',
        discordDesc: '加入官方 Discord 服务器交流平板绘画工作流、笔刷预设与反馈建议',
        discordCopy: '复制 Discord 邀请',
        discordCopied: '已复制邀请链接',
        discordJoin: '加入 Discord',
        githubTitle: 'GitHub Releases',
        githubDesc: '历史里程碑版本、源码压缩包与完整提交记录都在这里',
        githubCta: '浏览 Releases'
      },
      changelog: {
        label: '更新日志',
        titleSuffix: '版本特性详情',
        sub: '本次构建的改动明细',
        defaultGroup: '更新内容'
      },
      faq: {
        label: '安装说明',
        title: '安装与使用常见问题',
        sub: '首次安装与启动前后常被问到的问题',
        items: [
          {
            q: '系统提示「未在应用商店收录」或安全警告？',
            a: 'ReveriePaint 是由社区推动的纯开源非营利项目，未向各家应用市场支付上架年费与认证费；在系统拦截页面点击「继续安装」，或在设置中退出「纯净模式」即可，代码全量开源于 GitHub，无广告、无内购、无后台追踪'
          },
          {
            q: '手写笔压感与防误触如何设置？',
            a: '首次启动后进入「设置 - 手写笔与压感」校准压感过渡曲线，作画时打开快捷工具栏的「禁用画布触控」，主画布只响应笔尖，手指留给双指缩放与画布旋转'
          },
          {
            q: '如何更新到后续新版本？',
            a: '直接下载新版 APK 覆盖安装即可，画作、图层、笔刷收藏与工程文件都会保留，也可以在应用内「关于」里检查最新发布'
          }
        ]
      }
    },
    footer: {
      tagline: 'Android 原生数字绘画',
      links: [
        { label: '最新下载', href: '/download/' },
        { label: '使用文档', href: '/docs/' },
        { label: 'GitHub', href: 'https://github.com/LanRhyme/ReveriePaint' },
        { label: 'Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { label: 'Mirror酱下载', href: 'https://mirrorchyan.com/zh/projects?rid=ReveriePaint&os=android' },
        { label: 'QQ群 729283213', href: 'https://qm.qq.com/q/729283213' },
        { label: 'Issues 反馈', href: 'https://github.com/LanRhyme/ReveriePaint/issues' },
        { label: 'GPL‑3.0 协议', href: 'https://www.gnu.org/licenses/gpl-3.0.html' }
      ],
      copyright: '© {year} LanRhyme · 基于 GPL‑3.0 协议开源',
      disclaimer: 'Krita 为其各自所有者的商标，本项目与 KDE 无隶属关系'
    },
    docsNav: {
      brandTag: '文档手册',
      searchPlaceholder: '搜索章节或关键字（Ctrl+K）',
      home: '官网首页',
      toc: '目录',
      collapse: '收起',
      copiedGroup: '群号已复制',
      qqGroup: 'QQ 群 729283213'
    },
    docsNotice: {
      title: '语言提示',
      text: '文档手册目前以简体中文为主，多语言翻译正在进行中',
      dismiss: '知道了'
    }
  },
  'zh-TW': {
    header: {
      tagline: 'Android 原生數位繪畫',
      nav: {
        features: '核心特性',
        toolkit: '快捷視窗',
        origin: '設計原則',
        get: '取得應用',
        docs: '使用手冊'
      },
      download: '下載',
      mobileDownload: '前往 Releases 下載 APK',
      menu: '導航選單',
      langTitle: '介面語言'
    },
    hero: {
      titleLine1: '把桌面級圖像核心，',
      titleLine2: '裝進安卓平板',
      sub: '基於 Krita C++ 原生圖像引擎開發，提供 240+ 官方筆刷預設、動態稀疏瓦片圖層、多品牌手寫筆壓感調校與事件流延時回放，遵循 GPL-3.0 協議免費開源，無廣告與內購',
      downloadApk: '下載 APK',
      docs: '使用手冊',
      source: 'GitHub',
      colophon: 'Android 7.0+ · Krita C++ 核心 · 240+ 筆刷 · 25 種混合模式 · 35 種即時濾鏡 · GPL-3.0',
      deviceAlt: 'ReveriePaint 主畫布，展示圖層面板、筆刷工具列與畫作繪製介面'
    },
    features: {
      title: '專業創作工作流',
      sub: '保留桌面級參數與筆刷控制權，針對 Android 平板觸控與手寫筆互動深度適配',
      blocks: [
        {
          id: 'bench',
          label: '筆刷工作台',
          title: 'Krita 引擎筆刷工作台',
          body: '完整接入 Krita 筆刷渲染核心，支援生成式向量筆尖、貼圖筆尖庫、預設/高斯/柔和羽化演算法、圓度與羅盤旋轉調節，並在右側離線試畫板即時預覽筆觸效果',
          tags: ['生成式向量筆尖', '貼圖筆尖庫', '三種邊緣羽化', '右側即時試畫板'],
          alt: '筆刷工作台介面，左側為筆尖外形與參數滑桿，右側為即時試畫板'
        },
        {
          id: 'pen',
          label: '手寫筆適配',
          title: '多品牌手寫筆與壓感曲線',
          body: '內建可編輯壓感映射曲線與五檔預設範本，針對主流 Android 平板手寫筆提供按鍵映射、側滑手勢與觸覺震動適配，同時完整相容標準 Android 觸控筆協議',
          tags: [
            'OPPO Pencil 2 Pro',
            'HUAWEI M-Pencil',
            'HONOR Magic-Pencil',
            '三星 S Pen',
            '小米靈感觸控筆',
            'vivo / iQOO Pencil',
            '通用 Android 協議'
          ],
          alt: '手寫筆設定頁，包含自訂壓感映射曲線與多品牌手寫筆適配列表'
        },
        {
          id: 'stats',
          label: '創作數據',
          title: '本地創作統計與活躍日曆',
          body: '自動彙整累計作畫時長、繪製筆畫、作品數量與匯出紀錄，並產生 52 週創作熱力日曆、常用畫幅比例及高頻筆刷偏好統計，所有資料僅儲存在本地',
          tags: ['累計時長與筆畫', '52 週活躍熱力日曆', '常用畫幅比例', '高頻筆刷排行'],
          alt: '創作數據與成就頁，展示累計作畫時長、總筆畫、52 週活躍熱力日曆與常用畫筆統計'
        }
      ]
    },
    toolkit: {
      title: '自由排布的懸浮快捷視窗',
      sub: '參考窗、取色器、圖層面板與常用筆刷條皆可獨立懸浮停靠，依繪畫習慣隨時呼出或收起',
      showcase: {
        alt: 'ReveriePaint 畫布上同時懸浮展開參考窗、HSV 與 OKLCH 取色視窗、圖層面板與快捷筆刷欄'
      },
      colors: [
        {
          title: '懸浮參考窗',
          desc: '支援載入外部高解析度參考圖，也支援即時鏡像投影目前主畫布；可自由拖曳位置、雙指縮放與獨立鎖定'
        },
        {
          title: '多模式懸浮取色',
          desc: '支援經典 HSV 色輪與感知亮度均勻的 OKLCH 切片/色輪/滑桿同屏呼出，並內建色彩調和與 3D 受光球'
        },
        {
          title: '浮動圖層面板',
          desc: '將圖層管理、圖層群組嵌套、剪貼蒙版、Alpha 鎖定與 25 種混合模式收斂在輕量浮窗內，用完即收'
        },
        {
          title: '快捷工具與筆刷條',
          desc: '支援自訂 28 個常用工具槽位與筆刷快捷條貼邊懸浮，單手即可快速切換筆刷、橡皮、吸管與套索'
        }
      ],
      specsTitle: '底層架構與核心細節',
      specsSub: '圍繞 Android 平板效能與離線創作可靠性建構',
      specs: [
        {
          title: '動態稀疏瓦片圖層',
          desc: '依需求分配瓦片記憶體，百層大尺寸畫布依然保持流暢響應；完整支援剪貼蒙版、Alpha 鎖定與 25 種混合模式'
        },
        {
          title: '35 種即時無損濾鏡',
          desc: '涵蓋色彩調整、高斯與動態模糊、邊緣增強、色版映射及空間變形，所有濾鏡皆支援即時畫布預覽'
        },
        {
          title: '逐幀動畫時間軸',
          desc: '內建逐幀手繪動畫軌道與洋蔥皮透視輔助，可直接完成動畫草稿繪製與預覽'
        },
        {
          title: '事件流延時回放',
          desc: '以極低記憶體開銷記錄筆跡、圖層與濾鏡演變，隨 .revp 工程完整歸檔，支援 0.5x–4x 倍速拖動回放'
        },
        {
          title: '觸控手勢與紙感反饋',
          desc: '支援雙指平移縮放旋轉、雙指輕點復原、三指重做、長按吸色，以及紙面摩擦音效與壓感震動反饋'
        },
        {
          title: '獨立離線工程',
          desc: '全部資料打包為獨立 .revp 檔案儲存在本地，支援後台多檔自動儲存與意外恢復，完全離線運行'
        }
      ]
    },
    origin: {
      title: '設計原則',
      sub: '專注數位繪畫本身，不以行動端為由削減核心能力',
      pillars: [
        {
          title: '保留桌面級參數',
          desc: '完整移植 Krita 物理顏料計算與多維度筆刷設定，讓畫師在 Android 平板上同樣擁有精準的筆觸與圖層控制'
        },
        {
          title: '完全離線，零廣告內購',
          desc: '無開屏廣告、無會員訂閱、不收集任何畫作或隱私資料，斷網環境下依然可正常新增、編輯與匯出工程'
        },
        {
          title: 'GPL-3.0 開放源碼',
          desc: '應用源碼與 .revp 工程歸檔格式全部開源，遵循 GPL-3.0 協議開放給所有創作者與開發者'
        }
      ]
    },
    get: {
      title: '下載 ReveriePaint',
      sub: '完全免費開源，支援 Android 6.0 及以上裝置（64 位元 / 32 位元）',
      specLine: 'Android 6.0+ (API 23) · arm64-v8a / armeabi-v7a · GPL-3.0 開源協議',
      primaryLinks: [
        { text: '極速下載 APK', href: '/download/', primary: true },
        { text: '使用手冊', href: '/docs/' },
        { text: 'GitHub Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { text: 'Mirror醬通道', href: 'https://mirrorchyan.com/zh/projects?rid=ReveriePaint&os=android' }
      ],
      communityTitle: '創作者交流群',
      communityBody: 'QQ 群 729283213 · 交流平板繪製體驗、分享筆刷設定與回饋建議',
      copyQQ: '複製群號 729283213',
      copiedQQ: '已複製 729283213',
      joinQQ: '加入 QQ 群',
      copyCommunity: '複製群號 729283213',
      copiedCommunity: '已複製 729283213',
      joinCommunity: '加入 QQ 群',
      sourceTitle: '開源與貢獻',
      sourceBody: '基於 Kotlin、Jetpack Compose 與 Krita C++ 核心開發，歡迎提交 Issue 或 PR',
      repoLink: 'GitHub 倉庫',
      issueLink: '提交 Issue'
    },
    download: {
      breadcrumbCurrent: '下載',
      headerLabel: '下載',
      title: '下載 ReveriePaint 最新版',
      sub: '專為 Android 平板與手機打造的原生專業數位繪畫工具，搭載 Krita C++ 核心圖像處理引擎，提供官方原源與 gh-proxy 國內極速直連下載',
      latestPill: '正式版',
      specs: {
        size: '安裝包大小',
        date: '發佈日期',
        minSystem: '最低系統',
        arch: '適配架構',
        license: '開源協議'
      },
      arch: {
        title: '選擇裝置晶片架構',
        hint: '64 位元主流推薦 · 32 位元舊機相容',
        arm64Name: '64 位元 (ARM64-v8a)',
        arm64Badge: '主流推薦',
        arm64Desc: '適用於絕大多數現代 64 位元安卓平板與手機',
        armv7Name: '32 位元 (ARMv7)',
        armv7Badge: '相容舊機',
        armv7Desc: '適用於老舊 32 位元裝置、特定系統或墨水屏平板',
        armv7Note: '下個里程碑版本起正式自動隨 Release 分發'
      },
      proxy: {
        title: '選擇下載通道與加速鏡像',
        hint: '預設官方源 · 支援一鍵切換 gh-proxy 加速鏡像',
        nodes: {
          direct: {
            name: 'GitHub 官方源',
            badge: '預設官方',
            desc: 'GitHub 官方原始發佈直鏈'
          },
          ghProxyCom: {
            name: 'gh-proxy.com',
            badge: '國內加速',
            desc: 'gh-proxy 骨幹鏡像加速，國內免翻牆滿速直連'
          },
          ghproxyNet: {
            name: 'ghproxy.net',
            badge: '備用鏡像',
            desc: '高頻寬鏡像備用加速節點'
          },
          ghProxyOrg: {
            name: 'gh-proxy.org',
            badge: '多線加速',
            desc: '多線路負載均衡加速節點'
          }
        }
      },
      actions: {
        downloadNow: '立即高速下載 APK',
        officialSource: 'GitHub 官方源',
        copyLink: '複製下載直鏈',
        copiedLink: '已複製直鏈',
        armv7UnavailableTitle: '目前版本暫未開放 32 位元線上瀏覽下載',
        armv7UnavailableSub: '底層建置與 CI 自動化已就緒，將於下個里程碑版本起正式隨 Release 發佈',
        switchArm64: '切換至 64 位元版本',
        urlLabel: '目前調用連結'
      },
      channels: {
        label: '備用渠道',
        title: '備用與多元分流渠道',
        sub: '若上述通道下載受限，可透過以下途徑高速取得應用包與最新建置',
        mirrorTitle: 'Mirror醬 國內鏡像',
        mirrorDesc: '專為大陸安卓用戶打造的開源軟體託管鏡像，國內雲伺服器高速節點直連',
        mirrorCta: '前往 Mirror醬',
        qqTitle: 'QQ 群檔案',
        qqDesc: '群號 729283213，群檔案保存歷史版本安裝包、筆刷預設包與內測建置',
        qqCopy: '複製群號 729283213',
        qqCopied: '已複製群號',
        qqJoin: '一鍵加群',
        discordTitle: 'Discord 社群',
        discordDesc: '加入官方 Discord 伺服器交流平板繪畫工作流、筆刷預設與回饋建議',
        discordCopy: '複製 Discord 邀請',
        discordCopied: '已複製邀請連結',
        discordJoin: '加入 Discord',
        githubTitle: 'GitHub Releases',
        githubDesc: '歷史里程碑版本、原始碼壓縮包與完整提交紀錄都在這裡',
        githubCta: '瀏覽 Releases'
      },
      changelog: {
        label: '更新日誌',
        titleSuffix: '版本特性詳情',
        sub: '本次建置的改動明細',
        defaultGroup: '更新內容'
      },
      faq: {
        label: '安裝說明',
        title: '安裝與使用常見問題',
        sub: '首次安裝與啟動前後常被問到的問題',
        items: [
          {
            q: '系統提示「未在應用商店收錄」或安全警告？',
            a: 'ReveriePaint 是由社群推動的純開源非營利專案，未向各家應用市場支付上架年費與認證費；在系統攔截頁面點擊「繼續安裝」，或在設定中退出「純淨模式」即可，程式碼全量開源於 GitHub，無廣告、無內購、無後台追蹤'
          },
          {
            q: '手寫筆壓感與防誤觸如何設定？',
            a: '首次啟動後進入「設定 - 手寫筆與壓感」校準壓感過渡曲線，作畫時打開快捷工具列的「停用畫布觸控」，主畫布只回應筆尖，手指留給雙指縮放與畫布旋轉'
          },
          {
            q: '如何更新到後續新版本？',
            a: '直接下載新版 APK 覆蓋安裝即可，畫作、圖層、筆刷收藏與工程檔案都會保留，也可以在應用內「關於」裡檢查最新發佈'
          }
        ]
      }
    },
    footer: {
      tagline: 'Android 原生數位繪畫',
      links: [
        { label: '最新下載', href: '/download/' },
        { label: '使用手冊', href: '/docs/' },
        { label: 'GitHub', href: 'https://github.com/LanRhyme/ReveriePaint' },
        { label: 'Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { label: 'Mirror醬下載', href: 'https://mirrorchyan.com/zh/projects?rid=ReveriePaint&os=android' },
        { label: 'QQ群 729283213', href: 'https://qm.qq.com/q/729283213' },
        { label: 'Issues 回饋', href: 'https://github.com/LanRhyme/ReveriePaint/issues' },
        { label: 'GPL‑3.0 協議', href: 'https://www.gnu.org/licenses/gpl-3.0.html' }
      ],
      copyright: '© {year} LanRhyme · 基於 GPL‑3.0 協議開源',
      disclaimer: 'Krita 為其各自所有者的商標，本專案與 KDE 無隸屬關係'
    },
    docsNav: {
      brandTag: '文件手冊',
      searchPlaceholder: '搜尋章節或關鍵字（Ctrl+K）',
      home: '官網首頁',
      toc: '目錄',
      collapse: '收起',
      copiedGroup: '群號已複製',
      qqGroup: 'QQ 群 729283213'
    },
    docsNotice: {
      title: '語言提示',
      text: '詳細手冊正文目前主要以簡體中文編寫，繁體在地化與術語對照正在整理中，建議可搭配瀏覽器內建翻譯工具閱讀',
      dismiss: '知道了'
    }
  },
  'en': {
    header: {
      tagline: 'Native Android Digital Painting',
      nav: {
        features: 'Features',
        toolkit: 'Quick Windows',
        origin: 'Principles',
        get: 'Download',
        docs: 'Docs'
      },
      download: 'Download',
      mobileDownload: 'Download APK from Releases',
      menu: 'Menu',
      langTitle: 'Language'
    },
    hero: {
      titleLine1: 'Desktop-class raster engine,',
      titleLine2: 'built for Android tablets',
      sub: 'Powered by the Krita C++ native raster engine with 240+ official brush presets, dynamic sparse-tile layers, multi-brand stylus pressure tuning, and event-stream time-lapse replay. Free and open source under GPL-3.0.',
      downloadApk: 'Download APK',
      docs: 'Documentation',
      source: 'GitHub',
      colophon: 'Android 7.0+ · Krita C++ Core · 240+ Brushes · 25 Blend Modes · 35 Live Filters · GPL-3.0',
      deviceAlt: 'ReveriePaint canvas showing layers panel, brush docks, and artwork in progress'
    },
    features: {
      title: 'Professional Creation Workflow',
      sub: 'Desktop-grade brush parameters and layer control, engineered specifically for Android touch and stylus input.',
      blocks: [
        {
          id: 'bench',
          label: 'Brush Studio',
          title: 'Krita-Powered Brush Studio',
          body: 'Built directly on Krita\'s brush rendering core with procedural vector tips, brush tip libraries, Default/Gaussian/Soft feathering, aspect ratio and compass rotation, plus an offline scratchpad for instant stroke testing.',
          tags: ['Procedural Vector Tip', 'Brush Tip Library', 'Three Feather Profiles', 'Live Scratchpad'],
          alt: 'Brush Studio interface with tip controls on the left and live scratchpad on the right'
        },
        {
          id: 'pen',
          label: 'Stylus Tuning',
          title: 'Multi-Brand Stylus & Pressure Curves',
          body: 'Includes an editable pressure mapping curve with five quick presets, tailored button mappings, slide gestures, and haptic feedback for major Android tablet styluses alongside standard Android stylus protocols.',
          tags: [
            'OPPO Pencil 2 Pro',
            'HUAWEI M-Pencil',
            'HONOR Magic-Pencil',
            'Samsung S Pen',
            'Xiaomi Stylus',
            'vivo / iQOO Pencil',
            'Android Stylus Protocol'
          ],
          alt: 'Stylus settings showing custom pressure curve mapping and supported stylus hardware'
        },
        {
          id: 'stats',
          label: 'Creation Stats',
          title: 'Local Creation Metrics & Heatmap',
          body: 'Automatically aggregates total drawing time, stroke counts, artworks, and exports, visualized through a 52-week activity heatmap, preferred canvas ratios, and most-used brushes—stored strictly on-device.',
          tags: ['Hours & Strokes', '52-Week Heatmap', 'Canvas Ratios', 'Top Brushes'],
          alt: 'Creation Stats & Insights page showing drawing hours, stroke count, 52-week heatmap, and brush usage'
        }
      ]
    },
    toolkit: {
      title: 'Floating Quick Windows',
      sub: 'Reference viewer, color pickers, layer stack, and brush strips float independently and tuck away whenever you need full canvas space.',
      showcase: {
        alt: 'ReveriePaint canvas displaying floating reference window, HSV and OKLCH pickers, layer stack, and brush dock'
      },
      colors: [
        {
          title: 'Floating Reference Window',
          desc: 'Load high-res external reference images or mirror the live canvas in real time, with free drag, pinch zoom, and position lock.'
        },
        {
          title: 'Multi-Mode Color Pickers',
          desc: 'Open classic HSV and perceptually uniform OKLCH pickers together, with built-in color harmony and 3D lighting sphere modes.'
        },
        {
          title: 'Floating Layer Panel',
          desc: 'Nested layer groups, clipping masks, alpha lock, and 25 blend modes stay organized in a compact movable window.'
        },
        {
          title: 'Dockable Tool & Brush Strips',
          desc: 'Arrange up to 28 quick tool slots and favorite brush strips along the canvas edges for fast one-tap switching.'
        }
      ],
      specsTitle: 'Architecture & Core Capabilities',
      specsSub: 'Engineered for native Android performance and reliable offline workflows.',
      specs: [
        {
          title: 'Sparse-Tile Layer Engine',
          desc: 'Allocates tile memory dynamically so 100+ layer canvases stay responsive, with nested groups, clipping masks, alpha lock, and 25 blend modes.'
        },
        {
          title: '35 Real-Time Filters',
          desc: 'Live canvas preview across color adjustments, Gaussian and motion blurs, edge enhancement, channel mapping, and spatial distortion.'
        },
        {
          title: 'Frame Animation Timeline',
          desc: 'Built-in frame-by-frame drawing timeline with onion skinning for drafting and previewing motion directly inside the app.'
        },
        {
          title: 'Event-Stream Time-Lapse',
          desc: 'Records every stroke, layer change, and filter inside .revp files with minimal overhead, scrubbing smoothly from 0.5x to 4x.'
        },
        {
          title: 'Gestures & Paper Haptics',
          desc: 'Two-finger pan/zoom/rotate, two-finger tap undo, three-finger redo, long-press eyedropper, paper friction acoustics, and stylus haptics.'
        },
        {
          title: 'Standalone Offline .revp',
          desc: 'All project data is packaged locally into self-contained .revp files with multi-tier background auto-save and crash recovery.'
        }
      ]
    },
    origin: {
      title: 'Design Principles',
      sub: 'Focused on digital painting itself, without cutting core desktop capabilities on mobile.',
      pillars: [
        {
          title: 'Full Parameter Control',
          desc: 'Retains Krita\'s physical pigment engine and detailed brush settings so tablet artists get the same precision as desktop workflows.'
        },
        {
          title: 'Offline & Ad-Free',
          desc: 'Zero splash ads, zero subscriptions, and zero telemetry. Create, edit, and export projects cleanly without an internet connection.'
        },
        {
          title: 'GPL-3.0 Open Source',
          desc: 'Full application source code and the .revp project specification are openly available under the GPL-3.0 license.'
        }
      ]
    },
    get: {
      title: 'Download ReveriePaint',
      sub: 'Free and open source for Android 6.0+ devices (64-bit & 32-bit).',
      specLine: 'Android 6.0+ (API 23) · arm64-v8a / armeabi-v7a · GPL-3.0 License',
      primaryLinks: [
        { text: 'Fast Download APK', href: '/download/', primary: true },
        { text: 'Documentation', href: '/docs/en/' },
        { text: 'GitHub Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { text: 'Discord Community', href: 'https://discord.gg/METJeXY92t' }
      ],
      communityTitle: 'Creator Community',
      communityBody: 'Join our Discord server to share tablet workflows, brush presets, and feedback',
      copyQQ: 'Copy Discord Invite',
      copiedQQ: 'Invite Link Copied',
      joinQQ: 'Join Discord',
      copyCommunity: 'Copy Discord Invite',
      copiedCommunity: 'Invite Link Copied',
      joinCommunity: 'Join Discord',
      sourceTitle: 'Source & Contributing',
      sourceBody: 'Built with Kotlin, Jetpack Compose, and Krita C++. Issues and pull requests are welcome',
      repoLink: 'GitHub Repository',
      issueLink: 'Submit Issue'
    },
    download: {
      breadcrumbCurrent: 'Download',
      headerLabel: 'Download',
      title: 'Download ReveriePaint',
      sub: 'Native professional digital painting app for Android tablets and phones. Powered by the Krita C++ raster core with official GitHub Releases APK downloads.',
      latestPill: 'Latest',
      specs: {
        size: 'Package Size',
        date: 'Release Date',
        minSystem: 'Min System',
        arch: 'Architecture',
        license: 'License'
      },
      arch: {
        title: 'Select Chip Architecture',
        hint: 'ARM64-v8a for modern devices · ARMv7 for legacy 32-bit',
        arm64Name: '64-bit (ARM64-v8a)',
        arm64Badge: 'Recommended',
        arm64Desc: 'For modern 64-bit Android tablets & phones',
        armv7Name: '32-bit (ARMv7)',
        armv7Badge: 'Legacy',
        armv7Desc: 'For 32-bit legacy devices or specific systems',
        armv7Note: 'Available starting next milestone release'
      },
      actions: {
        downloadNow: 'Download APK Now',
        officialSource: 'Official GitHub Release',
        copyLink: 'Copy Direct Link',
        copiedLink: 'Copied',
        armv7UnavailableTitle: '32-bit Build Available in Next Release',
        armv7UnavailableSub: 'Support will be officially integrated from next milestone release',
        switchArm64: 'Switch to 64-bit Build',
        urlLabel: 'Download Link'
      },
      channels: {
        label: 'Channels',
        title: 'Community & Source Channels',
        sub: 'Join our Discord community or browse historical milestone builds on GitHub Releases.',
        discordTitle: 'Discord Community',
        discordDesc: 'Join the official Discord server to discuss tablet workflows, share brush presets, and send feedback.',
        discordCopy: 'Copy Discord Invite',
        discordCopied: 'Invite Copied',
        discordJoin: 'Join Discord',
        githubTitle: 'GitHub Releases',
        githubDesc: 'All historical milestone APKs, source archives, and full commit logs are published here.',
        githubCta: 'Browse Releases'
      },
      changelog: {
        label: 'Release Notes',
        titleSuffix: 'Changelog',
        sub: 'What changed in this build.',
        defaultGroup: 'Updates'
      },
      faq: {
        label: 'Install',
        title: 'Installation FAQ',
        sub: 'Common questions before first launch.',
        items: [
          {
            q: 'Why does Android show an unknown-app or Play Protect warning?',
            a: 'ReveriePaint is a pure community-driven open-source project not distributed through commercial app stores. Tap "Install anyway" or allow installs from this source. Full source code is public on GitHub with zero ads, IAPs, or tracking.'
          },
          {
            q: 'How do I configure stylus pressure and palm rejection?',
            a: 'After launching, open "Settings - Stylus & Pressure" to calibrate your pressure curve. Toggle "Disable Canvas Touch" in the quick toolbar while painting so the canvas responds only to your stylus while fingers pan, zoom, and rotate.'
          },
          {
            q: 'How do I update to a newer version?',
            a: 'Simply download and install the new APK directly over your existing installation. Your artworks, layers, favorite brushes, and .revp projects remain untouched.'
          }
        ]
      }
    },
    footer: {
      tagline: 'Native Android Digital Painting',
      links: [
        { label: 'Download APK', href: '/download/' },
        { label: 'Documentation', href: '/docs/en/' },
        { label: 'GitHub', href: 'https://github.com/LanRhyme/ReveriePaint' },
        { label: 'Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { label: 'Discord', href: 'https://discord.gg/METJeXY92t' },
        { label: 'Issues & Feedback', href: 'https://github.com/LanRhyme/ReveriePaint/issues' },
        { label: 'GPL‑3.0 License', href: 'https://www.gnu.org/licenses/gpl-3.0.html' }
      ],
      copyright: '© {year} LanRhyme · Open sourced under GPL‑3.0',
      disclaimer: 'Krita is a trademark of its respective owners; this project is not affiliated with KDE'
    },
    docsNav: {
      brandTag: 'Documentation',
      searchPlaceholder: 'Search sections or keywords (Ctrl+K)',
      home: 'Home',
      toc: 'Contents',
      collapse: 'Collapse',
      copiedGroup: 'Invite Copied',
      qqGroup: 'Discord'
    },
    docsNotice: {
      title: 'Language Notice',
      text: 'The full user manual is currently authored in Simplified Chinese. Complete multi-language translations are actively in progress. In the meantime, we recommend using your browser\'s built-in translation tool',
      dismiss: 'Dismiss'
    }
  },
  'ja': {
    header: {
      tagline: 'Android ネイティブ デジタルペイント',
      nav: {
        features: 'コア機能',
        toolkit: 'クイックウィンドウ',
        origin: '設計原則',
        get: '入手',
        docs: 'ドキュメント'
      },
      download: 'ダウンロード',
      mobileDownload: 'Releases から APK をダウンロード',
      menu: 'メニュー',
      langTitle: '表示言語'
    },
    hero: {
      titleLine1: 'デスクトップ級の画像処理エンジンを、',
      titleLine2: 'Android タブレットへ',
      sub: 'Krita C++ ネイティブ画像処理コアを採用し、240以上の公式ブラシプリセット、動的スパースタイルレイヤー、各社スタイラス対応の筆圧調整、イベント記録タイムラプスを備えています。GPL-3.0 で完全無料・広告なし。',
      downloadApk: 'APK をダウンロード',
      docs: 'ドキュメント',
      source: 'GitHub',
      colophon: 'Android 7.0+ · Krita C++ コア · 240+ ブラシ · 25 描画モード · 35 フィルター · GPL-3.0',
      deviceAlt: 'ReveriePaint のメインキャンバス。レイヤーパネル・ブラシバーと制作画面'
    },
    features: {
      title: 'プロ仕様の制作ワークフロー',
      sub: 'デスクトップ級のパラメータ調整とブラシ制御を、Android タブレットのタッチとペン操作向けに最適化しました。',
      blocks: [
        {
          id: 'bench',
          label: 'ブラシ工房',
          title: 'Krita コア採用のブラシ工房',
          body: 'Krita のブラシ描画エンジンを直接統合。生成式ベクター先端、テクスチャライブラリ、3種類のエッジぼかし、真円率コンパスを調整し、右側の試し書きボードで即座に描き味を確認できます。',
          tags: ['生成式ベクター先端', '先端テクスチャ集', '3種のエッジぼかし', 'リアルタイム試し書き'],
          alt: 'ブラシ工房画面。左側に先端形状とパラメータ設定、右側に試し書きボードを表示'
        },
        {
          id: 'pen',
          label: 'スタイラス対応',
          title: '各社スタイラスと筆圧カーブ調整',
          body: '編集可能な筆圧カーブと5つのプリセットを内蔵。主要Androidタブレットのスタイラス固有のボタン割り当てや微振動に加え、汎用Androidプロトコルにも完全対応します。',
          tags: [
            'OPPO Pencil 2 Pro',
            'HUAWEI M-Pencil',
            'HONOR Magic-Pencil',
            'Samsung S Pen',
            'Xiaomi スタイラス',
            'vivo / iQOO Pencil',
            '汎用 Android プロトコル'
          ],
          alt: 'スタイラス設定画面。カスタム筆圧カーブと対応スタイラス一覧を表示'
        },
        {
          id: 'stats',
          label: '制作データ',
          title: 'ローカル制作統計とヒートマップ',
          body: '累計制作時間、総ストローク数、作品数、書き出し履歴を自動集計し、52週間の制作ヒートマップや定番キャンバス比率、愛用ブラシの統計を端末内に保存します。',
          tags: ['累計時間・総画数', '52週間ヒートマップ', 'よく使うキャンバス比率', '愛用ブラシ統計'],
          alt: '制作データ画面。累計制作時間、総ストローク数、52週間ヒートマップとブラシ傾向を表示'
        }
      ]
    },
    toolkit: {
      title: '自由配置のフローティングウィンドウ',
      sub: '参照ウィンドウ、カラーピッカー、レイヤー、ブラシバーをキャンバス上に独立配置し、必要なときだけ素早く呼び出せます。',
      showcase: {
        alt: '参照ウィンドウ、HSV・OKLCH ピッカー、レイヤーパネル、ブラシバーを同時に展開した実機画面'
      },
      colors: [
        {
          title: 'フローティング参照',
          desc: '外部の高解像度画像とメインキャンバスのリアルタイム反転ミラーに対応。自由移動、ピンチ拡大縮小、位置ロックが可能です。'
        },
        {
          title: 'マルチモード配色ウィンドウ',
          desc: '定番の HSV サークルと知覚均等な OKLCH スライス／サークル／スライダーを同時表示でき、ハーモニー配色や 3D 陰影球にも対応します。'
        },
        {
          title: '独立レイヤーパネル',
          desc: 'レイヤー管理、グループ階層化、クリッピング、不透明度ロック、25種の描画モードをコンパクトな浮動パネルにまとめました。'
        },
        {
          title: 'カスタムツール＆ブラシバー',
          desc: '28枠のツールスロットとブラシバーをキャンバス周縁に配置でき、ペン・消しゴム・スポイトを素早く切り替えられます。'
        }
      ],
      specsTitle: 'アーキテクチャと基盤仕様',
      specsSub: 'Android ネイティブの軽快な動作とオフライン制作の信頼性を重視した設計です。',
      specs: [
        {
          title: '動的スパースタイルレイヤー',
          desc: '必要なタイルのみメモリを確保し、100枚を超えるレイヤーでも軽快に動作。グループ階層・クリッピング・25種の描画モードに対応。'
        },
        {
          title: '35 種類のリアルタイムフィルター',
          desc: '色調補正、ガウス・モーションぼかし、輪郭強調、チャンネル操作、空間変形をリアルタイムでキャンバス上にプレビュー。'
        },
        {
          title: 'コマ打ちアニメーション',
          desc: '手描きコマ打ちタイムラインとオニオンスキン表示を内蔵し、アプリ内でそのままラフアニメを確認できます。'
        },
        {
          title: 'イベント記録タイムラプス',
          desc: '描画に負荷をかけずストロークとレイヤー履歴を .revp に保存し、0.5x〜4x の可変速スクラブ再生に対応。'
        },
        {
          title: 'タッチ操作と紙の触覚',
          desc: '2本指での移動・拡大・回転、2本指タップで戻す、3本指でやり直し、長押しスポイト、紙の摩擦音と微振動フィードバックに対応。'
        },
        {
          title: '完全オフライン .revp 形式',
          desc: 'すべてのデータを独立した .revp ファイルでローカル保存。多段階の自動保存とクラッシュ復旧を備え、オフラインで完結します。'
        }
      ]
    },
    origin: {
      title: '設計原則',
      sub: 'モバイルであってもコア機能を削らず、純粋な制作環境を提供します。',
      pillars: [
        {
          title: 'デスクトップ級の制御性',
          desc: 'Krita の物理混色と詳細なブラシ設定をそのまま継承し、タブレットでも緻密な描画コントロールを実現します。'
        },
        {
          title: '完全オフライン・広告なし',
          desc: '広告表示、課金要素、データ収集は一切ありません。ネット接続なしでも制作・編集・書き出しが完結します。'
        },
        {
          title: 'GPL-3.0 オープンソース',
          desc: 'アプリのソースコードと .revp プロジェクト形式は GPL-3.0 ライセンスのもと全面公開されています。'
        }
      ]
    },
    get: {
      title: 'ReveriePaint をダウンロード',
      sub: '完全無料・オープンソース。Android 6.0 以上（64-bit / 32-bit）に対応しています。',
      specLine: 'Android 6.0+ (API 23) · arm64-v8a / armeabi-v7a · GPL-3.0 ライセンス',
      primaryLinks: [
        { text: 'APK をダウンロード', href: '/download/', primary: true },
        { text: 'ドキュメント', href: '/docs/' },
        { text: 'GitHub Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { text: 'Discord コミュニティ', href: 'https://discord.gg/METJeXY92t' }
      ],
      communityTitle: 'クリエイターコミュニティ',
      communityBody: 'Discord サーバーに参加して、描き味の相談やブラシ設定の共有、フィードバックを交換しましょう',
      copyQQ: '招待リンクをコピー',
      copiedQQ: 'コピーしました',
      joinQQ: 'Discord に参加',
      copyCommunity: '招待リンクをコピー',
      copiedCommunity: 'コピーしました',
      joinCommunity: 'Discord に参加',
      sourceTitle: 'ソースコードと貢献',
      sourceBody: 'Kotlin・Jetpack Compose・Krita C++ コアで構築。Issue や PR を歓迎します',
      repoLink: 'GitHub リポジトリ',
      issueLink: 'Issue を投稿'
    },
    download: {
      breadcrumbCurrent: 'ダウンロード',
      headerLabel: 'ダウンロード',
      title: 'ReveriePaint をダウンロード',
      sub: 'Android タブレットとスマートフォン向けに設計されたネイティブデジタルペイントアプリ。Krita C++ 画像処理コアを搭載し、GitHub Releases 公式ビルドを直接配布しています。',
      latestPill: '正式版',
      specs: {
        size: 'ファイルサイズ',
        date: '公開日',
        minSystem: '対応 OS',
        arch: '対応アーキテクチャ',
        license: 'ライセンス'
      },
      arch: {
        title: 'チップアーキテクチャを選択',
        hint: '現行 64-bit 端末には ARM64-v8a · 32-bit 旧機種には ARMv7',
        arm64Name: '64-bit (ARM64-v8a)',
        arm64Badge: '推奨',
        arm64Desc: 'ほとんどの現行 64-bit Android タブレット・スマートフォン向け',
        armv7Name: '32-bit (ARMv7)',
        armv7Badge: '旧機種向け',
        armv7Desc: '32-bit の旧端末や特定システム向け',
        armv7Note: '次期マイルストーン版より正式配布予定'
      },
      actions: {
        downloadNow: 'APK を今すぐダウンロード',
        officialSource: 'GitHub 公式リリース',
        copyLink: '直リンクをコピー',
        copiedLink: 'コピーしました',
        armv7UnavailableTitle: '現在のリリースでは 32-bit 版は未公開です',
        armv7UnavailableSub: 'ビルドと CI 自動化は準備済みで、次期マイルストーンより正式公開されます',
        switchArm64: '64-bit 版に切り替え',
        urlLabel: 'ダウンロード URL'
      },
      channels: {
        label: 'チャネル',
        title: 'コミュニティと配布元',
        sub: '公式 Discord コミュニティへの参加や、GitHub Releases での過去バージョン閲覧が可能です。',
        discordTitle: 'Discord コミュニティ',
        discordDesc: '公式 Discord サーバーでタブレットの描き味相談、ブラシ設定の共有、フィードバックを行えます。',
        discordCopy: '招待リンクをコピー',
        discordCopied: 'コピーしました',
        discordJoin: 'Discord に参加',
        githubTitle: 'GitHub Releases',
        githubDesc: '過去のマイルストーン APK、ソースアーカイブ、変更履歴をすべて公開しています。',
        githubCta: 'Releases を見る'
      },
      changelog: {
        label: 'リリースノート',
        titleSuffix: '変更点',
        sub: 'このビルドでの主な更新内容',
        defaultGroup: '更新内容'
      },
      faq: {
        label: 'インストール',
        title: 'インストールと利用に関する FAQ',
        sub: '初回起動前後によくある質問',
        items: [
          {
            q: '「提供元不明のアプリ」やセキュリティ警告が表示される場合は？',
            a: 'ReveriePaint はコミュニティ主導の完全オープンソースプロジェクトであり、商用アプリストア経由では配布していません。案内画面で「許可してインストール」を選択してください。ソースコードは GitHub で全公開されており、広告や課金、追跡はありません。'
          },
          {
            q: 'スタイラスの筆圧と誤タッチ防止はどう設定しますか？',
            a: '初回起動後、「設定 - スタイラスと筆圧」から筆圧カーブを調整できます。作画中はツールバーの「キャンバスタッチ無効」をオンにすると、ペン先のみで描画し指は拡大縮小・回転に使えます。'
          },
          {
            q: '新しいバージョンへのアップデート方法は？',
            a: '新しい APK をダウンロードしてそのまま上書きインストールしてください。作品、レイヤー、お気に入りブラシ、.revp データはすべて保持されます。'
          }
        ]
      }
    },
    footer: {
      tagline: 'Android ネイティブ デジタルペイント',
      links: [
        { label: 'ダウンロード', href: '/download/' },
        { label: 'ドキュメント', href: '/docs/' },
        { label: 'GitHub', href: 'https://github.com/LanRhyme/ReveriePaint' },
        { label: 'Releases', href: 'https://github.com/LanRhyme/ReveriePaint/releases' },
        { label: 'Discord', href: 'https://discord.gg/METJeXY92t' },
        { label: 'フィードバック', href: 'https://github.com/LanRhyme/ReveriePaint/issues' },
        { label: 'GPL‑3.0 ライセンス', href: 'https://www.gnu.org/licenses/gpl-3.0.html' }
      ],
      copyright: '© {year} LanRhyme · GPL‑3.0 ライセンスに基づき公開',
      disclaimer: 'Krita は各権利者の商標であり、本プロジェクトは KDE と提携関係にあるものではありません'
    },
    docsNav: {
      brandTag: 'ドキュメント',
      searchPlaceholder: 'セクションやキーワードを検索 (Ctrl+K)',
      home: 'ホーム',
      toc: '目次',
      collapse: '閉じる',
      copiedGroup: 'コピーしました',
      qqGroup: 'Discord'
    },
    docsNotice: {
      title: '言語についてのご案内',
      text: '詳細ドキュメントの本文は現在、簡体字中国語で記載されています。完全な多言語翻訳は順次準備を進めております。必要に応じてブラウザの自動翻訳機能をご利用ください',
      dismiss: '閉じる'
    }
  }
}

export function setLang(lang) {
  const normalized = normalizeLang(lang)
  if (!SUPPORTED_LANGS.some(l => l.id === normalized)) return
  currentLang.value = normalized
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, normalized)
    document.documentElement.lang = normalized
  }
}

export function toggleLang() {
  const nextMap = {
    'zh-CN': 'zh-TW',
    'zh-TW': 'en',
    'en': 'ja',
    'ja': 'zh-CN'
  }
  setLang(nextMap[currentLang.value] || 'zh-CN')
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = currentLang.value
}

export function useI18n() {
  const t = (path) => {
    const keys = path.split('.')
    let current = messages[currentLang.value] || messages['zh-CN']
    for (const key of keys) {
      if (current && current[key] !== undefined) {
        current = current[key]
      } else {
        let fallback = messages['zh-CN']
        for (const fbKey of keys) {
          if (fallback && fallback[fbKey] !== undefined) {
            fallback = fallback[fbKey]
          } else {
            return path
          }
        }
        return fallback
      }
    }
    return current
  }

  const locale = computed(() => currentLang.value)
  const isEn = computed(() => currentLang.value === 'en')
  const isZh = computed(() => currentLang.value === 'zh-CN' || currentLang.value === 'zh-TW')
  const currentLangInfo = computed(() => SUPPORTED_LANGS.find(l => l.id === currentLang.value) || SUPPORTED_LANGS[0])

  return {
    t,
    currentLang,
    locale,
    isEn,
    isZh,
    currentLangInfo,
    supportedLangs: SUPPORTED_LANGS,
    setLang,
    toggleLang,
    messages: computed(() => messages[currentLang.value] || messages['zh-CN'])
  }
}
