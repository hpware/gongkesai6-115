# 自檢與時間分配

::: info 本章對應
115 學年度 06 電腦修護 術科第一站（210 分鐘）的考前自檢清單與時間規劃。第 2 節依評分表第 1–10 項**逐項 1:1 對應**，每項先列出圖形介面或實機檢查重點，再附上選用的一行指令方便快速複查；示範一律採用崗位號碼 **01**。
:::

## 1. 210 分鐘建議流程

第 1–8 項合計 90 分，第 9 項時間分數佔 10 分，且**必須全部功能正常**才會計分。切記不要平均分配時間：第 1 項需等待評審現場評分，第 4–8 項則包含大量安裝與設定，越早完成、越少重工越有利。

| 順序 | 時間（累計） | 做什麼 | 對應項目 |
| --- | --- | --- | --- |
| 1 | 0–25 分 | 拆解桌上型電腦、依圖 1 整齊排列，舉手請評審評分；評分完畢立即組回並開機 | 第 1 項（20 分） |
| 2 | 25–45 分 | 製作網路線（TIA/EIA-568A/B）並以測試儀確認；依圖 2 接妥交換器、光纖媒體轉換器與 NB-01 | 第 2 項（10 分） |
| 3 | 45–80 分 | 於 Host-01 安裝 Windows Server 2022（C: 100 GB、D: 其餘 `VMachine`）、改名、設定 LAN／WAN 與 VirtualBox Host-Only、啟用 IPv4 路由 | 第 4、5 項 |
| 4 | 80–110 分 | 建立 `tyai.com.tw` 網域；於 DNS 新增 `www`、`internal`；設定 DHCP 範圍 `172.16.1.100`–`220`、排除 `200`–`220`、保留 `.220`；建立 IT01–IT50 與 Sales01–Sales100 | 第 5、6、7 項 |
| 5 | 110–135 分 | 安裝 AD CS 企業根 CA、簽發 `www` 與 `internal` 憑證；於 IIS 建立 `www` 站台與首頁；透過 GPO 設定 Edge 預設首頁 | 第 6 項 |
| 6 | 135–165 分 | 安裝 VirtualBox，建立 `Fedora-01`（60 GB）與 `WK-01`（120 GB）並啟動安裝；利用安裝空檔完成 Fedora 設定（`Eth0`、RD01–RD100、`internal` 站台、遠端桌面） | 第 4、5、6、8 項 |
| 7 | 165–195 分 | 完成 WK-01 切割 C: 70 GB／D: 50 GB、加入網域並確認取得 DHCP `.220`；完成 NB-01 系統安裝、WAN IP、`NBuser`、加入網域、桌面文字、OpenOffice 與 RDP 測試 | 第 3、4、5、7、8 項 |
| 8 | 195–210 分 | 以 GPO 關閉初次登入動畫並設定登入自動啟動檔案總管；**將所有設備重新開機**，逐項核對第 2 節自檢表，確認無誤後舉手請評審評分 | 第 5、9 項 |

::: tip 安裝空閒時間的利用
Windows Server、Windows 11 與 Fedora 的安裝和複製檔案相當耗時（磁碟較慢時更是如此）。按下安裝後，可以先處理網路線製作、核對另一台虛擬機設定或確認參數表；不過同時啟動兩台 VirtualBox 虛擬機容易拖慢主機，請視現場主機記憶體與速度彈性調配。另外，評分要求**所有電腦設備重新啟動**，務必預留最後至少 10 分鐘執行完整重開與檢查。
:::

## 2. 逐項自檢表（1:1 對應評分表）

### 第 1 項 桌上型電腦硬體拆裝完成（20 分）

**GUI／實機檢查**

- [ ] 已完整拆下 CPU、DRAM、Hard Disk/SSD、DVD-ROM、Power Supply、Motherboard、Network Interface Card、Keyboard/Mouse/Other，其餘零件亦擺放整齊
- [ ] 擺放位置符合圖 1：右側放置主機板；左欄依序為 CPU、Hard Disk/SSD、DVD-ROM；中欄依序為 DRAM、Network Interface Card、Power Supply；下方放置 Keyboard/Mouse/Other
- [ ] 已請評審完成第 1 項評分；評分後組裝完畢，所有接頭插緊、機殼內無遺留螺絲
- [ ] 組裝後能順利開機，並使用同一台主機進行後續實作

**指令（選用，一行）**

本項屬於實體硬體拆裝與開機測試，沒有對應指令，請以實機狀態與評審簽名為準。

### 第 2 項 網路架構與布線（10 分）

**GUI／實機檢查**

- [ ] 依圖 2 接妥交換器、兩台光纖媒體轉換器、Host-01 WAN 與 NB-01；WK-01 接至 LAN／Host-Only；Fedora-01 橋接至 WAN
- [ ] 每條自製網路線皆符合 TIA/EIA-568A 或 568B（兩端線序一致），經網路測試儀確認 1–8 腳全部導通且線序正確
- [ ] 媒體轉換器的電源與 Link 燈號正常，光纖 TX/RX 正確對接；網路線長度依現場距離適度預留餘量
- [ ] 開啟 Host-01 的「網路連線」視窗，確認 LAN 與 WAN 兩張網卡皆為已啟用狀態

**指令（選用，一行，Host-01）**

```powershell
Get-NetAdapter | Format-Table Name, Status, LinkSpeed
```

預期：`LAN`、`WAN` 兩列狀態均為 `Up`（連線正常）。

### 第 3 項 NB-xx 桌面文字設定、OpenOffice 安裝 Calc、Draw（10 分）

**GUI／實機檢查**

- [ ] 登入 NB-01 桌面，目視確認桌面文字為**黑色標楷體 72 號字**（`標楷體`／`DFKai-SB`），內容包含＜科別名稱＞、＜崗位號碼：01＞、＜選手姓名＞
- [ ] 檢查開始功能表與已安裝程式清單，確認僅安裝 **OpenOffice Calc** 與 **OpenOffice Draw**，不包含 Writer、Impress、Base、Math
- [ ] 重新開機並登入 NB-01 後，開啟工作管理員（`Ctrl + Shift + Esc`），確認處理程序清單有 `soffice.exe`／`soffice.bin` 在背景執行（代表 Calc 已自動啟動）

**指令（選用，一行，NB-01）**

```powershell
tasklist | findstr /i soffice
```

預期：列出 `soffice.exe`／`soffice.bin`（背景 Calc 執行中）。

### 第 4 項 實體機名稱 Host-xx 及硬碟容量；VirtualBox 虛擬機名稱 Fedora-xx／WK-xx、硬碟容量、標籤（10 分）

**GUI／實機檢查**

- [ ] Host-01 的「系統內容」（`sysdm.cpl`）顯示電腦名稱為 `Host-01`；開啟「本機」確認 `System (C:)` 約 100 GB、`VMachine (D:)` 為其餘全部空間（視實際硬碟大小而定，例如實驗機約 412 GB）
- [ ] VirtualBox 管理員清單包含 `Fedora-01` 與 `WK-01`；兩台硬碟容量分別為 60 GB 與 120 GB，且檔案資料夾皆位於 `D:\VMachine` 下
- [ ] 進入 WK-01 開啟「本機」，確認顯示 `System (C:)` 70 GB 與 `Data (D:)` 50 GB

**指令（選用，一行，Host-01）**

```powershell
Get-Volume | Format-Table DriveLetter, FileSystemLabel, Size
```

預期：C: 標籤為 `System`、約 100 GB；D: 標籤為 `VMachine`、為剩餘空間。

### 第 5 項 電腦管理者、使用者、網路介面的名稱、IP Address、Login shell（10 分）

**GUI／實機檢查**

- [ ] Host-01：「系統內容」顯示電腦名稱 `Host-01`、網域 `tyai.com.tw`；「網路連線」介面名稱為 `LAN`（`172.16.1.254/24`）與 `WAN`（`139.223.1.1/24`）；Administrator 帳號存在且可正常登入
- [ ] Host-01 的「Active Directory 使用者和電腦」包含 `ITGroup` 與 50 個 `IT01`–`IT50` 帳號，以及 `SalesGroup` 與 100 個 `Sales01`–`Sales100` 帳號，全數為啟用狀態
- [ ] Fedora-01：管理帳號 `root` 存在且可登入；網路設定顯示介面 `Eth0`、IP `139.223.1.100/24`；群組 `RDGroup` 下有 100 個 `RD01`–`RD100` 帳號，登入 shell 皆為 `/bin/bash`
- [ ] NB-01：「系統內容」顯示電腦名稱 `NB-01` 且已加入 `tyai.com.tw`；本機帳號 `NBuser` 存在並隸屬本機 `Users` 群組；「網路連線」介面 `WAN` 為 `139.223.1.200/24`
- [ ] WK-01：「系統內容」顯示已加入 `tyai.com.tw`；登入畫面可使用網域帳號（例如 `TYAI\IT01` 或 `TYAI\Administrator`）正常登入
- [ ] WK-01 與 NB-01 以網域帳號登入後，桌面皆會自動開啟**檔案總管**視窗

**指令（選用，一行，Fedora-01）**

```bash
getent passwd RD01 | cut -d: -f1,7
```

預期：`RD01:/bin/bash`（一次確認帳號存在且 Login shell 正確）。

### 第 6 項 建立 CA 並提供網頁憑證，網頁伺服器透過 https 能正常連線（10 分）

**GUI／實機檢查**

- [ ] Host-01 的「憑證授權單位」主控台顯示企業根 CA（示範名稱 `TYAI-Root-CA`）已啟動；IIS 管理員保留 `Default Web Site`（`C:\inetpub\wwwroot`），並建有站台 `www`（實體路徑 `C:\web\www`、HTTPS 443、主機名稱 `www.tyai.com.tw`），狀態為 Started
- [ ] 在 WK-01、NB-01 的 Edge 以及 Fedora-01 的瀏覽器開啟 `https://www.tyai.com.tw`：頁面顯示藍色 H3、置中，第一列為 `崗位號碼：01`、第二列為 `選手姓名：XXX`（請換成自己的姓名）；網址列憑證由企業根 CA 簽發且無憑證警告
- [ ] 網域內瀏覽器的預設首頁為 `https://www.tyai.com.tw`（開啟 Edge 首頁或在 `edge://policy` 可見 `HomepageLocation`）；WK-01 與 NB-01 的「信任的根憑證授權單位」皆有該根 CA
- [ ] 在 WK-01 以 Edge 開啟 `https://internal.tyai.com.tw`，輸入 root／`Skills@2026` 可正常檢視網頁；不輸入帳密會跳出驗證要求，從 Host-01 或 NB-01 連線則會被拒絕（無法瀏覽）；憑證同樣由企業根 CA 簽發
- [ ] Fedora-01 的站台實體路徑為 `/var/www/linux`，站台名稱為 `linux`，以 HTTPS 提供 `internal.tyai.com.tw` 服務

**指令（選用，一行，Host-01）**

```powershell
(Invoke-WebRequest https://www.tyai.com.tw -UseBasicParsing).StatusCode
```

預期：`200`（不加 `-SkipCertificateCheck` 即可通過，代表憑證已受系統信任）。

### 第 7 項 DHCP 伺服器設定（10 分）

**GUI／實機檢查**

- [ ] Host-01 的 DHCP 主控台伺服器已完成授權（圖示正常）；領域 `TYAI-LAN` 已啟用，IP 範圍為 `172.16.1.100`–`172.16.1.220`、遮罩 `/24`
- [ ] 排除範圍設為 `172.16.1.200`–`172.16.1.220`；領域選項設定 003 路由器 `172.16.1.254`、006 DNS 伺服器 `172.16.1.254`、015 網域名稱 `tyai.com.tw`
- [ ] 保留區已建立一筆 `172.16.1.220`，綁定 WK-01 網卡的 MAC 位址
- [ ] WK-01 重新開機或執行 `ipconfig /renew` 後，從「網路連線」詳細資料或 `ipconfig /all` 確認取得 IPv4 `172.16.1.220`、預設閘道 `172.16.1.254`、DNS `172.16.1.254`

**指令（選用，一行，Host-01）**

```powershell
Get-DhcpServerv4Reservation -ScopeId 172.16.1.0 | Format-Table IPAddress, ClientId, Description
```

預期：列出一筆 `172.16.1.220`，且 `ClientId` 與 WK-01 的 MAC 相符。

### 第 8 項 遠端桌面連線設定（10 分）

**GUI／實機檢查**

- [ ] Fedora-01 的 GNOME 遠端桌面服務已設定並啟用（開機自動啟動），且防火牆已放行對應連接埠（本指南採預設 3389，題目允許連接埠不拘）
- [ ] 在 NB-01 開啟「遠端桌面連線」（`mstsc`），輸入 `internal.tyai.com.tw:3389`（或 `139.223.1.100:3389`）並輸入遠端桌面帳密，能順利進入 Fedora 桌面並正常操作滑鼠與鍵盤
- [ ] 將 Fedora-01 重新開機後，遠端桌面仍可正常連線

**指令（選用，一行，Fedora-01）**

```bash
systemctl is-active gnome-remote-desktop
```

預期：`active`。

### 第 9 項 時間分數（需全部功能正常者，始予計分）（10 分）

**GUI／實機檢查**

- [ ] 第 1–8 項所有功能皆正常運作，且全部電腦設備重新開機後依然正常
- [ ] 確認無誤後即可舉手請評審評分；第 1 位完成得 10 分、第 2 位得 9 分，依序遞減，第 10 位之後為 0 分

**指令（選用，一行）**

本項由評審依完成順序計分，沒有對應指令。

### 第 10 項 違反［注意事項］任何一項（−100 分）

**GUI／實機檢查**

- [ ] 全程未發生通電短路；拆裝與通電前已確認接頭正確、機殼內無異物（萬一發生短路，請立即關閉電源並停止作業）
- [ ] 競賽期間手機與智慧型穿戴裝置全程保持關機
- [ ] 舉手確定評分後，不再更動任何設定
- [ ] 所有作業系統均自行安裝，**沒有**使用鏡像或其他備份還原方式
- [ ] 所有設備 IP 皆完全符合題目規定：Host-01 LAN `172.16.1.254/24`、WAN `139.223.1.1/24`；Fedora-01 Eth0 `139.223.1.100/24`；NB-01 WAN `139.223.1.200/24`；WK-01 由 DHCP 取得保留位址 `172.16.1.220`；**沒有新增或誤用其他 IP**

**指令（選用，一行）**

本項屬於考場規範與操作行為檢查，沒有對應指令。

## 3. 所有電腦重新啟動總驗證

依試題第 3 頁第 5 點規定，評分時會要求**所有電腦設備重新啟動**。請先以圖形介面將 `Host-01`、`Fedora-01`、`WK-01`、`NB-01` 全部正常重新開機（開始 → 電源 → 重新啟動），開機完成後逐台以 GUI 檢視，必要時再用以下一行指令快速複查：

**Host-01**

```powershell
hostname
```

```powershell
Get-Volume | Format-Table DriveLetter, FileSystemLabel, Size
```

```powershell
(Invoke-WebRequest https://www.tyai.com.tw -UseBasicParsing).StatusCode
```

**Fedora-01**

```bash
ip -br addr show Eth0
```

```bash
systemctl is-active httpd gnome-remote-desktop
```

**WK-01**

```powershell
whoami
```

```powershell
ipconfig | findstr /i "IPv4"
```

**NB-01**

```powershell
ipconfig | findstr /i "IPv4"
```

```powershell
tasklist | findstr /i soffice
```

預期結果：Host-01 主機名稱與磁碟標籤正確、網站回傳 200；Fedora-01 的 `Eth0` 為 `139.223.1.100/24`，且 `httpd` 與 `gnome-remote-desktop` 皆為 active；WK-01 以網域帳號登入並取得 `172.16.1.220`；NB-01 取得 `139.223.1.200` 且背景有 `soffice` 處理程序。

## 4. 本指南的實測範圍

| 章節／項目 | 狀態 | 說明 |
| --- | --- | --- |
| 桌上型電腦硬體拆裝（第 1 項） | **本指南未收錄** | 實驗室為虛擬環境，沒有實體 PC 可供拆裝 |
| 網路架構與布線（第 2 項） | **本指南未收錄** | 沒有實體網路線、交換器與光纖媒體轉換器 |
| Windows Server 2022 與伺服器章節 | 見各章實測註記 | 本輪實驗室重建與 GUI 操作結果皆標註於各章節 |
| VirtualBox、Fedora-01、WK-01 | 見各章實測註記 | 一次只開啟一台 VirtualBox 虛擬機；跨機驗證項目依章內標示 |
| NB-01 本機項目（桌面文字、OpenOffice、網站瀏覽、遠端桌面） | **實測（VirtualBox 代替）** | 沒有實體筆電，115 在 Host-01 的 VirtualBox 建立 NB-01 並完成 GUI 實測；詳見 [NB-01 章](/guide/notebook) |
| 本自檢表 | 依試題整理 | 供考前逐項核對與時間規劃使用 |
