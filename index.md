---
layout: home

hero:
  name: 電腦修護 · 第一站
  text: Windows Server 2022 與用戶端實作指南
  tagline: 115 學年度全國高級中等學校工業類科學生技藝競賽 06 電腦修護職種。涵蓋試題解析、Windows Server 2022 安裝、tyai.com.tw 網域、企業根 CA、HTTPS 網站、帳號、DHCP、VirtualBox、Fedora-xx、WK-xx 與 NB-xx 設定。
  actions:
    - theme: brand
      text: 從試題解析開始
      link: /guide/exam
    - theme: alt
      text: 直接看安裝
      link: /guide/install

features:
  - title: 試題解析與配分
    details: "115 第一站 210 分鐘、評分表第 1–10 項配分、全部機器名稱與 IP／磁碟／帳號參數，以及試題模糊處的本指南解讀。"
    link: /guide/exam
    linkText: 看試題解析
  - title: 安裝 Windows Server 2022（Host-xx）
    details: "從 zh-TW 安裝媒體開機、版本選擇，以圖形介面分割 C: 100 GB 與 D: 其餘空間（VMachine），到 Administrator 密碼 Skills@2026。"
    link: /guide/install
    linkText: 開始安裝
  - title: 網域、CA 與網站
    details: "建置 tyai.com.tw 網域、企業根 CA、IIS 的 https://www.tyai.com.tw（藍色 H3 兩行字），以及 https://internal.tyai.com.tw 的基本驗證與僅 WK-xx 可瀏覽的限制。"
    link: /guide/ad-ds
    linkText: 建置網域
  - title: 網路服務與帳號
    details: "DNS 記錄（www、internal）、DHCP 位址池 172.16.xx.100–220（排除 200–220、保留 172.16.xx.220 給 WK-xx），以及 IT01–50、Sales01–100、Fedora 的 RD01–100。"
    link: /guide/dhcp
    linkText: 設定 DHCP
  - title: 用戶端與虛擬機
    details: "在 VirtualBox 建置 Fedora-xx（60 GB）與 WK-xx（120 GB：C 70 + D 50），設定 Fedora HTTPS 驗證、遠端桌面，以及 NB-xx 桌面文字與 OpenOffice Calc／Draw。"
    link: /guide/virtualbox
    linkText: 設定用戶端
---

<div class="station-grid">
  <div class="station-card">
    <h4>第一站 · PC 各組件、週邊設備、電腦網路等軟硬體安裝及設定</h4>
    <p>競賽時間 210 分鐘。評分表共 10 項（第 1–9 項計分合計 100 分，第 10 項為違反［注意事項］任一項 −100 分）：桌上型電腦硬體拆裝、網路架構與布線、NB-xx 桌面文字與 OpenOffice、Host-xx 與 VirtualBox 虛擬機名稱／容量／標籤、帳號與網域登入／自動啟動檔案總管、CA 與 HTTPS 網站、DHCP、遠端桌面，以及時間分數。</p>
  </div>
</div>

## 這份指南怎麼用

| 你的狀況 | 建議起點 |
| --- | --- |
| 先看懂整份試題、配分與參數 | [試題解析與評分表](/guide/exam) |
| 練習硬體拆裝或網路布線（未實測） | [桌上型電腦硬體拆裝](/guide/hardware)、[網路架構與布線](/guide/network-wiring) |
| 第一次接觸這個職種 | [安裝作業系統](/guide/install) |
| 要在家練習，但不想考場才發現缺套件 | [RPM 套件（一）線上：下載](/guide/linux-rpm)，再看 [（二）離線：安裝](/guide/linux-rpm-offline) |
| 已會安裝，想補網域與憑證 | [Active Directory 網域服務](/guide/ad-ds) |
| 考前最後檢查與時間規劃 | [自檢與時間分配](/guide/final-check) |

::: tip 指令區塊怎麼讀
每個程式碼區塊只有**一條指令**：打完、按 Enter、看完輸出，再做下一個區塊。區塊上方的文字是這一條的說明，區塊下方的「預期」是正常會看到的結果。

只有迴圈、`if` 判斷、`<<EOF` 檔案內容與整份腳本這幾種「本身就是一條指令」的才會是多行。
:::

::: tip 關於崗位號碼「xx」（本指南以 01 示範）
試題中的 `xx` 代表兩位數**崗位號碼**（01–99），本站一律以 **01** 示範：`Host-01`、`Fedora-01`、`WK-01`、`NB-01`、`172.16.1.x`、`139.223.1.x`，網域 `tyai.com.tw`。

實際操作時，只需把機器名稱與網段中的 `xx` 換成自己的崗位號碼。**帳號編號（`IT01`–`IT50`、`Sales01`–`Sales100`、`RD01`–`RD100`）是固定編號，不要跟著改。** 未規定密碼者一律使用 `Skills@2026`。
:::

::: danger 試題［注意事項］：違反任一項以零分計算（評分表第 10 項 −100）
試題第 5 頁列出五項：

1. 通電檢驗若發生短路現象，應立即關閉電源停止工作，並以零分計算。
2. 在競賽期間，選手行動電話及智慧型穿戴裝置一律關機，違者以零分計算。
3. 選手經舉手確定評分，即不得再修改任何設定，否則以零分計算。
4. 本站各項作業系統**禁止使用鏡像或其他備份還原方式安裝**，違者以零分計算（本站練習用的 Proxmox 快照只是練習環境；考場不能這樣做）。
5. 選手**須依題目規定設定 IP，不得新增或誤用 IP**，否則以零分計算。本站為了實驗而設的測試位址不要照搬。
:::

::: warning 練習環境與競賽環境不同
本站截圖取自 Proxmox VE 上的實驗虛擬機（Host-01 與其 VirtualBox 客體）；實際競賽為實體 PC，開機模式可能是 UEFI（GPT 分割），磁碟與網卡型號也不同。介面略有差異時，依相同步驟對照即可。
:::
