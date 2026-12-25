# NB-01 與 OpenOffice（筆記型電腦）

::: info 本章對應
- 第 3 項：`NB-01` 桌面文字設定（黑色標楷體 72 號字，含科別名稱、崗位號碼、選手姓名）；OpenOffice 只安裝 **Calc、Draw**，開機時自動於背景啟動 **Calc**。
- 附表 A：電腦名稱 `NB-01`、管理帳號 `Administrator`、網卡 `WAN`、IP `139.223.1.200/24`。
- 附表 B：本機帳號 `NBuser`（群組 `Users`、密碼 `Skills2026@`）。
- 評分表第 5 項第 2 款：NB-xx 加入 AD、可用 AD 登入、登入後自動啟動檔案總管。
- 第 8 項：以遠端桌面連線操控 Fedora-xx。
:::

::: tip 圖中的 XX 是崗位號碼
本指南以 **01 號**示範：`NB-01`、`139.223.1.200`。考場請把 `01` 換成自己的崗位號碼（試題 `NB-xx`、`139.223.xx.200`）。
:::

::: warning 115 實驗室以 VirtualBox 虛擬機代替實體筆電
115 實驗室沒有實體筆記型電腦，改在 Host-01 的 VirtualBox 建立 `NB-01` 虛擬機（Windows 11 專業版 `10.0.22000.318`、4096 MB、2 CPU、EFI、TPM 2.0、80 GB VDI，網路橋接 Host-01 的 WAN 網卡），模擬附表 A 的 NB-xx。**第 1–2 節（基本設定、加入網域）已於 2026-12-25 以 GUI 在 NB-01 實測；第 3 節起為「下一輪實測」**，尚未在 NB-01 上點擊，考場請以實體筆電為準。
:::

::: note 本章實測畫面為英文版 Windows 11
按鈕文字為英文（如 `Change`、`Properties`、`Set Password`、`Other user`）；考場若為繁體中文版，對照中文名稱操作即可。
:::

## 1. 安裝作業系統與基本設定

題目要求 Windows 10 專業版（含）以上；裝 Windows 11 專業版也符合。115 實驗室在 VirtualBox 建立 Windows 11 專業版虛擬機（Windows 11 安裝流程見 [VirtualBox 章](/guide/virtualbox) 與 [WK 章](/guide/wk)），以下從安裝完成、第一次登入 Administrator 開始；實體筆電直接安裝系統即可。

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

**步驟 1：** 確認電腦名稱 `NB-01`。按 `Win + R` 輸入 `sysdm.cpl` → Enter，在 **Computer Name** 分頁看 **Full computer name** 是否為 `NB-01`；若不是，按 **Change...** → **Computer name** 輸入 `NB-01` → **OK**，然後重開機。115 建置時已命名，本輪僅開啟 `sysdm.cpl` 確認（圖）。

![System Properties：Full computer name 為 NB-01](/img/nb-04-system-properties-nb01.png)

**步驟 2：** 確認 Administrator 密碼 `Skills@2026` 可登入。115 本輪以 `Administrator`／`Skills@2026` 登入成功（第一次登入出現 OOBE 隱私權設定頁，按 **Accept** 進桌面）。Windows 11 全新安裝的 Administrator 預設停用，從零建置時在 `lusrmgr.msc` → **Users** → 右鍵 **Administrator** → **Properties** → 取消 **Account is disabled** → **OK**，再右鍵 **Set Password...** → **Proceed** → 輸入 `Skills@2026` 兩次；本輪 Administrator 已可使用，未重新操作啟用／重設步驟。

**步驟 3：** 檢查本機帳號 `NBuser`，只能屬於 `Users`。按 `Win + R` 輸入 `lusrmgr.msc` → Enter → 點 **Users**，清單應有 `Administrator`、`NBuser` 等帳號（圖）。

![lusrmgr.msc：Users 清單中的 Administrator 與 NBuser](/img/nb-01-lusrmgr-users.png)

115 建置時已建立 `NBuser`，本輪查核發現它誤在 `Administrators` 群組；在 `NBuser` 按右鍵 → **Properties** → **Member Of** → **Add...** → 輸入 `Users` → **OK** → 選 `Administrators` → **Remove**，確認 **Member of** 只剩 `Users`（圖）。從零建置時在 **Users** 清單按右鍵 → **New User...** → **User name** `NBuser`、**Password** `Skills2026@` → **Create**，再開 **Properties → Member Of** 確認只有 `Users`。

![NBuser Properties：Member Of 只有 Users](/img/nb-02-nbuser-member-users.png)

**步驟 4：** 設定 `NBuser` 密碼為 `Skills2026@`。在 **Users** 清單右鍵 `NBuser` → **Set Password...** → **Proceed** → **New password** 與 **Confirm password** 都輸入 `Skills2026@` → **OK**，出現 **The password has been set.** → **OK**（圖）。附表 B 明定此密碼，帳號若原本已存在也要重設確認。

![Set Password for NBuser：The password has been set.](/img/nb-03-nbuser-password-set.png)

**步驟 5：** 網卡改名為 `WAN`。按 `Win + R` 輸入 `ncpa.cpl` → Enter；115 的介面卡已命名為 **WAN**（Intel PRO/1000 MT Desktop Adapter，圖）。若不是 `WAN`，右鍵該介面卡 → **Rename** → 輸入 `WAN` → Enter。

![Network Connections：介面卡名稱 WAN](/img/nb-06-network-connections-wan.png)

**步驟 6：** 設定固定 IP。在 `WAN` 按右鍵 → **Properties** → 選 **Internet Protocol Version 4 (TCP/IPv4)** → **Properties** → 選 **Use the following IP address**，填入 IP address `139.223.1.200`、Subnet mask `255.255.255.0`、Default gateway `139.223.1.1`；DNS 選 **Use the following DNS server addresses**，Preferred DNS server `139.223.1.1`、Alternate DNS server 留空 → **OK** → **OK**（圖）。115 剛裝好時是自動取得 IP/DNS，本輪以 GUI 改為固定。

![WAN 的 IPv4 內容：139.223.1.200/24、閘道與 DNS 139.223.1.1](/img/nb-05-wan-ipv4.png)

**步驟 7：** 驗證網路與 DNS。開命令提示字元（`Win + R` → `cmd`）依序執行：

```cmd
ipconfig
```

```cmd
ping 172.16.1.254
```

```cmd
nslookup tyai.com.tw
```

`ipconfig` 的 WAN 應顯示 IPv4 `139.223.1.200`、Subnet Mask `255.255.255.0`、Default Gateway `139.223.1.1`；`ping 172.16.1.254` 應 4/4、0% loss；`nslookup tyai.com.tw` 會回傳 `139.223.1.1` 與 `172.16.1.254`（圖）。115 第一次 `nslookup` 先顯示 `DNS request timed out.` 再回傳位址，重試即可；若完全查不到，先確認 Host-01 的 DNS 服務與 WAN `139.223.1.1` 正常。

![cmd 驗證：ipconfig、ping 172.16.1.254 4/4、nslookup tyai.com.tw](/img/nb-07-ipconfig-ping-nslookup.png)

::: details 指令做法（選用，115 未以指令重測）
以系統管理員 PowerShell 執行（115 本節全部用 GUI，下列指令僅為等價做法，未重測）：

```powershell
net user Administrator Skills@2026
```

```powershell
net user Administrator /active:yes
```

```powershell
net user NBuser Skills2026@ /add
```

```powershell
net user NBuser
```

```powershell
net localgroup Users
```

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

```powershell
ipconfig /all
```

```powershell
Test-NetConnection 139.223.1.1 -Port 53
```

```powershell
Resolve-DnsName www.tyai.com.tw
```
:::

### 時區

試題未規定時區。115 的 NB-01 加入網域後時鐘同步網域控制站，因 Windows 預設太平洋時區顯示為 12/24 晚間（lab 預設，未調整）；若考場需要本地時間，可到 **Settings → Time & language → Date & time → Time zone** 選 **(UTC+08:00) Taipei**（本輪未實測）。

## 2. 加入網域 `tyai.com.tw`

評分表第 5 項第 2 款要求 NB-xx 正確加入 AD、可用 AD 帳號登入、登入後自動啟動檔案總管；以下全部以 GUI 實測（115 在 VirtualBox 的 NB-01 上）。

**步驟 1：** 先確認可連到網域控制站：`ping 172.16.1.254` 與 `nslookup tyai.com.tw` 都有回應（見第 1 節步驟 7 圖）。

**步驟 2：** 按 `Win + R` 輸入 `sysdm.cpl` → Enter → **Computer Name** → **Change...** → **Member of** 選 **Domain**，輸入 `tyai.com.tw` → **OK**（圖）。Computer name 維持 `NB-01`。

![Computer Name/Domain Changes：選 Domain 輸入 tyai.com.tw](/img/nb-08-domain-change.png)

**步驟 3：** 出現 **Windows Security** 的 **Computer Name/Domain Changes** 對話框，輸入有權加入網域的帳號：User name `TYAI\Administrator`、Password `Skills@2026` → **OK**（圖）。

![Windows Security：輸入 TYAI\Administrator 與 Skills@2026](/img/nb-09-domain-credentials.png)

**步驟 4：** 出現 **Welcome to the tyai.com.tw domain.** → **OK**（圖）→ 出現必須重新啟動的提示 → **OK**；**System Properties** 顯示 **Full computer name** `NB-01.tyai.com.tw`、**Domain** `tyai.com.tw`（圖）→ **Close**。

![Welcome to the tyai.com.tw domain.](/img/nb-10-domain-welcome.png)

![System Properties：Full computer name NB-01.tyai.com.tw、Domain tyai.com.tw](/img/nb-11-domain-joined.png)

**步驟 5：** 重新啟動電腦（開始 → 電源 → 重新啟動；若提示有其他使用者登入中，選 **Restart anyway**）。

**步驟 6：** 重開機後點一下登入畫面，左下角出現 **Administrator** 與 **Other user**（圖）。點 **Other user**，**User name** 輸入 `IT02`、**Password** 輸入 `IT2026@`，畫面下方應顯示 **Sign in to: TYAI**（圖）→ Enter。也可以直接輸入 `TYAI\IT02`；`IT02` 是附表 B 的網域帳號（密碼 `IT2026@`）。第一次以網域帳號登入會顯示 `Preparing Windows`。

![登入畫面：左下 Other user](/img/nb-12-login-other-user.png)

![Other user：輸入 IT02 與 IT2026@，Sign in to: TYAI](/img/nb-13-other-user-tyai.png)

**步驟 7：** 登入後確認 **File Explorer** 自動開啟在 **Quick access**（圖），這是網域 GPO 的登入自動啟動檔案總管；若被開始功能表蓋住，按一下桌面即可看到。另開 `cmd` 執行 `whoami`，應顯示 `tyai\it02`（圖），證明是用網域帳號登入。

![登入後自動開啟 File Explorer（Quick access）](/img/nb-14-logon-explorer.png)

![cmd whoami 顯示 tyai\it02](/img/nb-15-whoami-it02.png)

::: details 指令做法（選用，115 未重測）
以系統管理員 PowerShell 執行（115 全部用 GUI）：

```powershell
Add-Computer -DomainName "tyai.com.tw" -Credential (Get-Credential TYAI\Administrator) -Verbose
```

```powershell
Restart-Computer
```

```powershell
gpupdate /force
```
:::

## 3. 桌面文字：黑色標楷體 72 號字（下一輪實測）

::: warning 第 3 節起為下一輪實測
第 1–2 節已於 2026-12-25 在 NB-01 上以 GUI 實測；以下第 3–6 節（桌面文字、OpenOffice、網站、遠端桌面）**下一輪才會在 NB-01 上操作**，本節內容為依試題與既有流程編寫，尚未在本輪點擊。
:::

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

## 4. OpenOffice：只安裝 Calc 與 Draw（下一輪實測）

題目：安裝 OpenOffice 軟體**僅能安裝 Calc、Draw**，且**開機時可自動於背景啟動 Calc**。正式安裝檔為 Apache OpenOffice Windows 版（官方網站 <https://www.openoffice.org/download/>，檔名類似 `Apache_OpenOffice_4.1.x_Win_x86_install_zh-TW.exe` 或 en-US 版）。

::: warning 本節在 115 實驗室的狀態（下一輪實測）
NB-01 已建立並完成第 1–2 節；OpenOffice 安裝與自動啟動尚未在 NB-01 實測（下一輪）。安裝媒體已備妥為實驗室 Proxmox `local:iso/openoffice115.iso`（OpenOffice 4.1.17 zh-TW）。流程依官方安裝程式與一般 Windows 操作撰寫，**請以你手上的安裝檔畫面為準**，考前務必自己在實體筆電完整走一次。
:::

### 4.1 安裝（自訂安裝只選 Calc、Draw）（下一輪實測）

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

### 4.2 開機自動於背景啟動 Calc（下一輪實測）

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

## 5. 連線到伺服器服務（下一輪實測）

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

## 6. 以遠端桌面連線操控 Fedora-01（下一輪實測）

Fedora-01 的 GNOME 遠端桌面預設聽 **3389**（題目允許連接埠不拘；見 [Fedora 章](/guide/linux) 第 5 節）。在 NB-01 開「遠端桌面連線」：

```powershell
mstsc /v:internal.tyai.com.tw:3389
```

或直接用 IP：

```powershell
mstsc /v:139.223.1.100:3389
```

IP 連線會跳一次憑證名稱不符警告（憑證名稱是 `internal.tyai.com.tw`），因為鏈結到受信任的 `TYAI-Root-CA` 仍可繼續；用名稱連線則沒有此警告。帳密視窗輸入 GNOME 遠端桌面設定的 NLA 帳密（本指南 `.\labadmin`／`Skills@2026`），連上後 GNOME 可能出現「Continue With Insecure Connection?」按 Continue，看到 GDM 登入畫面後即可登入 `RD01`／`RD2026@` 或 `labadmin` 操控桌面。

::: warning 本輪狀態（下一輪實測）
NB-01 已完成第 1–2 節（基本設定與加入網域）；本節 RDP 連線與第 5 節網站瀏覽將於下一輪在 NB-01 上實測。先前實驗室以 Host-01 代替 NB-01 的 `mstsc` 測試結果見 [Fedora 章](/guide/linux) 第 7 節；**NB-01 本身連線列為下一輪實測**。
:::

## 7. 重開機後檢查清單

::: note 本輪已確認第 1–2 節項目
2026-12-25 已於 NB-01 確認主機名稱／網域加入／AD 登入／自動檔案總管、`NBuser` 只屬於 `Users` 與密碼設定、WAN `139.223.1.200/24` 與閘道／DNS `139.223.1.1`；桌面文字、OpenOffice、網站與 RDP 列為下一輪實測。
:::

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

**2026-12-25 本輪（Host-01 GUI，VirtualBox NB-01 虛擬機）**

- 第 1 節基本設定：**GUI 實測**。Administrator／`Skills@2026` 登入成功；`lusrmgr.msc` 確認 `NBuser` 存在，修正為只屬於 `Users` 並重設密碼 `Skills2026@`；`sysdm.cpl` 確認電腦名稱 `NB-01`；`ncpa.cpl` 確認網卡 `WAN`，IPv4 由自動取得改為 `139.223.1.200/24`、閘道與 DNS `139.223.1.1`；`cmd` 實測 `ipconfig`、`ping 172.16.1.254`（4/4）、`nslookup tyai.com.tw`（回 `139.223.1.1` 與 `172.16.1.254`）。
- 第 2 節加入網域：**GUI 實測**。`sysdm.cpl` → Domain `tyai.com.tw` → Windows Security `TYAI\Administrator`／`Skills@2026` → `Welcome to the tyai.com.tw domain.` → 重開機 → **Other user** 以 `IT02`／`IT2026@`（Sign in to: TYAI）登入 → **File Explorer** 自動開啟 Quick access、`whoami` 顯示 `tyai\it02`。
- 第 3–6 節（桌面黑色標楷體 72 號字、OpenOffice 只裝 Calc／Draw 與背景啟動、`www`／`internal` 瀏覽、NB-01 RDP 操控 Fedora-01）：**下一輪實測**，尚未在 NB-01 上操作。
- 註：本章 115 實測為英文版 Windows 11；實體考場筆電的系統版本、光碟機與網路卡名稱可能不同，操作流程相同。

## 對應評分

> **第 3 項｜NB-xx 桌面文字設定、OpenOffice 軟體安裝 Calc、Draw｜10 分**
> 桌面黑色標楷體 72 號字含科別名稱、崗位號碼、選手姓名；OpenOffice 只裝 Calc、Draw，重開機時自動於背景啟動 Calc。
> **第 5 項第 2 款**：NB-xx 加入 AD、可透過 AD 登入，登入後自動啟動檔案總管。
> **第 8 項**：NB-xx 遠端桌面連線操控 Fedora-xx。
