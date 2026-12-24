# NB-01 與 OpenOffice（筆記型電腦）

::: info 本章對應
- 第 3 項：`NB-01` 桌面文字設定（黑色標楷體 72 號字，含科別名稱、崗位號碼、選手姓名）；OpenOffice 只安裝 **Calc、Draw**，開機時自動於背景啟動 **Calc**。
- 附表 A：電腦名稱 `NB-01`、管理帳號 `Administrator`、網卡 `WAN`、IP `139.223.1.200/24`。
- 附表 B：本機帳號 `NBuser`（群組 `Users`、密碼 `Skills2026@`）。
- 評分表第 5 項第 2 款：NB-xx 加入 AD、可用 AD 登入、登入後自動啟動檔案總管。
- 第 8 項：以遠端桌面連線操控 Fedora-xx。
:::

::: warning 本實驗室沒有實體 NB-01
測試環境沒有實體筆記型電腦，且 VM 125 只有 8 GB RAM、一次只能跑一台 VirtualBox 客體；115 本輪**沒有另外建立第三台 NB 虛擬機**（時間與磁碟不允許）。因此本章的 **NB-01 本機項目（安裝 Windows、桌面文字、OpenOffice、NB-01 本身 RDP）標為「未實測」**；能由 Host-01／WK-01 代替驗證的項目（`NBuser` 本機帳號指令、RDP 連線到 Fedora-01、`internal` 網站存取限制）會在相關章節以替代機實測並標明。實際操作時以實體筆電或考場設備為準。
:::

## 1. 安裝作業系統與基本設定

題目要求 Windows 10 專業版（含）以上；裝 Windows 11 專業版也符合。若用 VirtualBox 代替實體筆電，建一台 Windows 11 VM 並橋接 WAN 網卡（本實驗室未測）；實體筆電直接安裝系統即可。

| 設定 | 值 |
| --- | --- |
| 電腦名稱 | `NB-01`（請代入自己的崗位號碼） |
| 管理帳號 | `Administrator`，密碼 `Skills@2026`（未規定） |
| 本機帳號 | `NBuser`，密碼 `Skills2026@`，群組 `Users`（內建本機群組） |
| 網卡名稱 | `WAN` |
| IP | `139.223.1.200`，遮罩 `255.255.255.0` |
| 預設閘道 | `139.223.1.1`（Host-01 的 WAN） |
| 偏好的 DNS | `139.223.1.1`（Host-01 的 WAN 上也提供 DNS） |
| 備用 DNS | 留空 |

::: tip 為什麼閘道與 DNS 填 139.223.1.1
附表 A 只規定 NB-01 的 WAN IP，沒有給閘道／DNS。本指南解讀：NB-01 要連 `https://www.tyai.com.tw`（172.16.1.254，在 LAN）與 `https://internal.tyai.com.tw`（139.223.1.100，在 WAN），也必須查 DNS 與加入網域。Host-01 的 WAN 位址 `139.223.1.1` 正是 NB-01 所連網段的閘道，且 Host 的 DNS 服務監聽全部介面，所以閘道與 DNS 都設 `139.223.1.1`。前提是 Host-01 已開啟 IPv4 路由（見 [系統基礎](/guide/system-basics) 第 4 節）。
:::

Windows 11 全新安裝的 Administrator 預設停用，若用的是 Windows 11 桌機／VM 先啟用：

```powershell
net user Administrator Skills@2026
```

```powershell
net user Administrator /active:yes
```

建立本機 `NBuser`（會自動加入本機 Users 群組，不必再加；重加會回報已是成員）：

```powershell
net user NBuser Skills2026@ /add
```

確認帳號狀態：

```powershell
net user NBuser
```

```powershell
net localgroup Users
```

::: tip NBuser 是本機帳號，不是網域帳號
附表 B 的 Group 欄寫 `Users`（Windows 內建本機群組），所以本指南用 `net user NBuser ... /add`（不加 `/domain`）建立本機帳號。同時 NB-01 仍要加入 `tyai.com.tw` 網域（評分表第 5 項第 2 款），可用網域帳號（例如 `TYAI\Administrator` 或 `TYAI\IT01`）登入；若評審要求 NBuser 也要是網域帳號，再補 `net user NBuser Skills2026@ /add /domain`（本輪未測）。
:::

網卡改名與設定固定 IP：

```powershell
Get-NetAdapter | Format-Table ifIndex, Name, InterfaceDescription, Status
```

```powershell
Get-NetAdapter -InterfaceIndex <認出來的 ifIndex> | Rename-NetAdapter -NewName "WAN"
```

```powershell
New-NetIPAddress -InterfaceAlias "WAN" -IPAddress 139.223.1.200 -PrefixLength 24 -DefaultGateway 139.223.1.1
```

```powershell
Set-DnsClientServerAddress -InterfaceAlias "WAN" -ServerAddresses 139.223.1.1
```

驗證：

```powershell
ipconfig /all
```

```powershell
Test-NetConnection 139.223.1.1 -Port 53
```

```powershell
Resolve-DnsName www.tyai.com.tw
```

（若網卡原本已設自動取得 IP，先 `Set-NetIPInterface -InterfaceAlias "WAN" -Dhcp Disabled` 或改用 GUI：`ncpa.cpl` → WAN → IPv4 → 內容。GUI 實測注意：Alternate DNS 不可與 Preferred 相同，遮罩欄位不吃 Ctrl+A，要連續 Backspace 清空。）

### 時區

```powershell
tzutil /s "Taipei Standard Time"
```

```powershell
tzutil /g
```

## 2. 加入網域 `tyai.com.tw`

先改名為 `NB-01` 再入網（評分表第 5 項第 2 款要求 NB-xx 與 WK-xx 正確加入 AD、可透過 AD 登入、登入後自動啟動檔案總管）。

```powershell
Rename-Computer -NewName "NB-01"
```

```powershell
Restart-Computer
```

```powershell
$p = ConvertTo-SecureString "Skills@2026" -AsPlainText -Force
```

```powershell
$c = New-Object System.Management.Automation.PSCredential("TYAI\Administrator", $p)
```

```powershell
Add-Computer -DomainName "tyai.com.tw" -Credential $c -Verbose
```

```powershell
Restart-Computer
```

重開後選 **Other user** 輸入 `TYAI\Administrator`（下方顯示 Sign in to: TYAI）；套用 GPO（關閉初次登入動畫、自動啟動檔案總管、Edge 首頁）：

```powershell
gpupdate /force
```

## 3. 桌面文字：黑色標楷體 72 號字

題目：桌面內容中文字型使用**黑色標楷體 72 號字**，含＜科別名稱＞、＜崗位號碼＞、＜選手姓名＞等字樣（字體顏色為黑色、字級 72；與 114 年的藍色新細明體不同）。

本指南解讀為**桌面背景圖上的文字**（同 114 年做法）；背景色題目未規定，用淺色（白色）底讓黑字清楚可讀。三行文字示範：

```text
科別名稱：資訊科
崗位號碼：01
選手姓名：王小明
```

::: warning 字型名稱與英文版 Windows
「標楷體」的英文檔名是 `kaiu.ttf`，字型名稱在繁體中文 Windows 是 `標楷體`、英文系統可能是 `DFKai-SB`。若你的 Windows 沒有這個字型（英文版 Windows 11 預設只有新細明體擴充字集），要從繁體中文 Windows 的 `C:\Windows\Fonts\kaiu.ttf` 複製安裝，或用 **設定 → 時間與語言 → 語言及區域 → 新增語言 → 中文（繁體，台灣）** 安裝繁體中文補充字型（下載字型需要網路，考場可能無網路，建議考前先準備 `kaiu.ttf` 於 USB 或到 Server 2022 的 `C:\Windows\Fonts` 找找看）。字型名稱寫錯時 .NET 會默默換字型，不會報錯——務必用下面的指令先確認有 `DFKai-SB`／`標楷體`。
:::

確認系統已安裝字型：

```powershell
Add-Type -AssemblyName System.Drawing
```

```powershell
(New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name } | Select-String -Pattern "Kai|楷"
```

用 PowerShell 繪製桌布圖（以 1280×720 示範；客體或螢幕解析度是 1024×768 就改成 `1024,768` 與位置 `512,384`，避免被裁掉）：

```powershell
Add-Type -AssemblyName System.Drawing
```

```powershell
$b = New-Object Drawing.Bitmap 1280,720
```

```powershell
$g = [Drawing.Graphics]::FromImage($b)
```

```powershell
$g.Clear([Drawing.Color]::White)
```

建立 72 號字型（若系統字型名稱是中文「標楷體」，把 `'DFKai-SB'` 改成 `'標楷體'`；確認有顯示楷體字型再執行）：

```powershell
$f = New-Object Drawing.Font 'DFKai-SB',72
```

```powershell
$br = New-Object Drawing.SolidBrush ([Drawing.Color]::Black)
```

```powershell
$fmt = New-Object Drawing.StringFormat
```

```powershell
$fmt.Alignment = 'Center'
```

```powershell
$fmt.LineAlignment = 'Center'
```

```powershell
$y = 190
```

```powershell
$lines = @('科別名稱：資訊科','崗位號碼：01','選手姓名：王小明')
```

```powershell
foreach ($line in $lines) {
  $g.DrawString($line, $f, $br, (New-Object Drawing.PointF 640,$y), $fmt)
  $y += 130
}
```

```powershell
$g.Dispose()
```

```powershell
$b.Save('C:\Users\Public\nb-wall.png')
```

```powershell
$b.Dispose()
```

::: tip 遠端主控台打不出中文時
本實驗室 VNC 送鍵無法打中文，若用 Remote 主控台可改用 Unicode 碼點組字（如 114 年做法）；實體考場直接用中文輸入即可。上面 `$lines` 文字若在遠端貼上被吃掉，請改用 base64 寫入整份 `.ps1` 或改在實體機輸入。
:::

套用桌布（**設定 → 個人化 → 背景 → 瀏覽相片** 選 `C:\Users\Public\nb-wall.png`，配合方式選「填滿」；或用登錄檔指定）：

```powershell
Set-ItemProperty -Path "HKCU:\Control Panel\Desktop" -Name WallpaperStyle -Value "10"
```

```powershell
Set-ItemProperty -Path "HKCU:\Control Panel\Desktop" -Name TileWallpaper -Value "0"
```

```powershell
Set-ItemProperty -Path "HKCU:\Control Panel\Desktop" -Name WallPaper -Value "C:\Users\Public\nb-wall.png"
```

```powershell
rundll32.exe user32.dll,UpdatePerUserSystemParameters
```

::: warning 114 年實測的桌布陷阱
1. Windows 會快取桌布，覆蓋圖片後不會自動更新：要回「設定 → 背景」重新選一次該檔。
2. 圖太大再「填滿」會被裁掉：客體 1024×768 就做 1024×768 的圖。
:::

若要所有使用者（含網域帳號登入）都看到同一張桌布，把上述 `HKCU` 設定改成套用到預設設定檔或改用群組原則「桌面背景」；本題評分通常以目前登入的桌面為準，考前確認以 Administrator／NBuser 登入都顯示正確。

## 4. OpenOffice：只安裝 Calc 與 Draw

題目：安裝 OpenOffice 軟體**僅能安裝 Calc、Draw**，且**開機時可自動於背景啟動 Calc**。正式安裝檔為 Apache OpenOffice Windows 版（官方網站 <https://www.openoffice.org/download/>，檔名類似 `Apache_OpenOffice_4.1.x_Win_x86_install_zh-TW.exe` 或 en-US 版）。

::: warning 本節在 115 實驗室的狀態
NB-01 本身未建立，OpenOffice 安裝與自動啟動在 NB 上列為未實測；本輪若在替代機（WK-01）或安裝檔驗證有做，會補在本章末實測摘要。流程依官方安裝程式與一般 Windows 操作撰寫，**請以你手上的安裝檔畫面為準**，考前務必自己在實體筆電完整走一次。
:::

### 4.1 安裝（自訂安裝只選 Calc、Draw）

1. 先確認安裝檔來源與完整性：官網提供 SHA-256 校驗碼，Windows 也可用 `Get-AuthenticodeSignature` 檢查數位簽章。本輪實驗室下載官方 **Apache OpenOffice 4.1.17（zh-TW）Windows 安裝檔** `Apache_OpenOffice_4.1.17_Win_x86_install_zh-TW.exe`（<https://downloads.apache.org/openoffice/4.1.17/binaries/zh-TW/>），SHA-256 為 `883ebb9f19c62da0a8908626942fe416cd05950fee44e5378b6ee972d5c351ae`，與官方 `.sha256` 一致，以 Apache `KEYS` 驗證 `.asc` 簽章為 `Good signature`（Arrigo Marchiori，fingerprint `D169 F164 4945 A658 8F78 7C85 EF54 71AA 1548 1EAD`，2026-12-22 驗證）。安裝檔已做成 ISO 上傳到實驗室 Proxmox `local:iso/openoffice115.iso`，本機下載檔已刪除。考場若禁止攜帶安裝檔，以現場提供的媒體為準。
2. 執行安裝程式：歡迎頁 → Next → 使用者資訊（可留空）→ **Setup Type / 安裝類型選 Custom** → Next。
3. 在功能樹展開，**只保留 Calc 與 Draw**；取消 Writer、Impress、Base、Math 及不需要的語言字典／桌布等（至少確保程式元件只有 Calc、Draw）。
4. Next → Install → Finish。開始功能表應只有 **OpenOffice Calc**、**OpenOffice Draw** 兩項（多裝 Writer／Impress 等會被扣分，發現多裝請解除安裝重裝）。
5. 確認安裝路徑（預設 `C:\Program Files (x86)\OpenOffice 4\program\soffice.exe`）：

```powershell
Test-Path 'C:\Program Files (x86)\OpenOffice 4\program\soffice.exe'
```

確認只裝了 Calc 與 Draw 的程式庫／說明（安裝目錄通常有 `soffice.exe`、`soffice.bin`、`scalc.exe`、`sdraw.exe` 等；Writer 的 `swriter.exe` 不存在）：

```powershell
Get-ChildItem 'C:\Program Files (x86)\OpenOffice 4\program' -Filter '*.exe' | Select-Object Name
```

### 4.2 開機自動於背景啟動 Calc

用「所有使用者」啟動資料夾捷徑，設定最小化啟動（`WindowStyle = 7`）：

```powershell
$s = New-Object -ComObject WScript.Shell
```

```powershell
$startup = [Environment]::GetFolderPath("CommonStartup")
```

```powershell
$l = $s.CreateShortcut("$startup\OpenOffice Calc.lnk")
```

```powershell
$l.TargetPath = 'C:\Program Files (x86)\OpenOffice 4\program\soffice.exe'
```

```powershell
$l.Arguments = '--calc --minimized --norestore'
```

```powershell
$l.WindowStyle = 7
```

```powershell
$l.Save()
```

重開機登入後確認 Calc 在背景執行：

```powershell
tasklist | findstr /i soffice
```

預期看到 `soffice.exe` 與 `soffice.bin`（若有 `scalc.exe` 也可能出現）。若 `--minimized` 仍開出視窗，可改用 `--calc --headless`（完全無視窗；是否被評審視為「啟動 Calc」見考場要求，本指南未實測 `--headless`）。

## 5. 連線到伺服器服務

確認 DNS 與網站：

```powershell
nslookup www.tyai.com.tw
```

```powershell
nslookup internal.tyai.com.tw
```

```powershell
(Invoke-WebRequest https://www.tyai.com.tw -UseBasicParsing).StatusCode
```

預期：200（根 CA 已由網域 GPO 派送，不應有憑證錯誤）。`internal.tyai.com.tw` 只允許 WK-01，NB-01 連線應得到 403（「其他電腦無法瀏覽」）：

```powershell
curl.exe https://internal.tyai.com.tw/ -o NUL -w "%{http_code}\n"
```

預期：`403`（憑證驗證仍通過）。這證明 NB-01 無法瀏覽 Linux 站台，符合題意。

## 6. 以遠端桌面連線操控 Fedora-01

Fedora-01 的 GNOME 遠端桌面預設聽 **3389**（題目允許連接埠不拘；見 [Fedora 章](/guide/linux) 第 5 節）。在 NB-01 開「遠端桌面連線」：

```powershell
mstsc /v:internal.tyai.com.tw:3389
```

或直接用 IP：

```powershell
mstsc /v:139.223.1.100:3389
```

IP 連線會跳一次憑證名稱不符警告（憑證名稱是 `internal.tyai.com.tw`），因為鏈結到受信任的 `TYAI-Root-CA` 仍可繼續；用名稱連線則沒有此警告。帳密視窗輸入 GNOME 遠端桌面設定的 NLA 帳密（本指南 `.\labadmin`／`Skills@2026`），連上後 GNOME 可能出現「Continue With Insecure Connection?」按 Continue，看到 GDM 登入畫面後即可登入 `RD01`／`RD2026@` 或 `labadmin` 操控桌面。

::: warning 本輪測試以 Host-01 代替 NB-01
實驗室沒有 NB-01 客體，本輪以 Host-01（同在 WAN 網段 `139.223.1.1`）的 `mstsc` 測試 RDP 連 Fedora-01，結果見章末與 [Fedora 章](/guide/linux) 第 7 節；**NB-01 本身連線列為未實測**。
:::

## 7. 重開機後檢查清單

- [ ] 主機名稱 `NB-01`，已加入 `tyai.com.tw`，可用 AD 帳號登入
- [ ] 本機 `NBuser` 存在且屬於 `Users`（`net user NBuser`）
- [ ] WAN IP `139.223.1.200/24`、閘道與 DNS `139.223.1.1`
- [ ] 桌面文字為黑色標楷體 72 號，含科別名稱、崗位號碼、選手姓名
- [ ] 只有 OpenOffice Calc 與 Draw
- [ ] 重開機後 `tasklist | findstr soffice` 有背景 Calc
- [ ] 登入後自動開啟檔案總管（GPO），初次登入無動畫
- [ ] `https://www.tyai.com.tw` 可瀏覽、`https://internal.tyai.com.tw` 回 403
- [ ] `mstsc` 可連 `139.223.1.100:3389` 操控 Fedora-01

## 8. 實測範圍摘要

（2026-12-22 本輪實驗室結果會補在本節：哪些在 Host-01／WK-01 替代機驗證、哪些未實測。）

## 對應評分

> **第 3 項｜NB-xx 桌面文字設定、OpenOffice 軟體安裝 Calc、Draw｜10 分**
> 桌面黑色標楷體 72 號字含科別名稱、崗位號碼、選手姓名；OpenOffice 只裝 Calc、Draw，重開機時自動於背景啟動 Calc。
> **第 5 項第 2 款**：NB-xx 加入 AD、可透過 AD 登入，登入後自動啟動檔案總管。
> **第 8 項**：NB-xx 遠端桌面連線操控 Fedora-xx。
