# 試題解析與評分表

::: info 本章對應
全國高級中等學校 115 學年度工業類科學生技藝競賽 **06 電腦修護** 術科 **第一站：PC 各組件、週邊設備、電腦網路等軟硬體安裝及設定**（競賽時間 210 分鐘）。本章依第一站試題與評分標準 PDF 第 1–6 頁整理；第二站與學科不在本站範圍。
:::

## 1. 評分項目與配分

評分表共有 10 項：第 1–9 項合計 100 分，第 10 項為違反［注意事項］扣 100 分（以零分計算）。

| 項次 | 評分項目 | 配分 | 評分說明（依評分表第 1 頁） | 本指南章節 |
| --- | --- | --- | --- | --- |
| 1 | 桌上型電腦硬體拆裝完成 | 20 | 依圖 1 拆解 CPU、DRAM、硬碟／SSD、DVD-ROM、電源供應器、主機板、網路介面卡、鍵盤／滑鼠／其他組件並整齊排列；評審評分後組回，使用同一台機器繼續應試 | [桌上型電腦硬體拆裝](/guide/hardware)（未實測） |
| 2 | 網路架構與布線 | 10 | 線路布線依圖 2 所示，符合 TIA/EIA-568A/B 標準（參照圖 2） | [網路架構與布線](/guide/network-wiring)（未實測） |
| 3 | NB-xx 桌面文字設定；OpenOffice 軟體安裝 Calc、Draw | 10 | 1. 黑色標楷體 72 號字、含＜科別名稱＞、＜崗位號碼＞、＜選手姓名＞等。<br>2. 依指定內容安裝 OpenOffice 軟體，並於重開機時自動於背景啟動 Calc。 | [NB-01 與 OpenOffice](/guide/notebook) |
| 4 | 實體機名稱 Host-xx 及硬碟容量；VirtualBox 安裝之虛擬機名稱 Fedora-xx／WK-xx、硬碟容量、標籤 | 10 | 1. 實體機名稱 Host-xx、硬碟指定容量（100 GB）及標籤。<br>2. 虛擬機電腦名稱、硬碟容量正確：Fedora-xx／WK-xx（60 GB／120 GB）、VirtualBox 標籤正確，虛擬機建置於 `VMachine(D:)` 中。 | [安裝](/guide/install)、[主機命名](/guide/system-basics)、[VirtualBox](/guide/virtualbox) |
| 5 | 電腦管理者、使用者、網路介面的名稱、IP Address、Login shell | 10 | 1. 電腦管理者、使用者、網路介面的名稱、IP Address 及 Login shell（參照附表 A、附表 B）。<br>2. NB-xx／WK-xx 正確加入 AD，且可透過 AD 登入，登入後自動啟動檔案總管。 | [主機命名](/guide/system-basics)、[AD DS](/guide/ad-ds)、[使用者](/guide/users)、[登入設定](/guide/logon)、[Fedora](/guide/linux)、[WK](/guide/wk)、[NB](/guide/notebook) |
| 6 | 建立 CA 並提供網頁憑證，網頁伺服器透過 https 能正常連線 | 10 | 1. 提供 https 協定訪問網頁（www、internal），並檢查網頁憑證資訊正確。<br>2. 提供 Linux 站台基本驗證功能，憑證資訊須正確，WK-xx 僅能使用 root 帳戶登入瀏覽 `https://internal.tyai.com.tw`，網頁須有驗證機制。 | [AD CS](/guide/ad-cs)、[IIS](/guide/iis)、[Fedora](/guide/linux) |
| 7 | DHCP 伺服器設定 | 10 | 1. 配發範圍及細項資訊皆正確（DNS、Gateway），保留 IP 範圍正確。<br>2. WK-xx IP `172.16.xx.220` 保留正確。 | [DHCP](/guide/dhcp) |
| 8 | 遠端桌面連線設定 | 10 | NB-xx 遠端桌面連線操控 Fedora-xx。 | [Fedora](/guide/linux)、[NB](/guide/notebook) |
| 9 | 時間分數（需全部功能正常者，始予計分） | 10 | 第一位完成得 10 分、第二位完成得 9 分，…，第十位之後時間分數為 0 分。 | [自檢與時間分配](/guide/final-check) |
| 10 | 違反［注意事項］任何一項 | −100 | 完成時間：＿＿＿＿（五項零分條款見下方第 5 節） | 全書 |

::: tip 時間分數與配分
第 1–8 項為 90 分的實作評分，第 9 項為 10 分時間分數，且必須**全部功能正常**才計分。210 分鐘內要完成硬體拆裝（含等待評審）、網路布線、Windows Server 2022 與兩台 VirtualBox 虛擬機安裝、網域／憑證／網站／DHCP 與三台用戶端設定，先把每項做對，再依完成順序爭取時間分數。流程與檢查見 [自檢與時間分配](/guide/final-check)。
:::

## 2. 試題內容逐節說明

### 壹、電腦組件拆裝、週邊設備軟硬體安裝及環境設定（試題第 2 頁）

拆解桌上型電腦，下列元件須整齊排列於桌面如圖 1，其餘元件亦須整齊排列：

| 代號 | 試題列出元件 |
| --- | --- |
| a | 中央處理器（CPU） |
| b | 動態記憶體（DRAM） |
| c | 硬式磁碟機或固態硬碟（Hard Disk/SSD） |
| d | DVD 光碟機（DVD-ROM） |
| e | 電源供應器（Power Supply） |
| f | 主機板（Motherboard） |
| g | 網路介面卡（Network Interface Card） |
| h | 鍵盤、滑鼠與其他組件（Keyboard/Mouse/Other） |

完成拆解排列後請評審評分（評分表第 1 項 20 分）；評審完畢後將桌上型電腦**組裝完畢**，並使用該機繼續下一單元，**不得更換其他主機應試**。若組裝後無法正常開機，經評審同意後才可更換自備之備用機繼續應試，但第 1 項 20 分將予以扣除。

### 貳、網路元件安裝（試題第 3 頁）

1. 依「電腦與網路邏輯示意圖」（圖 2）裝設網路配備並連接網路。
2. 網路線製作請依 **TIA/EIA-568A/B** 線序標準。
3. 試題中的 `xx` 皆表示**崗位號碼**。
4. 試題中如有需設定密碼而未規定者，請使用 `Skills@2026`。
5. **評分時將要求所有電腦設備重新啟動**。

::: warning 試題沒有列出的細節
第一站試題只規定「依圖 2 接線」與「符合 TIA/EIA-568A/B 線序標準」，**沒有規定網路線長度、線材等級、數量、測試工具或測試方式**。本指南在 [網路架構與布線](/guide/network-wiring) 提供一般壓線與測試步驟，屬於練習建議，考場仍以現場設備與評審說明為準。
:::

### 參、個人電腦伺服器安裝、設定與管理（試題第 3–5 頁）

#### 一、筆記型電腦 NB-xx 設定

1. 安裝 **Windows 10 專業版（含）以上**作業系統。
2. 電腦名稱設定為 `NB-xx`；使用者相關資訊見附表 A、附表 B。
3. 依試題需求連線到伺服器之各項服務。
4. 依試題需求可以遠端桌面連線操控 `Fedora-xx`（第 8 項）。
5. **桌面內容設定**：中文字型使用**黑色標楷體 72 號字**，含＜科別名稱＞、＜崗位號碼＞、＜選手姓名＞等字樣（示範：`科別名稱：資訊科`、`崗位號碼：01`、`選手姓名：王小明`）。
6. 安裝 **OpenOffice** 軟體時**僅能安裝 Calc、Draw**，且**開機時可自動於背景啟動 Calc**。

#### 二、安裝 Windows Server 2022 及相關設定（Host-xx）

1. 安裝並設定 **Windows Server 2022** 於 `Host-xx`；`System(C:)` 容量為 **100 GB**，其餘容量全部配給 `VMachine(D:)`。
2. 安裝 **VirtualBox**，建立 `Fedora-xx` 與 `WK-xx` 兩部虛擬機：
   - `Fedora-xx`：安裝 Linux Fedora，硬碟總容量 **60 GB**。
   - `WK-xx`：安裝 Windows 11，硬碟總容量 **120 GB**，其中 `System(C:)` **70 GB**、`Data(D:)` **50 GB**。
   - 所有虛擬機建置於 `VMachine(D:)` 之中，其他設定見附表 A。
3. 建立附表 B 使用者，**所有資訊須與附表 B 完全一致**。
4. 建立 **AD DS**（Active Directory Domain Services）服務，Domain Name 為 **`tyai.com.tw`**。
5. 安裝 **AD CS**（Active Directory Certificate Services）服務，將 `Host-xx` 設定為**企業根 CA**（Certificate Authority），負責提供網頁伺服器及遠端服務憑證；所有加入 `tyai.com.tw` 網域的電腦都應自動信任該根憑證授權單位。
6. 建立網頁伺服器，提供 **`https://www.tyai.com.tw`** 網頁服務，讓 `Fedora-xx`、`WK-xx`、`NB-xx` 均可正常瀏覽，並設定該網頁為網域內瀏覽器的**預設首頁**。網頁內容：**藍色字體、字體大小 H3**，第一列 `崗位號碼：XX`、第二列 `選手姓名：XXX`，**置中對齊**。
7. 設定 **DHCP**（Dynamic Host Configure Protocol）服務：發送 **`172.16.xx.100`–`220`** 範圍，使網域內電腦可自動獲得 IP 位址；將 **`172.16.xx.200`–`220` 保留**，並將 IP **`172.16.xx.220`** 指定保留給 `WK-xx`。
8. **加入網域之所有設備**：關閉初次登入動畫，並設定登入後**自動啟動檔案總管**。

#### 三、Linux-xx 相關設定（Fedora-xx）

1. 安裝 **HTTPS** 服務，提供 **`https://internal.tyai.com.tw`** 網頁，並加入驗證機制，**僅能由 `WK-xx` 使用 root 帳戶登入**；網頁內容不拘，其他電腦無法瀏覽此網頁，相關設定見附表 C。
2. 能提供 `NB-xx` 以**遠端桌面連線**操控，加密方式及使用之連接埠不拘。

#### 四、WK-xx 相關設定

1. 加入 `Host-xx` 之網域服務（`tyai.com.tw`）。
2. 可依需求連線至伺服器所有服務。
3. 可瀏覽 `https://www.tyai.com.tw` 及 `https://internal.tyai.com.tw` 之網頁內容（後者僅能以 root 驗證登入）。

## 3. 全部參數總表（`xx` = 崗位號碼，本站範例一律用 `01`）

::: tip 崗位號碼示範
試題中的 `xx` 代表兩位數崗位號碼。本指南一律以 **01** 示範：`Host-01`、`Fedora-01`、`WK-01`、`NB-01`，網段 `172.16.1.0/24`、`139.223.1.0/24`。實際操作時請換成自己的崗位號碼；帳號編號（`IT01`–`IT50`、`Sales01`–`Sales100`、`RD01`–`RD100`）是固定的，不要跟著改。
:::

### 電腦名稱與網路（附表 A）

| 電腦名稱 | 管理帳號 | 介面 | IP 位址 | 範例（xx = 01） |
| --- | --- | --- | --- | --- |
| Host-xx | Administrator | LAN | `172.16.xx.254/24` | `Host-01`／`172.16.1.254` |
| Host-xx | Administrator | WAN | `139.223.xx.1/24` | `Host-01`／`139.223.1.1` |
| Fedora-xx | root | Eth0 | `139.223.xx.100/24` | `Fedora-01`／`139.223.1.100` |
| WK-xx | Administrator | LAN | 經 DHCP（保留 `172.16.xx.220`） | `WK-01`／`172.16.1.220` |
| NB-xx | Administrator | WAN | `139.223.xx.200/24` | `NB-01`／`139.223.1.200` |

### 使用者帳號與密碼（附表 B）

| 裝置 | 帳號 | 群組 | 密碼 | Login Shell |
| --- | --- | --- | --- | --- |
| Fedora-xx | `RD01`–`RD100` | `RDGroup` | `RD2026@` | `/bin/bash` |
| NB-xx | `NBuser` | `Users` | `Skills2026@` | – |
| Host-xx | `IT01`–`IT50` | `ITGroup` | `IT2026@` | – |
| Host-xx | `Sales01`–`Sales100` | `SalesGroup` | `Sales2026@` | – |

- 附表 A 的 `Password` 欄為「-」，代表試題未規定，依第 3 頁第 4 點使用 `Skills@2026`（含 Administrator、root、DSRM、網站基本驗證的 root 密碼）。
- 帳號編號要補零兩位數：`IT01`、`Sales01`、`RD01`；不要建成 `IT1`、`Sales1`、`RD1`。
- 115 試題**沒有要求刪除任何帳號**；評分前附表 B 列出的全部帳號都要存在且啟用。

### 磁碟與虛擬機容量

| 位置 | 分割／虛擬機 | 容量 | 標籤備註 |
| --- | --- | --- | --- |
| Host-xx | `System(C:)` | 100 GB | 標籤 `System` |
| Host-xx | `VMachine(D:)` | 其餘全部空間（依實際硬碟容量，例如實驗機約 412 GB） | 標籤 `VMachine`，所有虛擬機建於 `D:\VMachine` |
| VirtualBox | `Fedora-xx` 虛擬硬碟 | 60 GB | 客體作業系統 Linux Fedora |
| VirtualBox | `WK-xx` 虛擬硬碟 | 120 GB | `System(C:)` 70 GB、`Data(D:)` 50 GB，客體作業系統 Windows 11 |

### 網頁相關設定（附表 C）

| 站台名稱 | 實體路徑 | 協定 | 作業系統 | 網址 |
| --- | --- | --- | --- | --- |
| Default Web Site | `C:\inetpub\wwwroot` | – | Windows Server | 保留不動 |
| www | `C:\web\www` | HTTPS | Windows Server（Host-xx） | `https://www.tyai.com.tw` |
| linux | `/var/www/linux` | HTTPS | Fedora（Fedora-xx） | `https://internal.tyai.com.tw` |

- `www` 首頁：藍色字體、H3 字級、第一列 `崗位號碼：01`、第二列 `選手姓名：王小明`（請換成自己的資料）、置中對齊。
- `linux` 站台：站台名稱是 `linux`、實體路徑 `/var/www/linux`，但網址主機名稱是 `internal.tyai.com.tw`；須有驗證機制，只有 `WK-xx` 可以用 `root` 帳戶登入瀏覽，其他電腦不能瀏覽，首頁內容不拘。
- 網域內瀏覽器的預設首頁要設為 `https://www.tyai.com.tw`。

## 4. 試題的模糊處與本指南採用的解讀

考場上若題意不清，可舉手詢問評審。練習時本指南採用下列一致解讀，並在相關章節標明：

| 題目位置 | 模糊／矛盾點 | 本指南採用的解讀 |
| --- | --- | --- |
| 圖 2 與附表 A | 圖 2 把 `Fedora-xx` 與 `WK-xx` 都畫在 `Host-xx` 下方的交換器；但附表 A 明列 `Fedora-xx` 的 `Eth0` 為 `139.223.xx.100/24`，與 Host WAN（`139.223.xx.1`）及 `NB-xx`（`139.223.xx.200`）同屬 `139.223.xx.0/24` 網段 | 以**附表 A 的 IP 為準**：`Fedora-xx` 為 VirtualBox 虛擬機並橋接到 WAN 網段（`139.223.xx.100`）；`WK-xx` 接在 Host LAN（本指南以 Host-Only／`172.16.xx.254` 實作，取得 DHCP 保留位址 `172.16.xx.220`）。Host-xx 開啟 IPv4 路由，讓 LAN 的 WK-xx 可連 WAN 的 Fedora HTTPS，也讓 WAN 的 NB-xx 可連 LAN 的 `www.tyai.com.tw` |
| 附表 A 的 `Eth0` | 介面欄寫 `Eth0`（大寫 E），Fedora 預設網卡名稱通常類似 `enp0s3` | 以 systemd `.link` 將網路介面改名為 `Eth0`，再以 `ip -br link` 確認 |
| 附表 B 的 `NBuser` | Group 欄寫 `Users`，但評分表第 5 項第 2 款要求 `NB-xx` 加入 AD、可用 AD 登入 | `NBuser` 建立為 `NB-xx` 的**本機帳號**（Windows 內建本機 `Users` 群組）；`NB-xx` 仍加入 `tyai.com.tw`，可用網域帳號登入 |
| 第 4 項「VirtualBox 標籤正確」 | 未明確定義「標籤」是指虛擬機名稱／資料夾或客體磁碟區標籤 | 兩者都做到：VirtualBox 內虛擬機名稱為 `Fedora-xx`、`WK-xx`，虛擬機檔案位於 `D:\VMachine`；磁碟區標籤為 Host `System`／`VMachine`、WK-xx `System`／`Data` |
| 第 6 項「僅能由 WK-xx 使用 root 帳戶登入」 | 未規定驗證方式與「其他電腦無法瀏覽」的做法 | Fedora 以 Apache Basic 驗證，帳號 `root`、密碼用預設 `Skills@2026`；再以 `Require ip 172.16.xx.220` 只允許 `WK-xx` 的保留位址連線，其他電腦回 403 |
| 第 6 項「提供網頁伺服器及遠端服務憑證」 | 未規定遠端服務憑證的用途與格式 | 企業根 CA 簽發 Web Server 憑證給 IIS 的 `www.tyai.com.tw` 與 Fedora 的 `internal.tyai.com.tw`；同一張或另簽一張 CA 憑證也用於 Fedora 的遠端桌面 TLS，不用自簽憑證 |
| 企業根 CA 名稱 | 試題只說 Host-xx 設為企業根 CA，未規定 CA 名稱 | 本指南以 `TYAI-Root-CA` 示範；名稱可自訂，重點是簽發者與自動信任 |
| NetBIOS 網域名稱 | 試題只給 Domain Name `tyai.com.tw` | 精靈預設帶出 `TYAI`，沿用即可 |
| NB-xx 的閘道與 DNS | 附表 A 只給 `NB-xx` WAN IP `139.223.xx.200/24`，沒有閘道與 DNS | 預設閘道與 DNS 都填 Host-xx 的 WAN `139.223.xx.1`；Host 的 DNS 服務監聽 WAN，並啟用路由讓 NB-xx 連到 LAN 的網站 |
| 第 3 項「桌面內容設定」 | 未說明是桌布或桌面圖示；只規定字型與文字，未規定背景色 | 解讀為**桌面背景（桌布）**上的文字，用 PowerShell 繪製圖片設為背景；黑色標楷體 72 號字，淺色底確保可讀 |
| 第 3 項「自動於背景啟動 Calc」 | 未規定啟動方式 | 用啟動資料夾捷徑執行 `soffice.exe --calc --minimized`（或加 `--norestore`），登入後確認有 `soffice.bin` 在背景執行 |
| 第 7 項「保留 172.16.xx.200–220」 | 與「將 .220 指定保留給 WK-xx」並列，需區分排除範圍與保留區 | 解讀為：DHCP 領域範圍 `172.16.xx.100`–`220`；排除範圍 `172.16.xx.200`–`220`（不自動發放）；另建保留區把 `172.16.xx.220` 綁定 `WK-xx` 的 MAC |
| 附表 `Password` 欄的「-」 | 未規定密碼 | 依試題第 3 頁第 4 點，全部使用 `Skills@2026`（含 Administrator、root、DSRM 與網站 root 驗證密碼） |

## 5. 試題［注意事項］（試題第 5 頁；評分表第 10 項 −100 分）

1. 通電檢驗若發生短路現象，應立即關閉電源停止工作，並以**零分**計算。
2. 競賽期間，選手行動電話及智慧型穿戴裝置一律**關機**，違者以**零分**計算。
3. 選手經舉手確定評分，即**不得再修改任何設定**，否則以**零分**計算。
4. 本站各項作業系統**禁止使用鏡像或其他備份還原方式安裝**，違者以**零分**計算。
5. 選手須依題目規定設定 IP，**不得新增或誤用 IP**，否則以**零分**計算。

::: danger 第 4、5 項最容易不小心踩到
- 考場提供的 Windows Server 2022、Windows 11、Windows 10 與 Fedora 安裝媒體要自己安裝，不能還原別人做好的映像檔或其他備份還原方式。
- 試題只給這些位址：Host-xx LAN `172.16.xx.254/24`、Host-xx WAN `139.223.xx.1/24`、Fedora-xx Eth0 `139.223.xx.100/24`、NB-xx WAN `139.223.xx.200/24`，以及 DHCP 發放範圍 `172.16.xx.100`–`220`（其中 `200`–`220` 保留）。不要另外接一台分享器，或給任何設備多設一個不在題目範圍內的靜態 IP；練習時的暫時測試位址也記得改回。
:::

## 6. 全部電腦重新啟動

試題第 3 頁「貳、網路元件安裝」第 5 點明定：**評分時將要求所有電腦設備重新啟動**。因此所有設定都要在重開機後仍生效，包括：VirtualBox 虛擬機名稱／容量、AD 加入、AD 登入、登入後自動啟動檔案總管、初次登入動畫關閉、IIS 與 Fedora 的 HTTPS 站台、憑證信任、DHCP 保留位址與遠端桌面。評分前務必把 `Host-01`、`Fedora-01`、`WK-01`、`NB-01` 都重新啟動一次並逐項檢查（見 [自檢與時間分配](/guide/final-check)）。
