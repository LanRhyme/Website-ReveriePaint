import { defineConfig } from 'vitepress'

const zhSidebar = [
  {
    text: '开始',
    collapsed: false,
    items: [
      { text: '概览与文档地图', link: '/' },
      { text: '安装与第一次作画', link: '/guide/install' },
      { text: '界面导览', link: '/guide/interface' },
      { text: '手势与快捷键', link: '/guide/gestures' }
    ]
  },
  {
    text: '绘画',
    collapsed: false,
    items: [
      { text: '画笔与压感', link: '/guide/brush' },
      { text: '手写笔与压感声学', link: '/guide/stylus' },
      { text: '笔刷工坊、引擎与导入', link: '/guide/brush-studio' },
      { text: '色彩、取色与区域填充', link: '/guide/color' },
      { text: '形状、透视、文本与分格', link: '/guide/shapes-guides' },
      { text: '选区、变换与液化', link: '/guide/selection-transform' },
      { text: '滤镜与线稿提取', link: '/guide/filters' }
    ]
  },
  {
    text: '图层',
    collapsed: false,
    items: [
      { text: '图层体系与混合模式', link: '/guide/layers' },
      { text: '剪贴蒙版与继承透明度', link: '/guide/clipping' },
      { text: 'Alpha 锁定与图层孤立', link: '/guide/alpha-lock' },
      { text: '3D 参考图层', link: '/guide/layer-3d' }
    ]
  },
  {
    text: '动画',
    collapsed: false,
    items: [
      { text: '逐帧动画与洋葱皮', link: '/guide/animation' },
      { text: '导出与延时摄影', link: '/guide/export' }
    ]
  },
  {
    text: '工程与协同',
    collapsed: false,
    items: [
      { text: '多人茶绘（Beta）', link: '/guide/collab' },
      { text: '工程、备份与 WebDAV', link: '/guide/project' },
      { text: '设置与性能', link: '/guide/settings' }
    ]
  },
  {
    text: '插件与扩展',
    collapsed: false,
    items: [
      { text: '插件系统概览', link: '/guide/plugins' },
      { text: 'AI 开发提示词', link: '/guide/plugin-ai-prompts' },
      { text: '包规范与 Manifest', link: '/guide/plugin-manifest' },
      { text: 'Host API 与权限手册', link: '/guide/plugin-api' },
      { text: 'QuickJS 脚本与交互 UI', link: '/guide/plugin-script-ui' },
      { text: 'Shader、WASM 与资源包', link: '/guide/plugin-shader-wasm' },
      { text: '插件市场与分发', link: '/guide/plugin-market' },
      { text: '许可例外与合规政策', link: '/guide/plugin-policy' }
    ]
  },
  {
    text: '参考',
    collapsed: false,
    items: [
      { text: '常见问题', link: '/guide/faq' },
      { text: '问题反馈与创作者群', link: '/guide/community' },
      { text: '参与文档贡献', link: '/guide/contributing' }
    ]
  }
]

const enSidebar = [
  {
    text: 'Getting Started',
    collapsed: false,
    items: [
      { text: 'Overview & Docs Map', link: '/en/' },
      { text: 'Installation & First Painting', link: '/en/guide/install' },
      { text: 'Interface Tour', link: '/en/guide/interface' },
      { text: 'Gestures & Shortcuts', link: '/en/guide/gestures' }
    ]
  },
  {
    text: 'Painting',
    collapsed: false,
    items: [
      { text: 'Brush & Pressure', link: '/en/guide/brush' },
      { text: 'Stylus & Pressure Acoustics', link: '/en/guide/stylus' },
      { text: 'Brush Studio, Engines & Import', link: '/en/guide/brush-studio' },
      { text: 'Color, Picking & Region Fill', link: '/en/guide/color' },
      { text: 'Shapes, Perspective, Text & Panels', link: '/en/guide/shapes-guides' },
      { text: 'Selection, Transform & Liquify', link: '/en/guide/selection-transform' },
      { text: 'Filters & Line-Art Extraction', link: '/en/guide/filters' }
    ]
  },
  {
    text: 'Layers',
    collapsed: false,
    items: [
      { text: 'Layer System & Blend Modes', link: '/en/guide/layers' },
      { text: 'Clipping Masks & Inherit Alpha', link: '/en/guide/clipping' },
      { text: 'Alpha Lock & Layer Isolation', link: '/en/guide/alpha-lock' },
      { text: '3D Reference Layers', link: '/en/guide/layer-3d' }
    ]
  },
  {
    text: 'Animation',
    collapsed: false,
    items: [
      { text: 'Frame Animation & Onion Skin', link: '/en/guide/animation' },
      { text: 'Export & Timelapse', link: '/en/guide/export' }
    ]
  },
  {
    text: 'Project & Collab',
    collapsed: false,
    items: [
      { text: 'Multiplayer Collab (Beta)', link: '/en/guide/collab' },
      { text: 'Projects, Backup & WebDAV', link: '/en/guide/project' },
      { text: 'Settings & Performance', link: '/en/guide/settings' }
    ]
  },
  {
    text: 'Plugins & Extensions',
    collapsed: false,
    items: [
      { text: 'Plugin System Overview', link: '/en/guide/plugins' },
      { text: 'AI Development Prompts', link: '/en/guide/plugin-ai-prompts' },
      { text: 'Package Spec & Manifest', link: '/en/guide/plugin-manifest' },
      { text: 'Host API & Permissions', link: '/en/guide/plugin-api' },
      { text: 'QuickJS Scripts & Interactive UI', link: '/en/guide/plugin-script-ui' },
      { text: 'Shaders, WASM & Resource Packs', link: '/en/guide/plugin-shader-wasm' },
      { text: 'Plugin Marketplace & Distribution', link: '/en/guide/plugin-market' },
      { text: 'License Exception & Policy', link: '/en/guide/plugin-policy' }
    ]
  },
  {
    text: 'Reference',
    collapsed: false,
    items: [
      { text: 'FAQ', link: '/en/guide/faq' },
      { text: 'Feedback & Community', link: '/en/guide/community' },
      { text: 'Contributing to the Docs', link: '/en/guide/contributing' }
    ]
  }
]

const zhDocI18n = {
  contribute: {
    tag: '开源协同',
    desc: '发现表述偏差或希望补充技巧？欢迎直接发起 PR 共同完善',
    editOnGithub: '在 GitHub 上编辑此页',
    webIde: 'Web IDE 在线编写',
    feedback: '反馈问题',
    issueTitlePrefix: '[文档反馈] ',
    issueTitleFallback: '文档内容建议',
    issuePageLabel: '**相关页面**：',
    issueBodyLabel: '**建议内容或错误描述**：'
  },
  asideTitle: '协助完善文档',
  asideEdit: '在 GitHub 编辑此页',
  asideWebIde: 'Web IDE 在线编写'
}

const enDocI18n = {
  contribute: {
    tag: 'Open source',
    desc: 'Spotted an inaccurate detail or have a tip to add? Open a PR and help us improve the page.',
    editOnGithub: 'Edit this page on GitHub',
    webIde: 'Open in Web IDE',
    feedback: 'Report an issue',
    issueTitlePrefix: '[Docs] ',
    issueTitleFallback: 'Documentation feedback',
    issuePageLabel: '**Related page**: ',
    issueBodyLabel: '**Suggestion or problem**: '
  },
  asideTitle: 'Help improve the docs',
  asideEdit: 'Edit on GitHub',
  asideWebIde: 'Open in Web IDE'
}

const SITE_URL = 'https://reveriepaint.lanrhyme.top'

// Each page gets a self-referencing canonical plus hreflang alternates for the
// two locales, so search engines pair the Chinese and English versions.
function localeUrl(relativePath, lang) {
  const baseRel = relativePath.replace(/^en\//, '')
  const slug = baseRel
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '')
  return `${SITE_URL}/docs/${lang === 'en' ? 'en/' : ''}${slug}`
}

export default defineConfig({
  base: '/docs/',
  outDir: '../dist/docs',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/docs/favicon.svg' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/docs/favicon.png' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', {
      rel: 'stylesheet',
      href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Noto+Serif+SC:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap'
    }],
    ['meta', { name: 'theme-color', content: '#8fa382' }]
  ],
  transformPageData(pageData) {
    const rel = pageData.relativePath
    if (!rel || rel === '404.md') return
    const isEn = rel.startsWith('en/')
    const zhHref = localeUrl(rel, 'zh')
    const enHref = localeUrl(rel, 'en')
    const head = (pageData.frontmatter.head ||= [])
    if (head.some(([tag, attrs]) => tag === 'link' && attrs.rel === 'canonical')) return
    head.push(['link', { rel: 'alternate', hreflang: 'zh-CN', href: zhHref }])
    head.push(['link', { rel: 'alternate', hreflang: 'en', href: enHref }])
    head.push(['link', { rel: 'alternate', hreflang: 'x-default', href: zhHref }])
    head.push(['link', { rel: 'canonical', href: isEn ? enHref : zhHref }])
  },
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'ReveriePaint 文档',
      description: '基于 Krita 核心渲染架构的 Android 原生数字绘画系统官方文档',
      themeConfig: {
        nav: [
          { text: '官网首页', link: 'https://reveriepaint.lanrhyme.top' },
          { text: '极速下载', link: 'https://reveriepaint.lanrhyme.top/download/' },
          { text: '使用文档', link: '/' },
          { text: 'Mirror酱', link: 'https://mirrorchyan.com/zh/projects?rid=ReveriePaint&os=android' },
          { text: 'GitHub', link: 'https://github.com/LanRhyme/ReveriePaint' }
        ],
        sidebar: {
          '/': zhSidebar
        },
        editLink: {
          pattern: 'https://github.com/LanRhyme/Website-ReveriePaint/edit/main/docs/:path',
          text: '在 GitHub 上编辑此页'
        },
        docFooter: {
          prev: '上一篇',
          next: '下一篇'
        },
        lastUpdated: {
          text: '最后更新于'
        },
        outline: {
          level: [2, 3],
          label: '本页大纲'
        },
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '目录',
        darkModeSwitchLabel: '主题模式',
        langMenuLabel: '切换语言',
        search: {
          provider: 'local',
          options: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档'
              },
              modal: {
                noResultsText: '未找到相关结果',
                resetButtonTitle: '清除搜索条件',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                  closeText: '关闭'
                }
              }
            }
          }
        },
        docI18n: zhDocI18n
      }
    },
    en: {
      label: 'English',
      lang: 'en',
      title: 'ReveriePaint Docs',
      description: 'Official documentation for ReveriePaint, a native Android digital painting app built on the Krita rendering core.',
      themeConfig: {
        nav: [
          { text: 'Home', link: 'https://reveriepaint.lanrhyme.top' },
          { text: 'Download', link: 'https://reveriepaint.lanrhyme.top/download/' },
          { text: 'Docs', link: '/en/' },
          { text: 'MirrorChyan', link: 'https://mirrorchyan.com/en/projects?rid=ReveriePaint&os=android' },
          { text: 'GitHub', link: 'https://github.com/LanRhyme/ReveriePaint' }
        ],
        sidebar: {
          '/en/': enSidebar
        },
        editLink: {
          pattern: 'https://github.com/LanRhyme/Website-ReveriePaint/edit/main/docs/:path',
          text: 'Edit this page on GitHub'
        },
        docFooter: {
          prev: 'Previous page',
          next: 'Next page'
        },
        lastUpdated: {
          text: 'Last updated'
        },
        outline: {
          level: [2, 3],
          label: 'On this page'
        },
        returnToTopLabel: 'Return to top',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Appearance',
        langMenuLabel: 'Change language',
        search: {
          provider: 'local',
          options: {
            translations: {
              button: {
                buttonText: 'Search docs',
                buttonAriaLabel: 'Search docs'
              },
              modal: {
                noResultsText: 'No results found',
                resetButtonTitle: 'Reset search',
                footer: {
                  selectText: 'to select',
                  navigateText: 'to navigate',
                  closeText: 'to close'
                }
              }
            }
          }
        },
        docI18n: enDocI18n
      }
    }
  },
  themeConfig: {
    logo: '/favicon.png',
    siteTitle: 'ReveriePaint',
    // Build-time switch: the local search index is only generated when the
    // site-level themeConfig opts in. Per-locale `search` blocks below provide
    // the translated UI strings and override this object at runtime.
    search: {
      provider: 'local'
    }
  }
})
