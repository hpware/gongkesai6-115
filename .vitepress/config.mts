import { defineConfig } from 'vitepress'
import { searchOptions, tokenize } from './search.mts'

// GitHub Pages 掛在子路徑下，由部署流程以 SITE_BASE 指定
const base = process.env.SITE_BASE || '/'

export default defineConfig({
  base,
  lang: 'zh-Hant',
  title: '工科賽 115 · 電腦修護 第一站',
  description:
    '115 學年度全國高級中等學校工業類科學生技藝競賽 06 電腦修護職種第一站實作指南，涵蓋 Windows Server 2022、AD DS、DNS、DHCP、AD CS、IIS、帳號、VirtualBox、Fedora 與用戶端設定。',
  cleanUrls: false,
  lastUpdated: false,
  srcExclude: ['README.md'],
  sitemap: { hostname: 'https://github.yuanhau.com/gongkesai6-115/' },
  head: [
    ['meta', { name: 'theme-color', content: '#0f766e' }],
    ['link', { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '工科賽 115 · 電腦修護 第一站' }],
    [
      'meta',
      {
        property: 'og:description',
        content: '115 學年度 06 電腦修護第一站：Windows Server 2022、tyai.com.tw 網域、AD CS、IIS、DHCP、VirtualBox、Fedora-xx、WK-xx 與 NB-xx 實作流程。'
      }
    ]
  ],
  markdown: {
    config(md) {
      // 只為獨立成段的截圖加上圖說，沿用原本的替代文字。
      const renderImage = md.renderer.rules.image!
      md.renderer.rules.image = (tokens, index, options, env, self) => {
        const image = renderImage(tokens, index, options, env, self)
        const alt = tokens[index].attrGet('alt')
        if (tokens.length !== 1 || !alt) return image
        return image + `<span class="screenshot-caption" aria-hidden="true">${md.utils.escapeHtml(alt)}</span>`
      }
    }
  },
  themeConfig: {
    skipToContentLabel: '跳至主要內容',
    logo: '/logo.svg',
    siteTitle: '電腦修護 第一站',
    outline: { level: [2, 3], label: '本頁目錄' },
    nav: [
      { text: '首頁', link: '/' },
      { text: '開始閱讀', link: '/guide/install' },
      { text: '自檢與時間分配', link: '/guide/final-check' }
    ],
    sidebar: [
      {
        text: 'Windows Server 2022（Host-xx）',
        items: [
          { text: '安裝作業系統', link: '/guide/install' },
          { text: '主機命名、磁碟與網路', link: '/guide/system-basics' },
          { text: 'Active Directory 網域服務', link: '/guide/ad-ds' },
          { text: 'DNS 伺服器', link: '/guide/dns' },
          { text: 'DHCP 伺服器', link: '/guide/dhcp' },
          { text: '企業根 CA 與憑證', link: '/guide/ad-cs' },
          { text: 'IIS 與 HTTPS 網站', link: '/guide/iis' },
          { text: '使用者與群組', link: '/guide/users' },
          { text: '登入設定與自動啟動', link: '/guide/logon' }
        ]
      },
      {
        text: '用戶端與虛擬機',
        items: [
          { text: 'VirtualBox 建置虛擬機', link: '/guide/virtualbox' },
          { text: 'RPM 套件（一）線上：下載', link: '/guide/linux-rpm' },
          { text: 'RPM 套件（二）離線：安裝', link: '/guide/linux-rpm-offline' },
          { text: 'Fedora-01（Fedora）', link: '/guide/linux' },
          { text: 'WK-01（Windows 11）', link: '/guide/wk' },
          { text: 'NB-01 與 OpenOffice', link: '/guide/notebook' },
          { text: '自檢與時間分配', link: '/guide/final-check' }
        ]
      }
    ],
    footer: {
      message: '本指南依 115 學年度公告試題整理，僅供教學與練習參考。',
      copyright: '試題內容與評分標準以主辦單位公告為準'
    },
    docFooter: { prev: '上一章', next: '下一章' },
    darkModeSwitchLabel: '外觀',
    lightModeSwitchTitle: '切換為淺色模式',
    darkModeSwitchTitle: '切換為深色模式',
    sidebarMenuLabel: '選單',
    returnToTopLabel: '回到頂端',
    langMenuLabel: '語言',
    search: {
      provider: 'local',
      options: {
        miniSearch: { options: { tokenize }, searchOptions },
        translations: {
          button: { buttonText: '搜尋', buttonAriaLabel: '搜尋' },
          modal: {
            noResultsText: '找不到結果',
            resetButtonTitle: '清除',
            footer: { selectText: '選擇', navigateText: '切換', closeText: '關閉' }
          }
        }
      }
    }
  }
})
