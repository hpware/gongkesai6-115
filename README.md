# 工科賽 115 · 電腦修護 第一站

115 學年度全國高級中等學校工業類科學生技藝競賽 **06 電腦修護** 職種第一站的實作指南，以 Windows Server 2022（Host-xx）為主軸，涵蓋：

- 試題解析與評分表（第一站 210 分鐘、全部參數與注意事項）
- 桌上型電腦硬體拆裝與網路架構布線（依試題整理，未在實驗室實測）
- Windows Server 2022、AD DS（`tyai.com.tw`）、DNS、DHCP、AD CS、IIS
- 使用者帳號（IT01–IT50、Sales01–Sales100、RD01–RD100、NBuser）
- 登入設定（關閉初次登入動畫、登入後自動啟動檔案總管）
- VirtualBox、Fedora-xx、WK-xx、NB-xx 與 OpenOffice（Calc、Draw）
- 自檢清單與 210 分鐘時間規劃

## 本站範圍

- ✅ 第一站：硬體拆裝、網路架構與布線（文字說明，實驗室未實測）、Windows Server 2022、AD DS、DNS、DHCP、AD CS、IIS、帳號、登入設定、VirtualBox、Fedora-xx、WK-xx、NB-xx 與 OpenOffice
- ❌ 不在本站範圍：第二站、學科試題

## 本機開發

```bash
npm ci
npm run dev      # http://localhost:5173
npm run build    # 產出到 .vitepress/dist
npm run preview
```

## 部署

推送到 `main` 後，GitHub Actions（`.github/workflows/deploy.yml`）會以 `SITE_BASE=/gongkesai6-115/` 建置並發布到 GitHub Pages。

## 授權與聲明

本指南依 115 學年度公告試題整理，供教學與練習參考。試題內容與評分標準以主辦單位公告為準。
