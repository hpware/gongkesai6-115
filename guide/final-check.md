# 自檢與時間分配

::: info 115 學年度 06 電腦修護・術科第一站
全程 **210 分鐘**，以下以崗位 **01** 示範。依[第 2 節](#_2-逐項自檢表-1-1-對應評分表)核對評分表第 1–10 項。全部電腦重開機後，依[第 3 節](#_3-所有電腦重新啟動總驗證)逐台複查。
:::

## 1. 210 分鐘建議流程

::: warning 最後至少留 10 分鐘重開機與檢查
第 1–8 項共 90 分。**所有電腦設備重新啟動後，全部功能都正常**，第 9 項才按完成順序計分（最高 10 分）。第 1 項須等評審現場評分，第 4–8 項要安裝和設定多套系統，請依進度調整下列建議時間。
:::

**建議進度（從開考起累計）**

1. **0–25 分**（第 1 項，20 分）<br>
   拆解桌上型電腦、依圖 1 整齊排列，舉手請評審評分；評分完畢立即組回並開機。

2. **25–45 分**（第 2 項，10 分）<br>
   製作網路線（TIA/EIA-568A/B）並以測試儀確認；依圖 2 接妥交換器、光纖媒體轉換器與 NB-01。

3. **45–80 分**（第 4、5 項）<br>
   安裝 Windows Server 2022（C: 100 GB、D: 其餘 `VMachine`）並改名。安裝 VirtualBox 後，設定 Host-Only、LAN／WAN 與 IPv4 路由。

4. **80–110 分**（第 5、6、7 項）<br>
   建立 `tyai.com.tw` 網域、DNS 記錄 `www` 與 `internal`、IT01–IT50 與 Sales01–Sales100。設定 DHCP 範圍 `172.16.1.100`–`220`、排除 `200`–`220`；`.220` 的保留區要等 WK-01 建好、有了 MAC 才能設定。

5. **110–135 分**（第 5、6 項）<br>
   安裝 AD CS 企業根 CA、簽發 `www` 憑證，於 IIS 建立 `www` 站台與首頁。依[登入設定章](/guide/logon)一次設好 GPO：Edge 首頁、關閉初次登入動畫、登入自動啟動檔案總管。**用戶端第一次以網域帳號登入前就要設好。**

6. **135–165 分**（第 3、4、5、7 項）<br>
   建立 `Fedora-01`（60 GB）與 `WK-01`（120 GB）。記下 WK-01 的 MAC，回 DHCP 設定 `.220` 保留區。安裝 Fedora 與 Windows 11（C: 70 GB／D: 50 GB），利用空檔安裝 NB-01。

7. **165–195 分**（第 3–8 項）<br>
   完成 Fedora 的 `Eth0`、RD01–RD100、離線套件、`internal` 憑證與站台、遠端桌面。WK-01 網卡改名 `LAN`、確認取得 `.220`、加入網域。NB-01 設定 WAN IP、`NBuser`、加入網域、桌面文字、OpenOffice，並測試遠端桌面。

8. **195–210 分**（第 9 項）<br>
   依[第 3 節](#_3-所有電腦重新啟動總驗證)的順序**將所有設備重新開機**，逐項核對第 2 節自檢表，確認無誤後舉手請評審評分。

::: tip 善用安裝空檔
等待 Windows Server、Windows 11 或 Fedora 安裝、複製檔案時，可先製作網路線、核對另一台虛擬機的設定或查看參數表。若同時啟動兩台 VirtualBox 虛擬機，主機可能變慢，請依現場記憶體容量與速度調整。
:::

## 2. 逐項自檢表（1:1 對應評分表）

先看實機或圖形介面。需要複查時，再到各項指定的電腦執行指令。

### 第 1 項 桌上型電腦硬體拆裝完成（20 分）

- 已完整拆下 CPU、DRAM、Hard Disk/SSD、DVD-ROM、Power Supply、Motherboard、Network Interface Card、Keyboard/Mouse/Other，其餘零件亦擺放整齊
- 擺放位置符合圖 1：右側放置主機板；左欄依序為 CPU、Hard Disk/SSD、DVD-ROM；中欄依序為 DRAM、Network Interface Card、Power Supply；下方放置 Keyboard/Mouse/Other
- 已請評審完成第 1 項評分；評分後組裝完畢，所有接頭插緊、機殼內無遺留螺絲
- 組裝後能順利開機，並使用同一台主機進行後續實作。若無法開機，經評審同意可換自備的備用機，但第 1 項 20 分會扣除

本項以實機狀態與評審簽名為準，沒有對應指令。

### 第 2 項 網路架構與布線（10 分）

- 依圖 2 接妥交換器、兩台光纖媒體轉換器、Host-01 WAN 與 NB-01。WK-01 接 LAN（Host-Only），Fedora-01 依附表 A 的 IP 橋接 WAN（圖 2 與附表 A 的差異見[主機命名、磁碟與網路](/guide/system-basics)步驟 5）
- 每條自製網路線皆符合 TIA/EIA-568A 或 568B（兩端線序一致），經網路測試儀確認 1–8 腳全部導通且線序正確
- 媒體轉換器的電源與 Link 燈號正常，光纖 TX/RX 正確對接；網路線長度依現場距離適度預留餘量
- 開啟 Host-01 的「網路連線」視窗，確認 LAN 與 WAN 兩張網卡皆為已啟用狀態

**Host-01｜指令複查（選用）**

```powershell
Get-NetAdapter | Format-Table Name, Status, LinkSpeed
```

預期：`LAN`、`WAN` 兩列狀態均為 `Up`（連線正常）。

### 第 3 項 NB-xx 桌面文字設定、OpenOffice 安裝 Calc、Draw（10 分）

- 登入 NB-01 桌面，目視確認桌面文字為**黑色標楷體 72 號字**（`標楷體`／`DFKai-SB`），內容包含＜科別名稱＞、＜崗位號碼：01＞、＜選手姓名＞。桌布只對設定時登入的帳號有效，評審可能使用的其他帳號也要各設定一次
- 檢查開始功能表與已安裝程式清單，確認僅安裝 **OpenOffice Calc** 與 **OpenOffice Draw**，不包含 Writer、Impress、Base、Math
- **NB-01 重開機並登入後**，先不要手動開啟 Calc。桌面應沒有 Calc 視窗，在工作管理員（`Ctrl + Shift + Esc`）的 **詳細資料** 可看到 `scalc.exe`、`soffice.exe`、`soffice.bin`。只有後兩個時，不是 Calc 在執行，請回 [NB-01 章](/guide/notebook)第 4.2 節檢查啟動捷徑

**NB-01｜指令複查（選用）**

```powershell
tasklist /v | findstr /i "scalc soffice"
```

預期：列出 `scalc.exe`、`soffice.exe`、`soffice.bin`。

### 第 4 項 實體機名稱 Host-xx 及硬碟容量；VirtualBox 虛擬機名稱 Fedora-xx／WK-xx、硬碟容量、標籤（10 分）

- Host-01 的「系統內容」（`sysdm.cpl`）顯示電腦名稱為 `Host-01`
- Host-01 開啟「本機」確認 `System (C:)` 約 100 GB、`VMachine (D:)` 為其餘全部空間（視實際硬碟大小而定，例如實驗機約 412 GB）
- VirtualBox 管理員清單包含 `Fedora-01` 與 `WK-01`；Fedora-01 的硬碟為 60 GB，WK-01 為 120 GB，且檔案資料夾皆位於 `D:\VMachine` 下
- 在 WK-01 開啟「本機」，確認顯示 `System (C:)` 約 70 GB 與 `Data (D:)` 約 50 GB（系統分割會占用部分空間，實測 C: 為 69.29 GB）

**Host-01｜指令複查（選用）**

```powershell
Get-Volume | Format-Table DriveLetter, FileSystemLabel, Size
```

預期：C: 標籤為 `System`、約 100 GB；D: 標籤為 `VMachine`、為剩餘空間。

### 第 5 項 電腦管理者、使用者、網路介面的名稱、IP Address、Login shell（10 分）

- **Host-01** →「系統內容」顯示電腦名稱 `Host-01`、網域 `tyai.com.tw`
- **Host-01** →「網路連線」介面名稱為 `LAN`（`172.16.1.254/24`）與 `WAN`（`139.223.1.1/24`）
- **Host-01** → Administrator 帳號存在且可正常登入
- **Host-01** →「Active Directory 使用者和電腦」包含 `ITGroup` 與 50 個 `IT01`–`IT50` 帳號，以及 `SalesGroup` 與 100 個 `Sales01`–`Sales100` 帳號，全數為啟用狀態
- **Fedora-01** → 管理帳號 `root` 存在且可登入
- **Fedora-01** → 網路設定顯示介面 `Eth0`、IP `139.223.1.100/24`
- **Fedora-01** → 群組 `RDGroup` 下有 100 個 `RD01`–`RD100` 帳號，登入 shell 皆為 `/bin/bash`
- **NB-01** →「系統內容」顯示電腦名稱 `NB-01` 且已加入 `tyai.com.tw`
- **NB-01** → 本機帳號 `NBuser` 存在並隸屬本機 `Users` 群組
- **NB-01** →「網路連線」介面 `WAN` 為 `139.223.1.200/24`
- **WK-01** →「系統內容」顯示電腦名稱 `WK-01` 且已加入 `tyai.com.tw`
- **WK-01** →「網路連線」介面名稱為 `LAN`，IP 由 DHCP 取得 `172.16.1.220`
- **WK-01、NB-01** → 內建帳號 `Administrator` 已啟用，可用 `.\Administrator` 登入
- **WK-01** → 登入畫面可使用網域帳號（例如 `TYAI\IT01` 或 `TYAI\Administrator`）正常登入
- **WK-01、NB-01** → 以網域帳號登入後，桌面皆會自動開啟**檔案總管**視窗；從未登入過該機的網域帳號第一次登入時，沒有全螢幕動畫

**Fedora-01｜指令複查（選用）**

```bash
getent passwd RD01 | cut -d: -f1,7
```

預期：`RD01:/bin/bash`（一次確認帳號存在且 Login shell 正確）。

### 第 6 項 建立 CA 並提供網頁憑證，網頁伺服器透過 https 能正常連線（10 分）

- **Host-01** →「憑證授權單位」主控台顯示企業根 CA（示範名稱 `TYAI-Root-CA`）已啟動
- **Host-01** → IIS 管理員保留 `Default Web Site`（`C:\inetpub\wwwroot`），並建有站台 `www`（實體路徑 `C:\web\www`、HTTPS 443、主機名稱 `www.tyai.com.tw`），狀態為 Started
- **WK-01、NB-01** 用 Edge，**Fedora-01** 用瀏覽器開啟 `https://www.tyai.com.tw`：頁面顯示藍色 H3、置中，第一列為 `崗位號碼：01`、第二列為 `選手姓名：XXX`（請換成自己的姓名）
- 在這三台電腦的網址列確認憑證由企業根 CA 簽發且無憑證警告
- 網域內瀏覽器的預設首頁為 `https://www.tyai.com.tw`（開啟 Edge 首頁或在 `edge://policy` 可見 `HomepageLocation`）
- WK-01 與 NB-01 的「信任的根憑證授權單位」皆有該根 CA
- **WK-01** 用 Edge 開啟 `https://internal.tyai.com.tw`，確認出現驗證要求。輸入 root／`Skills@2026` 後可瀏覽網頁，憑證由企業根 CA 簽發
- **Host-01、NB-01** 開啟同一網址，兩台都被拒絕（HTTP 403；Edge 可能顯示 Fedora 的 403 預設頁面，無法瀏覽）
- **Fedora-01** 的站台目錄為 `/var/www/linux`（站台名稱 `linux`；設定檔 `/etc/httpd/conf.d/internal.conf` 的 `ServerName` 為 `internal.tyai.com.tw`），以 HTTPS 提供 `internal.tyai.com.tw` 服務。虛擬主機設定見 [Linux 章第 4.5 節](/guide/linux#_4-5-虛擬主機設定-驗證-來源-ip-限制)

**Host-01｜指令複查（選用）**

```powershell
(Invoke-WebRequest https://www.tyai.com.tw -UseBasicParsing).StatusCode
```

預期：`200`（不加 `-SkipCertificateCheck` 即可通過，代表憑證已受系統信任）。

### 第 7 項 DHCP 伺服器設定（10 分）

**Host-01 → DHCP 主控台**

- 伺服器已完成授權（圖示正常）；領域 `TYAI-LAN` 已啟用，IP 範圍為 `172.16.1.100`–`172.16.1.220`、遮罩 `/24`
- 排除範圍設為 `172.16.1.200`–`172.16.1.220`
- 領域選項設定 003 路由器 `172.16.1.254`、006 DNS 伺服器 `172.16.1.254`、015 網域名稱 `tyai.com.tw`
- 保留區已建立一筆 `172.16.1.220`，綁定 WK-01 網卡的 MAC 位址

**WK-01 重開機或執行 `ipconfig /renew` 後**

- 從「網路連線」詳細資料或 `ipconfig /all` 確認取得 IPv4 `172.16.1.220`、預設閘道 `172.16.1.254`、DNS `172.16.1.254`

**Host-01｜指令複查（選用）**

```powershell
Get-DhcpServerv4Reservation -ScopeId 172.16.1.0 | Format-Table IPAddress, ClientId, Description
```

預期：列出一筆 `172.16.1.220`，且 `ClientId` 與 WK-01 的 MAC 相符。

### 第 8 項 遠端桌面連線設定（10 分）

- **Fedora-01** 在 Settings → System → Remote Desktop 確認 Remote Login 已開啟，GNOME 遠端桌面服務已設定並啟用（開機自動啟動），且防火牆已放行對應連接埠（本指南採預設 3389，題目允許連接埠不拘）
- 在 **NB-01** 開啟「遠端桌面連線」（`mstsc`），輸入 `internal.tyai.com.tw:3389`，確認沒有憑證警告（改用 IP 連線會出現名稱不符警告，只適合排錯）。依 [NB-01 章第 6 節](/guide/notebook#_6-以遠端桌面連線操控-fedora-01-115-實測)輸入遠端桌面帳密，確認能進入 Fedora 桌面並正常操作滑鼠與鍵盤
- **Fedora-01 重開機後**，從 NB-01 再連一次，仍能進入 Fedora 桌面並操作滑鼠與鍵盤

**Fedora-01｜指令複查（選用）**

```bash
systemctl is-active gnome-remote-desktop
```

預期：`active`。

### 第 9 項 時間分數（需全部功能正常者，始予計分）（10 分）

- **全部電腦設備重開機後**，依[第 3 節](#_3-所有電腦重新啟動總驗證)逐台複查，確認第 1–8 項功能全部正常
- 確認無誤後，舉手請評審評分

評審依完成順序計分，沒有對應指令。**第 1 位得 10 分、第 2 位得 9 分，依序遞減，第 10 位之後為 0 分。**

### 第 10 項 違反［注意事項］任何一項（−100 分）

- 全程未發生通電短路；拆裝與通電前已確認接頭正確、機殼內無異物（萬一發生短路，請**立即關閉電源並停止作業**）
- 競賽期間手機與智慧型穿戴裝置全程保持關機
- 舉手確定評分後，**不再更動任何設定**
- 所有作業系統均自行安裝，**沒有**使用鏡像或其他備份還原方式
- 對照題目逐台核對 IP，**沒有新增或誤用其他 IP**
  - Host-01 的 LAN 為 `172.16.1.254/24`、WAN 為 `139.223.1.1/24`
  - Fedora-01 的 Eth0 為 `139.223.1.100/24`
  - NB-01 的 WAN 為 `139.223.1.200/24`
  - WK-01 由 DHCP 取得保留位址 `172.16.1.220`

本項屬於考場規範與操作行為檢查，沒有對應指令。

## 3. 所有電腦重新啟動總驗證

::: warning 四台都要重新啟動
依試題第 3 頁第 5 點，評分時須重新啟動所有電腦設備。Fedora-01 和 WK-01 都在 Host-01 裡，請依下列順序，不要直接重開 Host-01：

1. 在 WK-01 和 Fedora-01 裡正常關機，確認 VirtualBox 管理員顯示兩台都已關機。
2. 重新啟動 Host-01，登入後等伺服器管理員載入完成。
3. 從 VirtualBox 啟動 Fedora-01 和 WK-01，並重新啟動 NB-01。
:::

開機後，先依第 2 節在各台電腦的圖形介面核對。下列指令可逐項複查。

### Host-01

- 「系統內容」的電腦名稱為 `Host-01`。

```powershell
hostname
```

- 「本機」顯示 `System (C:)` 約 100 GB，`VMachine (D:)` 使用其餘空間。

```powershell
Get-Volume | Format-Table DriveLetter, FileSystemLabel, Size
```

- 檢查 `https://www.tyai.com.tw`，應回傳 `200`。

```powershell
(Invoke-WebRequest https://www.tyai.com.tw -UseBasicParsing).StatusCode
```

### Fedora-01

- 網路設定中的 `Eth0` 為 `139.223.1.100/24`。

```bash
ip -br addr show Eth0
```

- `httpd` 與 `gnome-remote-desktop` 各回傳一行 `active`。

```bash
systemctl is-active httpd gnome-remote-desktop
```

### WK-01

- 以網域帳號登入，桌面自動開啟檔案總管。核對指令列出的帳號是否為登入的網域帳號。

```powershell
whoami
```

- 「網路連線」詳細資料的 IPv4 為 `172.16.1.220`。

```powershell
ipconfig | findstr /i "IPv4"
```

### NB-01

- 「網路連線」的 WAN IPv4 為 `139.223.1.200`。

```powershell
ipconfig | findstr /i "IPv4"
```

- 登入後桌面沒有 Calc 視窗，背景有 `scalc.exe`、`soffice.exe`、`soffice.bin`。

```powershell
tasklist /v | findstr /i "scalc soffice"
```

## 4. 本指南的實測範圍

| 章節／項目 | 狀態 | 說明 |
| --- | --- | --- |
| 桌上型電腦硬體拆裝（第 1 項） | **本指南未收錄** | 實驗室為虛擬環境，沒有實體 PC 可供拆裝 |
| 網路架構與布線（第 2 項） | **本指南未收錄** | 沒有實體網路線、交換器與光纖媒體轉換器 |
| Windows Server 2022 與伺服器章節 | 見各章實測註記 | 本輪實驗室重建與 GUI 操作結果皆標註於各章節 |
| VirtualBox、Fedora-01、WK-01 | 見各章實測註記 | 安裝與設定時一次只開一台 VirtualBox 虛擬機；跨機驗證時 Fedora-01 與 WK-01 或 NB-01 同時開啟 |
| NB-01 本機項目（桌面文字、OpenOffice、網站瀏覽、遠端桌面） | **實測（VirtualBox 代替）** | 沒有實體筆電，115 在 Host-01 的 VirtualBox 建立 NB-01 並完成 GUI 實測；詳見 [NB-01 章](/guide/notebook) |
| 本自檢表 | 依試題整理 | 2027-01-01 已逐項核對 Host-01、Fedora-01、WK-01 與 NB-01，重新啟動後再核對一次。Fedora-01 以文字主控台核對，未用瀏覽器開啟 `www`。NB-01 的遠端桌面當天沒有成功，2026-12-25、12-29 與 2027-01-02 都成功，見 [NB-01 章](/guide/notebook)第 8 節 |
