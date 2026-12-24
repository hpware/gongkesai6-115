# 自檢與時間分配

::: info 本章對應
115 學年度 06 電腦修護 術科第一站（210 分鐘）的考前自檢清單與時間規劃。第 2 節依評分表第 1–10 項**逐項 1:1 對應**，每項先列圖形介面或實機檢查方式，再提供一行選用指令；示範一律使用崗位號碼 **01**。
:::

## 1. 210 分鐘建議流程

第 1–8 項共 90 分，第 9 項時間分數 10 分且**必須全部功能正常**才計分。不要平均分配時間：第 1 項要等評審評分，第 4–8 項有大量安裝與設定，越早完成且越少重工越好。

| 順序 | 時間（累計） | 做什麼 | 對應項目 |
| --- | --- | --- | --- |
| 1 | 0–25 分 | 拆解桌上型電腦、依圖 1 整齊排列，請評審評分；評分後立即組回、開機 | 第 1 項（20 分） |
| 2 | 25–45 分 | 製作網路線（TIA/EIA-568A/B）並測試；依圖 2 接好交換器、光纖媒體轉換器與 NB-01 | 第 2 項（10 分） |
| 3 | 45–80 分 | 安裝 Windows Server 2022 於 Host-01（C: 100 GB、D: 其餘 `VMachine`）、改名、設定 LAN／WAN 與 VirtualBox Host-Only、啟用 IPv4 路由 | 第 4、5 項 |
| 4 | 80–110 分 | 建立 `tyai.com.tw` 網域；DNS 新增 `www`、`internal`；DHCP 建立 `172.16.1.100`–`220`、排除 `200`–`220`、保留 `.220`；建立 IT01–IT50、Sales01–Sales100 | 第 5、6、7 項 |
| 5 | 110–135 分 | 安裝 AD CS 企業根 CA、簽發 `www` 與 `internal` 憑證；IIS 新增 `www` 站台與首頁；GPO 設定 Edge 首頁 | 第 6 項 |
| 6 | 135–165 分 | 安裝 VirtualBox，先建立 `Fedora-01`（60 GB）與 `WK-01`（120 GB）並開始安裝；等待安裝時做 Fedora 設定（`Eth0`、RD01–RD100、`internal` 站台、遠端桌面） | 第 4、5、6、8 項 |
| 7 | 165–195 分 | WK-01 切割 C: 70 GB／D: 50 GB、加入網域、確認 DHCP `.220`；NB-01 安裝系統、WAN IP、`NBuser`、加入網域、桌面文字、OpenOffice、RDP 測試 | 第 3、4、5、7、8 項 |
| 8 | 195–210 分 | 以 GPO 關閉初次登入動畫、設定登入自動啟動檔案總管；**所有設備重新啟動**，逐項核對第 2 節自檢表，舉手請評審評分 | 第 5、9 項 |

::: tip 安裝空閒時間的利用
Windows Server、Windows 11、Fedora 的安裝與複製檔案可能很久（尤其磁碟較慢時）。按下安裝開始後，可切去拉網路線、檢查另一台虛擬機設定或核對參數；但注意同時開啟兩台 VirtualBox 客體可能拖慢主機，依現場記憶體與速度調整。評分要求**所有電腦設備重新啟動**，至少預留最後 10 分鐘做完整重開與檢查。
:::

## 2. 逐項自檢表（1:1 對應評分表）

### 第 1 項 桌上型電腦硬體拆裝完成（20 分）

**GUI／實機檢查**

- [ ] 已拆下 CPU、DRAM、Hard Disk/SSD、DVD-ROM、Power Supply、Motherboard、Network Interface Card、Keyboard/Mouse/Other，其他元件亦整齊排列
- [ ] 排列位置符合圖 1：右側主機板；左欄 CPU、Hard Disk/SSD、DVD-ROM；中欄 DRAM、Network Interface Card、Power Supply；下方 Keyboard/Mouse/Other
- [ ] 已請評審評分第 1 項；評分後已組裝完成，接頭插妥、無遺留螺絲
- [ ] 組裝後可正常開機，並使用同一台主機繼續後續單元

**指令（選用，一行）**

本項為實體拆裝與開機檢查，沒有對應指令；以實機與評審簽名為準。

### 第 2 項 網路架構與布線（10 分）

**GUI／實機檢查**

- [ ] 依圖 2 連接交換器、兩台光纖媒體轉換器、Host-01 WAN 與 NB-01；WK-01 接 LAN／Host-Only；Fedora-01 橋接 WAN
- [ ] 每條自製網路線符合 TIA/EIA-568A 或 568B（兩端線序一致），以網路測試儀確認 1–8 腳導通且線序正確
- [ ] 媒體轉換器電源與 Link 燈正常，光纖 TX/RX 對接；網路線長度依現場距離預留餘量
- [ ] 在 Host-01 的「網路連線」視窗確認 LAN、WAN 兩張網卡皆為啟用狀態

**指令（選用，一行，Host-01）**

```powershell
Get-NetAdapter | Format-Table Name, Status, LinkSpeed
```

預期：`LAN`、`WAN` 兩列狀態為 `Up`（連線正常）。

### 第 3 項 NB-xx 桌面文字設定、OpenOffice 安裝 Calc、Draw（10 分）

**GUI／實機檢查**

- [ ] 登入 NB-01 桌面，目視桌面文字為**黑色標楷體 72 號字**（`標楷體`／`DFKai-SB`），含＜科別名稱＞、＜崗位號碼：01＞、＜選手姓名＞
- [ ] 開始選單／已安裝程式清單只有 **OpenOffice Calc** 與 **OpenOffice Draw**，沒有 Writer、Impress、Base、Math
- [ ] 重新開機並登入 NB-01 後，工作管理員（`Ctrl + Shift + Esc`）的處理程序可見 `soffice.exe`／`soffice.bin` 在背景執行（Calc 已自動啟動）

**指令（選用，一行，NB-01）**

```powershell
tasklist | findstr /i soffice
```

預期：列出 `soffice.exe`／`soffice.bin`（背景 Calc 正在執行）。

### 第 4 項 實體機名稱 Host-xx 及硬碟容量；VirtualBox 虛擬機名稱 Fedora-xx／WK-xx、硬碟容量、標籤（10 分）

**GUI／實機檢查**

- [ ] Host-01 的「系統內容」（`sysdm.cpl`）電腦名稱顯示 `Host-01`；「本機」顯示 `System (C:)` 約 100 GB、`VMachine (D:)` 為其餘全部空間（依實際硬碟容量，例如實驗機約 412 GB）
- [ ] VirtualBox 管理員清單有 `Fedora-01` 與 `WK-01`；硬碟容量分別為 60 GB 與 120 GB，兩台虛擬機資料夾都在 `D:\VMachine` 下
- [ ] WK-01 客體內「本機」顯示 `System (C:)` 70 GB、`Data (D:)` 50 GB

**指令（選用，一行，Host-01）**

```powershell
Get-Volume | Format-Table DriveLetter, FileSystemLabel, Size
```

預期：C: 標籤 `System`、約 100 GB；D: 標籤 `VMachine`、其餘空間。

### 第 5 項 電腦管理者、使用者、網路介面的名稱、IP Address、Login shell（10 分）

**GUI／實機檢查**

- [ ] Host-01：「系統內容」顯示電腦名稱 `Host-01`、網域 `tyai.com.tw`；「網路連線」介面名稱為 `LAN`（`172.16.1.254/24`）與 `WAN`（`139.223.1.1/24`）；Administrator 帳號存在且可登入
- [ ] Host-01 的「Active Directory 使用者和電腦」有 `ITGroup` 與 50 個 `IT01`–`IT50` 帳號、`SalesGroup` 與 100 個 `Sales01`–`Sales100` 帳號，全部啟用
- [ ] Fedora-01：管理帳號 `root` 存在、可登入；網路設定顯示介面 `Eth0`、IP `139.223.1.100/24`；群組 `RDGroup` 有 100 個 `RD01`–`RD100` 帳號，登入 shell 為 `/bin/bash`
- [ ] NB-01：「系統內容」顯示電腦名稱 `NB-01`、已加入 `tyai.com.tw`；本機帳號 `NBuser` 存在且屬於本機 `Users` 群組；「網路連線」介面 `WAN` 為 `139.223.1.200/24`
- [ ] WK-01：「系統內容」顯示已加入 `tyai.com.tw`；登入畫面可用網域帳號（例如 `TYAI\IT01` 或 `TYAI\Administrator`）登入
- [ ] WK-01 與 NB-01 以網域帳號登入後，桌面自動開啟**檔案總管**視窗

**指令（選用，一行，Fedora-01）**

```bash
getent passwd RD01 | cut -d: -f1,7
```

預期：`RD01:/bin/bash`（同時確認帳號存在與 Login shell 正確）。

### 第 6 項 建立 CA 並提供網頁憑證，網頁伺服器透過 https 能正常連線（10 分）

**GUI／實機檢查**

- [ ] Host-01 的「憑證授權單位」主控台顯示企業根 CA（示範名稱 `TYAI-Root-CA`）已啟動；IIS 管理員有保留的 `Default Web Site`（`C:\inetpub\wwwroot`）與站台 `www`（實體路徑 `C:\web\www`、HTTPS 443、主機名稱 `www.tyai.com.tw`），狀態為 Started
- [ ] 在 WK-01、NB-01 以 Edge，以及 Fedora-01 以瀏覽器開啟 `https://www.tyai.com.tw`：顯示藍色 H3、置中、第一列 `崗位號碼：01`、第二列 `選手姓名：XXX`（換成自己的姓名）；網址列憑證簽發者為企業根 CA、無憑證警告
- [ ] 網域內瀏覽器預設首頁為 `https://www.tyai.com.tw`（Edge 開啟首頁或 `edge://policy` 可見 `HomepageLocation`）；WK-01、NB-01 的「信任的根憑證授權單位」可見該根 CA
- [ ] 在 WK-01 以 Edge 開啟 `https://internal.tyai.com.tw`，輸入 root／`Skills@2026` 可看到網頁；不輸入帳密會被要求驗證，從 Host-01 或 NB-01 開啟則被拒絕（無法瀏覽）；憑證簽發者為企業根 CA
- [ ] Fedora-01 的站台實體路徑為 `/var/www/linux`，站台名稱 `linux`，以 HTTPS 提供 `internal.tyai.com.tw`

**指令（選用，一行，Host-01）**

```powershell
(Invoke-WebRequest https://www.tyai.com.tw -UseBasicParsing).StatusCode
```

預期：`200`（不加 `-SkipCertificateCheck` 也能通過，代表憑證受信任）。

### 第 7 項 DHCP 伺服器設定（10 分）

**GUI／實機檢查**

- [ ] Host-01 的 DHCP 主控台伺服器已授權（圖示正常）；領域 `TYAI-LAN` 已啟用，IP 範圍 `172.16.1.100`–`172.16.1.220`、遮罩 `/24`
- [ ] 領域的排除範圍為 `172.16.1.200`–`172.16.1.220`；領域選項 003 路由器 `172.16.1.254`、006 DNS 伺服器 `172.16.1.254`、015 網域名稱 `tyai.com.tw`
- [ ] 保留區有一筆 `172.16.1.220` 綁定 WK-01 網卡的 MAC 位址
- [ ] WK-01 重新開機或執行 `ipconfig /renew` 後，「網路連線」詳細資料／`ipconfig /all` 顯示 IPv4 `172.16.1.220`、預設閘道 `172.16.1.254`、DNS `172.16.1.254`

**指令（選用，一行，Host-01）**

```powershell
Get-DhcpServerv4Reservation -ScopeId 172.16.1.0 | Format-Table IPAddress, ClientId, Description
```

預期：有一筆 `172.16.1.220`，`ClientId` 為 WK-01 的 MAC。

### 第 8 項 遠端桌面連線設定（10 分）

**GUI／實機檢查**

- [ ] Fedora-01 的 GNOME 遠端桌面服務已設定並啟用（開機自動啟動），防火牆允許使用的連接埠（本指南使用預設 3389，題目允許連接埠不拘）
- [ ] 在 NB-01 開啟「遠端桌面連線」（`mstsc`），輸入 `internal.tyai.com.tw:3389`（或 `139.223.1.100:3389`），再填入遠端桌面設定的帳密，即可看到 Fedora 桌面並操作滑鼠與鍵盤
- [ ] 重新啟動 Fedora-01 後，遠端桌面服務仍可連線

**指令（選用，一行，Fedora-01）**

```bash
systemctl is-active gnome-remote-desktop
```

預期：`active`。

### 第 9 項 時間分數（需全部功能正常者，始予計分）（10 分）

**GUI／實機檢查**

- [ ] 第 1–8 項全部功能正常，且所有電腦設備重新啟動後仍正常
- [ ] 已準備好舉手請評審評分；第一位完成得 10 分、第二位得 9 分，…，第十位之後為 0 分

**指令（選用，一行）**

本項依評審完成時間計分，無對應指令。

### 第 10 項 違反［注意事項］任何一項（−100 分）

**GUI／實機檢查**

- [ ] 未發生通電短路；拆裝與通電前已檢查接頭與機殼內無異物（若發生短路立即關閉電源停止工作）
- [ ] 競賽期間手機及智慧型穿戴裝置全程關機
- [ ] 舉手確定評分後不再修改任何設定
- [ ] 所有作業系統皆自行安裝，**沒有**使用鏡像或其他備份還原方式
- [ ] 所有設備 IP 均依題目規定：Host-01 LAN `172.16.1.254/24`、WAN `139.223.1.1/24`；Fedora-01 Eth0 `139.223.1.100/24`；NB-01 WAN `139.223.1.200/24`；WK-01 由 DHCP 取得保留位址 `172.16.1.220`；**沒有新增或誤用其他 IP**

**指令（選用，一行）**

本項為行為與遵守規定檢查，無對應指令。

## 3. 所有電腦重新啟動總驗證

依試題第 3 頁第 5 點，評分時將要求**所有電腦設備重新啟動**。請先以 GUI 將 `Host-01`、`Fedora-01`、`WK-01`、`NB-01` 全部正常重新啟動（開始 → 電源 → 重新啟動），重開後再逐台以 GUI 確認，必要時才用下列一行指令複查：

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

預期：Host-01 名稱與磁碟標籤正確、網站回 200；Fedora-01 `Eth0` 有 `139.223.1.100/24`、`httpd` 與 `gnome-remote-desktop` 為 active；WK-01 以網域帳號登入且取得 `172.16.1.220`；NB-01 取得 `139.223.1.200` 且背景有 `soffice` 處理程序。

## 4. 本指南的實測範圍

| 章節／項目 | 狀態 | 說明 |
| --- | --- | --- |
| 試題解析與評分表 | 依試題整理 | 115 學年度 06 電腦修護 術科第一站 PDF 第 1–6 頁 |
| 桌上型電腦硬體拆裝（第 1 項） | **未實測** | 實驗室為虛擬環境，沒有實體 PC 可拆裝 |
| 網路架構與布線（第 2 項） | **未實測** | 沒有實體網路線、交換器、光纖媒體轉換器 |
| Windows Server 2022 與伺服器章節 | 見各章實測註記 | 本輪實驗室重建與 GUI 操作結果標在各章節 |
| VirtualBox、Fedora-01、WK-01 | 見各章實測註記 | 一次只開一台 VirtualBox 客體；跨機項目依章內標示 |
| NB-01 本機項目（桌面文字、OpenOffice） | **未實測** | 沒有實體筆電，本輪未另建 NB 客體；見 [NB-01 章](/guide/notebook) |
| 本自檢表 | 依試題整理 | 作為考前逐項核對與時間規劃使用 |
