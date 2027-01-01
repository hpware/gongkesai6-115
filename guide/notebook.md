# NB-01 與 OpenOffice（筆記型電腦）

::: info 本章對應
- 第 3 項：`NB-01` 桌面文字設定（黑色標楷體 72 號字，含科別名稱、崗位號碼、選手姓名）；OpenOffice 只安裝 **Calc、Draw**，並於開機時自動於背景啟動 **Calc**
- 附表 A：電腦名稱 `NB-01`、管理帳號 `Administrator`、網卡 `WAN`、IP `139.223.1.200/24`
- 附表 B：本機帳號 `NBuser`（群組 `Users`、密碼 `Skills2026@`）
- 評分表第 5 項第 2 款：NB-xx 加入 AD、可用 AD 帳號登入，且登入後自動啟動檔案總管
- 第 6 項第 1 款與試題二、6、三、1：NB-xx 可瀏覽 `https://www.tyai.com.tw`（網域預設首頁），開啟 `https://internal.tyai.com.tw` 應被拒絕（HTTP 403）。兩個網站都要檢查憑證資訊（見第 5 節）
- 第 8 項：以遠端桌面連線操控 Fedora-xx
:::

::: tip 圖中的 XX 是崗位號碼
本指南以 **01 號**示範：`NB-01`、`139.223.1.200`。考場實作時，請將 `01` 換成你自己的崗位號碼（試題為 `NB-xx`、`139.223.xx.200`）。
:::

::: warning 115 實驗室以 VirtualBox 虛擬機代替實體筆電
115 實驗室沒有實體筆記型電腦，改在 Host-01 的 VirtualBox 建立 `NB-01` 虛擬機（Windows 11 專業版 `10.0.22000.318`、4096 MB、2 CPU、EFI、TPM 2.0、80 GB VDI，網路橋接 Host-01 的 WAN 網卡），模擬附表 A 的 NB-xx。考場請以實體筆電為準。

第 1–6 節已於 2026-12-25～27 在 NB-01 以圖形介面實測。重開機後請依[第 7 節](#_7-重開機後檢查清單)逐項核對。各次實測範圍與結果見[第 8 節](#_8-實測範圍摘要)。
:::

::: info 本章實測畫面為英文版 Windows 11
實測畫面的按鈕文字為英文（例如 `Change`、`Properties`、`Set Password`、`Other user`）。若考場提供繁體中文版，對照中文名稱操作即可，整體流程一致。
:::

## 1. 安裝作業系統與基本設定

題目要求 Windows 10 專業版（含）以上，安裝 Windows 11 專業版同樣符合規定。全新安裝時，先用首次設定時建立的本機帳號登入，完成步驟 1，再依步驟 2 啟用內建 `Administrator`。考場實體筆電直接安裝系統即可（115 實驗室是在 VirtualBox 建立 Windows 11 專業版虛擬機，安裝流程見 [VirtualBox 章](/guide/virtualbox) 與 [WK 章](/guide/wk)）。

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
附表 A 只規定 NB-01 的 WAN IP，未列出閘道與 DNS。本指南依網路架構解讀如下：
- NB-01 需要連線 `https://www.tyai.com.tw`（172.16.1.254，位於 LAN）與 `https://internal.tyai.com.tw`（139.223.1.100，位於 WAN），也必須查詢 DNS 並加入網域。
- Host-01 的 WAN 位址 `139.223.1.1` 正是 NB-01 所在網段的閘道，且 Host 的 DNS 服務監聽全部介面，因此閘道與 DNS 均填 `139.223.1.1`。
- **前提**：Host-01 須已開啟 IPv4 路由（見 [系統基礎](/guide/system-basics) 步驟 5）。
:::

**步驟 1：** 確認電腦名稱為 `NB-01`。按 `Win + R` 輸入 `sysdm.cpl` → Enter，在 **Computer Name** 分頁確認 **Full computer name** 是否為 `NB-01`。
- 若不是，點選 **Change...** → 在 **Computer name** 輸入 `NB-01` → **OK**，接著重新開機。
- **115 實測**：建置時已完成命名，本輪僅開啟 `sysdm.cpl` 核對（見下圖）。

![System Properties：Full computer name 為 NB-01](/img/nb-04-system-properties-nb01.png)

**步驟 2：** 確認管理帳號 `Administrator` 可使用密碼 `Skills@2026` 登入。
- **從零建置**：Windows 11 全新安裝時 Administrator 預設停用，請開啟 `lusrmgr.msc` → 點選 **Users** → 對 **Administrator** 按右鍵 → **Properties** → 取消勾選 **Account is disabled** → **OK**。接著再按右鍵 → **Set Password...** → **Proceed** → 輸入兩次 `Skills@2026`。
- **115 實測**：本輪直接以 `Administrator`／`Skills@2026` 登入成功（首次登入出現 OOBE 隱私權設定頁，按 **Accept** 進入桌面）；因 Administrator 原先已可使用，本輪未重新操作啟用與重設密碼步驟。

**步驟 3：** 檢查本機帳號 `NBuser`，確認僅屬於 `Users` 群組。按 `Win + R` 輸入 `lusrmgr.msc` → Enter → 點選 **Users**，清單應包含 `Administrator`、`NBuser` 等帳號（見下圖）。

![lusrmgr.msc：Users 清單中的 Administrator 與 NBuser](/img/nb-01-lusrmgr-users.png)

- **從零建置**：在 **Users** 清單空白處按右鍵 → **New User...** → **User name** 輸入 `NBuser`、**Password** 與 **Confirm password** 都輸入 `Skills2026@` → 取消勾選 **User must change password at next logon** → **Create** → **Close**，再開啟 **Properties → Member Of** 確認只有 `Users`。完成後可跳過步驟 4。
- **若帳號已存在（115 實測）**：本輪查核發現先前建立的 `NBuser` 誤在 `Administrators` 群組。對 `NBuser` 按右鍵 → **Properties** → **Member Of** → **Add...** → 輸入 `Users` → **OK** → 選取 `Administrators` → **Remove**，確認 **Member of** 只剩 `Users`（見下圖）。

![NBuser Properties：Member Of 只有 Users](/img/nb-02-nbuser-member-users.png)

**步驟 4：** 將 `NBuser` 密碼設為 `Skills2026@`。在 **Users** 清單對 `NBuser` 按右鍵 → **Set Password...** → **Proceed** → 在 **New password** 與 **Confirm password** 皆輸入 `Skills2026@` → **OK**，出現 **The password has been set.** 後按 **OK**（見下圖）。附表 B 明定此密碼，即使帳號原本已存在也要重設一次確認。

![Set Password for NBuser：The password has been set.](/img/nb-03-nbuser-password-set.png)

**步驟 5：** 確認網卡名稱為 `WAN`。按 `Win + R` 輸入 `ncpa.cpl` → Enter；若介面卡不是 `WAN`，請對該介面卡按右鍵 → **Rename** → 輸入 `WAN` → Enter。
- **115 實測**：介面卡已命名為 **WAN**（Intel PRO/1000 MT Desktop Adapter，見下圖）。

![Network Connections：介面卡名稱 WAN](/img/nb-06-network-connections-wan.png)

**步驟 6：** 設定固定 IP 與 DNS。對 `WAN` 按右鍵 → **Properties** → 選取 **Internet Protocol Version 4 (TCP/IPv4)** → **Properties**，依下列項目填寫後按 **OK** → **OK**（見下圖）：
- 點選 **Use the following IP address**：
  - IP address：`139.223.1.200`
  - Subnet mask：`255.255.255.0`
  - Default gateway：`139.223.1.1`
- 點選 **Use the following DNS server addresses**：
  - Preferred DNS server：`139.223.1.1`
  - Alternate DNS server：留空
- **115 實測**：剛裝好時預設為自動取得 IP/DNS，本輪透過 GUI 改為固定位址。

![WAN 的 IPv4 內容：139.223.1.200/24、閘道與 DNS 139.223.1.1](/img/nb-05-wan-ipv4.png)

**步驟 7：** 驗證網路與 DNS。按 `Win + R` 輸入 `cmd` 開啟命令提示字元，依序執行：

```cmd
ipconfig
```

```cmd
ping 172.16.1.254
```

```cmd
nslookup tyai.com.tw
```

確認輸出符合下列結果（見下圖）：
- `ipconfig` 的 WAN 顯示 IPv4 `139.223.1.200`、Subnet Mask `255.255.255.0`、Default Gateway `139.223.1.1`。
- `ping 172.16.1.254` 回傳 4/4、0% loss。
- `nslookup tyai.com.tw` 回傳 `139.223.1.1` 與 `172.16.1.254`。
- **115 實測提醒**：第一次 `nslookup` 先出現 `DNS request timed out.` 後才回傳位址，重試即可。若完全查不到，請先檢查 Host-01 的 DNS 服務與 WAN `139.223.1.1` 是否正常。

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

試題未規定時區。英文版 Windows 預設是 **(UTC-08:00) Pacific Time (US & Canada)**，加入網域後時間雖與網域控制站同步，畫面上仍會顯示美國太平洋時間。要顯示台灣時間：

- `Win + I` → **Time & language** → **Date & time** → **Time zone** 下拉，改選 **(UTC+08:00) Taipei**。
- 以網域一般使用者操作時會先跳 UAC，輸入 `Administrator`／`Skills@2026`（**Domain: TYAI**）→ **Yes**。
- 115 實測（2026-12-25）：選完後時間由 `9:31 PM 12/24` 變成 `1:33 PM 12/25`；Settings 的時區欄位選完後顯示空白（重新進入仍空白），但開新的命令提示字元執行 `tzutil /g` 回 `Taipei Standard Time`，表示已生效。
- **2026-12-28 重播**：選完後時區欄位直接顯示 `(UTC+08:00) Taipei`（未變空白）。全新安裝的 NB-01 加入網域前時鐘比實際快約 16 小時（太平洋時區顯示 `8:37 PM 12/28`，切到台北後變成 `12:39 PM 12/29`）；加入網域後 Windows 自動與網域控制站同步，時間恢復為 `9:30 PM 12/28`。

## 2. 加入網域 `tyai.com.tw`

評分表第 5 項第 2 款要求 NB-xx 正確加入 AD、可用 AD 帳號登入，且登入後自動啟動檔案總管。以下全程於 VirtualBox 的 NB-01 以 GUI 實測（115）。

**步驟 1：** 先確認可連線到網域控制站：`ping 172.16.1.254` 與 `nslookup tyai.com.tw` 皆須正常回應（見第 1 節步驟 7 截圖）。

**步驟 2：** 按 `Win + R` 輸入 `sysdm.cpl` → Enter → 切到 **Computer Name** 分頁 → 按 **Change...** → 在 **Member of** 選取 **Domain**，輸入 `tyai.com.tw` → **OK**（見下圖）。Computer name 維持 `NB-01`。

![Computer Name/Domain Changes：選 Domain 輸入 tyai.com.tw](/img/nb-08-domain-change.png)

**步驟 3：** 跳出 **Windows Security** 的 **Computer Name/Domain Changes** 對話框時，輸入具備加入網域權限的帳密：User name 填 `TYAI\Administrator`、Password 填 `Skills@2026` → **OK**（見下圖）。

![Windows Security：輸入 TYAI\Administrator 與 Skills@2026](/img/nb-09-domain-credentials.png)

**步驟 4：** 看到 **Welcome to the tyai.com.tw domain.** 後按 **OK**（見下圖），接著出現必須重新啟動的提示再按 **OK**。回到 **System Properties** 確認 **Full computer name** 已變為 `NB-01.tyai.com.tw`、**Domain** 為 `tyai.com.tw`（見下圖），再按 **Close**。

![Welcome to the tyai.com.tw domain.](/img/nb-10-domain-welcome.png)

![System Properties：Full computer name NB-01.tyai.com.tw、Domain tyai.com.tw](/img/nb-11-domain-joined.png)

**步驟 5：** 重新啟動電腦（開始 → 電源 → 重新啟動；若提示有其他使用者登入中，點選 **Restart anyway**）。

**步驟 6：** 重新開機後點一下登入畫面，左下角會顯示 **Administrator** 與 **Other user**（見下圖）。點選 **Other user**，確認下方顯示 **Sign in to: TYAI** 後輸入附表 B 的網域帳號登入（見下圖）：
- **User name**：`IT02`（也可直接輸入 `TYAI\IT02`；`IT02` 密碼為 `IT2026@`）
- **Password**：`IT2026@` → Enter
- 第一次以網域帳號登入時，畫面會顯示 `Preparing Windows`。
- **2026-12-28 重播**：若最後登入的是安裝時建立的其他本機帳號（本輪為 `localadmin`）而非 `Administrator`，左下角會顯示該帳號；仍點 **Other user** 即可。

![登入畫面：左下 Other user](/img/nb-12-login-other-user.png)

![Other user：輸入 IT02 與 IT2026@，Sign in to: TYAI](/img/nb-13-other-user-tyai.png)

**步驟 7：** 驗證網域登入與 GPO 效果：
- 登入後確認 **File Explorer** 自動開啟在 **Quick access**（見下圖），這代表網域 GPO 的登入自動啟動檔案總管已生效；若視窗被開始功能表遮住，點一下桌面即可看到。
- 另開 `cmd` 執行 `whoami`，應顯示 `tyai\it02`（見下圖），確認目前是以網域帳號登入。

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

## 3. 桌面文字：黑色標楷體 72 號字

題目要求：桌面內容中文字型須使用**黑色標楷體 72 號字**，包含＜科別名稱＞、＜崗位號碼＞、＜選手姓名＞等字樣（注意為黑色、72 號，與 114 年的藍色新細明體不同）。

本指南依 114 年做法，解讀為**桌面背景圖上的文字**：用「小畫家」(Paint) 在白底畫布輸入文字、存成 PNG，再設為桌面背景。三行文字示範如下：

```text
科別名稱：資訊科
崗位號碼：01
選手姓名：王小明
```

::: warning 115 實測：小畫家的「設為桌面背景」登出後會被還原，要改用「設定」套用
2026-12-25 於 NB-01（英文版 Windows 11、未輸入產品金鑰，屬**未啟用**狀態）實測兩種套用方式：

- **小畫家 File → Set as desktop background → Fill**：套用當下桌面正確，但登出再以 `IT02` 登入後就會變回 Windows 11 預設桌布（登錄檔與佈景主題檢查細節見下方實測紀錄）。
- **Settings → Personalization → Background → Browse photos**（見下方步驟 6–9）：**登出再登入與重開機後桌布都還在**。

**推測**原因：小畫家只改桌布、未更新佈景主題，登入時 Windows 重新套用原本的 `aero.theme`（主題內的桌布為預設圖 `img0.jpg`）而覆蓋桌布；改從「設定」選圖會另存 `Custom.theme`，因此會保留。至於登入時為何會重新套用主題，目前**沒有查明**。

補充：Windows 未啟用時，「設定」的 **Personalization** 與 **Background** 頁**沒有變灰**，也沒有跳出要求啟用的訊息，不妨礙步驟 6–9 操作；未啟用是否為重新套用主題的原因，未驗證。
:::

### 先備條件：英文版 Windows 要先處理字型與系統語系（115 實測）

繁體中文版 Windows 內建標楷體，且系統語系原本就是中文（台灣），預期可直接跳過這段（未實測）。115 實驗室的 NB-01 為英文版 Windows 11，以下兩步**都完成後**，小畫家才能以標楷體正確顯示中文：

**步驟 A：為所有使用者安裝 `kaiu.ttf`。** 找到標楷體字型檔 `kaiu.ttf`（115 實驗室重播時全新 NB-01 桌面沒有此檔，可從 Host-01 的 `C:\Windows\Fonts\kaiu.ttf` 以 `TYAI\Administrator` 經 `\\139.223.1.1\C$` 複製到 NB-01 桌面；考場請事先準備），按右鍵 → **Show more options** → **Install for all users** → UAC 輸入 `TYAI\Administrator`/`Skills@2026`。安裝完成後，字型檔會位於 `C:\Windows\Fonts\kaiu.ttf`。

::: warning 只按「Install」不夠
一開始若只點一般的 **Install**（僅裝給目前使用者，位置在 `%LOCALAPPDATA%\Microsoft\Windows\Fonts`），小畫家選 `DFKai-SB` 後中文仍會以黑體類替代字型顯示。改用 **Install for all users** 後，`01` 會變成楷體西文字形，但**中文字仍是替代字型**，還必須繼續完成步驟 B。
:::

**步驟 B：把系統語系改成中文（台灣）並重開機。**
- 按 `Win + R` 輸入 `intl.cpl` → 切到 **Administrative** 索引標籤 → 按 **Change system locale...** → UAC 輸入系統管理員帳密。
- 在 **Current system locale** 改選 **Chinese (Traditional, Taiwan)** → **OK**；出現 `System locale change will not take full effect until Windows is restarted.` 提示後點 **Restart now**，重開機完成再以 `IT02` 登入。

### 用小畫家製作並套用桌布（115 實測）

**步驟 1：** 按 `Win + R` 輸入 `mspaint` → Enter。115 重播時全新安裝的 Windows 11 小畫家視窗最大化後，新畫布預設仍為 `614 × 460px`（115 實測為 `1024 × 768px`）；請按 **Home → Resize** → 選 **Pixels** → 取消勾選 **Maintain aspect ratio** → **Horizontal** 輸入 `1024`、**Vertical** 輸入 `768` → **OK**，使畫布等於 NB-01 的螢幕解析度（若實體筆電解析度不同，請先從 **Home → Resize** 調整為螢幕大小，避免「填滿」時文字被裁切；未實測）。

**步驟 2：** 在 **Home** 索引標籤 → **Tools** 群組點選 **A**（Text），在畫布左上方按住滑鼠左鍵往右下拖曳，拉出足以容納三行 72 號字的文字方塊（例如拖到 `x ≈ 950px`），畫面會出現 **Text** 索引標籤。只點一下會產生很窄的文字方塊，72 號字會逐字換行。

**步驟 3：** 切到 **Text** 索引標籤 → 按 **Font** 字型清單下拉箭頭 → 捲到清單最底部，點選中文名稱 **標楷體**（見下圖）。字型大小選 **72**，**Color 1** 選黑色。

![字型下拉清單最底部的「標楷體」](/img/nb-16-paint-font-list.png)

::: tip 字型名稱顯示為中文「標楷體」
系統語系改為中文後，清單裡的字型名稱會顯示為中文「標楷體」。若直接在字型框輸入 `DFKai-SB` 會被改回原字型，務必從下拉清單點選。
:::

**步驟 4：** 在文字方塊輸入三行文字。英文版系統先按 `Win + 空白鍵` 確認可切換中文輸入法；若沒有，可在 Host-01 用記事本打好三行文字，存成 UTF-8 文字檔移到 NB-01，再複製貼上。確認字型框為 **標楷體**、**72**，且畫布呈現楷書筆畫（見下圖）；若字形是粗細一致的黑體，代表系統仍套用替代字型，請回頭檢查先備條件。

![Text 索引標籤：標楷體、72、黑色，三行楷書文字](/img/nb-17-paint-dfkai-72.png)

**步驟 5：** 在文字方塊外點一下，讓文字固定到畫布上。接著點 **File** → **Save**，在 **Save As** 對話框左側選 **Pictures**、**File name** 輸入 `nb-wall`、**Save as type** 維持 **PNG** → 按 **Save**。
- 存檔後確認「圖片」資料夾有 `nb-wall.png`。後面截圖中的 `NB-WALL` 是同一個檔案。

**步驟 6：** 用「設定」套用桌布（**不要用**小畫家的 **Set as desktop background**，原因見本節開頭）。按 `Win + I` 開啟 **Settings** → 左側選 **Personalization** → 右側點 **Background**（重播時預設視窗先顯示佈景主題縮圖，需向下捲動才看到 **Background**，進入後再向下捲動才看到 **Browse photos**）。確認 **Personalize your background** 為 **Picture**，接著在 **Choose a photo** 按 **Browse photos**（見下圖）。

![Settings → Personalization → Background：Picture、Browse photos、Fill](/img/nb-21-settings-background.png)

**步驟 7：** **Open** 對話框開啟於 **Pictures** 時，點選 **NB-WALL** → 按 **Choose picture**（見下圖）。

![Open 對話框：Pictures 裡的 NB-WALL 與 Choose picture](/img/nb-22-browse-photos.png)

**步驟 8：** 確認上方預覽與 **Recent images** 第一張已更新為三行文字，且 **Choose a fit for your desktop image** 為 **Fill**（115 實測預設已是 **Fill**，未另行修改，見下圖）。

![預覽變成三行黑色標楷體，Choose a fit 為 Fill](/img/nb-23-background-applied.png)

::: warning 桌布只對目前登入的帳號有效
上述做法只會改變當時登入帳號（本例為 `IT02`）的桌面。評審若改用 `NBuser`、`Administrator` 或其他網域帳號登入，會看到預設桌布。舉手前請用可能被檢查的帳號各登入一次，依步驟 6–8 設定；圖片要放在這些帳號都讀得到的位置，例如 `C:\Users\Public\Pictures`（其他帳號的做法未實測）。
:::

**步驟 9：** 驗證桌布會保留：按 `Win + X` → **Shut down or sign out** → **Sign out**，再以 `IT02`/`IT2026@` 登入確認桌布還在。接著再重新開機並登入一次，確認桌布仍然保留（見下圖）。
- **115 實測補充**：本輪重開機是在 `cmd` 執行 `shutdown /r /t 0`，改用開始功能表的 **Power → Restart** 應有相同結果（未實測）。

![NB-01 重開機後以 IT02 登入，桌布仍是三行黑色標楷體，File Explorer 自動開啟](/img/nb-24-after-restart.png)

::: tip 文字不要貼齊左上角
桌面左上角的 Recycle Bin、Microsoft Edge 等圖示，以及登入後自動開啟的 File Explorer，都會遮住部分文字（如上圖）。步驟 2 點畫布時可以往右、往下留一點空間，或把文字擺在畫面中央（未實測）。
:::

::: details 115 實測紀錄：用小畫家「Set as desktop background」會在登出後被還原
存檔後在小畫家點 **File** → **Set as desktop background** → **Fill**，按 `Win + D` 檢視桌面當下會正確顯示三行文字：

![小畫家 File → Set as desktop background → Fill/Tile/Center](/img/nb-18-paint-set-background.png)

![套用當下桌面顯示三行黑色標楷體 72 號字](/img/nb-19-desktop-wallpaper.png)

但執行 `Win + X` → **Shut down or sign out** → **Sign out** 再以 `IT02` 登入後，桌布就會變回 Windows 11 預設圖（等待約 3 分鐘後仍是預設圖）：

![重新登入後桌布變回 Windows 11 預設圖](/img/nb-20-relogin-default-wallpaper.png)

**115 登錄與系統狀態實測紀錄（2026-12-25，NB-01）**：
- **啟用狀態**：`slmgr /dli` 顯示 `License Status: Notification`、`Notification Reason: 0xC004F034`（未啟用）。
- **小畫家套用後重登的登錄狀態**：`HKCU\Control Panel\Desktop` 的 `Wallpaper` 已變回 `C:\Windows\web\wallpaper\Windows\img0.jpg`；桌布歷史 `BackgroundHistoryPath0` 是 `img0.jpg`、`BackgroundHistoryPath1` 才是 `nb-wall.png`（表示登入時桌布被改回預設，並非當初沒寫入）；佈景主題 `CurrentTheme` 仍是 `C:\Windows\resources\Themes\aero.theme`。
- **原則與設定檔確認**：`gpresult /r /scope user` 只套用 `Default Domain Policy`（沒有桌布原則），使用者設定檔為本機設定檔 `C:\Users\IT02`，並非漫遊設定檔。
- **改用「設定」套用後的登錄狀態**：`Wallpaper` 為 `C:\Users\IT02\Pictures\NB-WALL.png`，`CurrentTheme` 變為 `C:\Users\IT02\AppData\Local\Microsoft\Windows\Themes\Custom.theme`。
:::

::: info 其他做法（115 未實測）
因步驟 6–9 第一次就成功，以下做法未在 115 實驗室測試：
- 在 File Explorer 對 `nb-wall.png` 按右鍵 → **Set as desktop background**。
- 透過本機群組原則（`gpedit.msc`）設定 **User Configuration → Administrative Templates → Desktop → Desktop → Desktop Wallpaper**。
:::

::: details 指令做法（選用，115 未實測）：用 PowerShell 繪製並套用桌布
**推測**：下列指令只修改登錄值、未更新佈景主題，可能和小畫家一樣在登出後被還原（未實測）。若採用指令做法，套用後務必登出再登入確認；如被還原，請改用步驟 6–9。

字型名稱寫錯時 .NET 會換成其他字型且不會報錯，先確認系統有 `DFKai-SB` 或 `標楷體`：

```powershell
Add-Type -AssemblyName System.Drawing
```

```powershell
(New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name } | Select-String -Pattern "Kai|楷"
```

繪製 1024×768 白底黑字圖：

```powershell
$b = New-Object Drawing.Bitmap 1024,768
```

```powershell
$g = [Drawing.Graphics]::FromImage($b)
```

```powershell
$g.Clear([Drawing.Color]::White)
```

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
$y = 254
```

```powershell
$lines = @('科別名稱：資訊科','崗位號碼：01','選手姓名：王小明')
```

```powershell
foreach ($line in $lines) {
  $g.DrawString($line, $f, $br, (New-Object Drawing.PointF 512,$y), $fmt)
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

套用為目前使用者的桌布（填滿）：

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

114 年實測的陷阱：Windows 會快取桌布，覆蓋同名圖片後不會自動更新，要重新選一次該檔。
:::

## 4. OpenOffice：只安裝 Calc 與 Draw（115 實測）

題目要求：安裝 OpenOffice 軟體時**僅能安裝 Calc、Draw**，且**開機時可自動於背景啟動 Calc**（評分說明：「依指定內容安裝OpenOffice軟體並於重開機時自動於背景啟動Calc」）。安裝檔為 Apache OpenOffice Windows 版（官方網站：<https://www.openoffice.org/download/>）。

::: details 115 實測摘要（2026-12-25～27，NB-01 虛擬機）
- **安裝**：以 GUI 自訂安裝 OpenOffice 4.1.17（zh-TW），程式模塊只保留 **Calc、Draw**。開始功能表資料夾會有 3 個捷徑：`OpenOffice Calc`、`OpenOffice Draw`，以及安裝程式一定會建立的 `OpenOffice`（啟動中心）。
- **背景啟動**：在「所有使用者」的啟動資料夾放置 Calc 捷徑，目標加上獨立設定檔參數 `-nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc`。
  - 2026-12-26 以 GUI 重做參數並重開機驗證：無論**重開機後登入**或**登出再登入**，桌面都沒有 Calc 視窗，`scalc.exe`、`soffice.exe`、`soffice.bin` 均在背景執行（`MainWindowHandle=0`），`C:\Users\IT02\AppData\Roaming\OpenOffice\bgcalc` 隨之建立，工作管理員 **Details** 也看得到這三個程序。
- **手動開啟（實測）**：背景執行時，從開始功能表搜尋 `OpenOffice Calc` → Enter 可正常開出視窗，在檔案總管桌面資料夾對 `test.ods` 連按兩下也會開啟 `test.ods - OpenOffice Calc` 視窗；關閉後背景三個程序仍在（2026-12-26 實測，細節見 4.2）。只有舊版共用預設設定檔的 `-nofirststartwizard -invisible` 才會吸收手動開啟而不開視窗（見 4.2「之前測過的方法與結果」）。
- **其他帳號（2026-12-26/27 實測）**：本機 `NBuser` 與從未登入過 NB-01 的網域 `IT03` 首次登入後，背景 Calc 都以 `bgcalc` 設定檔啟動（無視窗、`MainWindowHandle=0`）。首次手動開啟 Calc 會跳出第一次啟動精靈，按 **繼續(N) >>** → **完成(F)**（預設值）即可開出空白試算表（見 4.2）。
- **其他方法（115 實測）**：把顯示加寬到 1280×800／1440×900 後，只加 `-nofirststartwizard`、Run Minimized 的捷徑仍會讓 Calc 最大化顯示在前景；勾選 OpenOffice「快速啟動」後重開機，只有 `-quickstart` 的 Office 常駐程序，沒有 Calc 程序或視窗（見 4.2「之前測過的方法與結果」）。
:::

安裝檔來源（考場請以現場提供的媒體為準）：
- 115 實驗室使用官方 **Apache OpenOffice 4.1.17（zh-TW）** `Apache_OpenOffice_4.1.17_Win_x86_install_zh-TW.exe`（<https://downloads.apache.org/openoffice/4.1.17/binaries/zh-TW/>）。
- 2026-12-22 驗證 SHA-256 `883ebb9f19c62da0a8908626942fe416cd05950fee44e5378b6ee972d5c351ae` 與官方 `.sha256` 相符，`.asc` 簽章以 Apache `KEYS` 驗證為 `Good signature`。

### 4.1 安裝（自訂安裝只選 Calc、Draw）（115 實測）

**步驟 1：** 用檔案總管開啟安裝媒體，對 `Apache_OpenOffice_4.1.17_Win_x86_install_zh-TW.exe` 連按兩下。
- 以網域一般使用者（本實測為 `IT02`）登入時，**User Account Control** 會要求輸入管理員帳密（顯示 **Apache OpenOffice Installer**、**Verified publisher: The Apache Software Foundation**）。
- 輸入 `Administrator`／`Skills@2026`（確認下方顯示 **Domain: TYAI**）→ 按 **Yes**（見下圖）。

![UAC：Apache OpenOffice Installer，輸入管理員帳密](/img/nb-25-oo-uac.png)

**步驟 2：** 先會跳出 **OpenOffice 4.1.17 安裝準備** 視窗，將安裝檔解壓縮。115 實測（英文版 Windows，系統語系已改中文）此視窗內文大多顯示成方塊亂碼，但按鈕位置正常：

- 第一頁：點右下的 **(N) >** 鈕（前方字樣為亂碼，推測為「下一步」）。
- 第二頁：顯示解壓縮目的資料夾（以 Administrator 執行時會指向該帳號桌面，畫面為 `…strator.TYAI\Desktop\OpenOffice 4.1.17 (zh-TW) Installation Files`），點右下三顆按鈕的**中間那一顆**（畫面只看得出 **(U)**，前方字樣為亂碼，推測為「解壓縮」，見下圖）。

![安裝準備第二頁：目的資料夾與 Nullsoft Install System v3.11，按鈕字樣為亂碼](/img/nb-26-oo-unpack.png)

**步驟 3：** 解壓縮完成後會自動開啟 **OpenOffice 4.1.17 - 安裝精靈**，畫面顯示 **歡迎使用 OpenOffice 4.1.17 安裝精靈**（此時中文正常顯示）→ 按 **下一步(N) >**（見下圖）。

![安裝精靈歡迎頁](/img/nb-27-oo-welcome.png)

**步驟 4：** 在 **使用者資訊** 頁中，**使用者名稱(U)** 會預先填入（115 實測為 `NBuser`）、**組織(O)** 維持空白，**此應用程式的使用者** 維持 **使用本機的任何人(A)（所有使用者）** → 按 **下一步(N) >**。（115 實測未出現授權合約頁。）

**步驟 5：** 在 **安裝類型** 頁中，預設為 **一般(T)**，改選 **自訂(S)** → 按 **下一步(N) >**（見下圖）。

![安裝類型：選自訂(S)](/img/nb-28-oo-custom.png)

**步驟 6：** 進入 **自訂安裝** 畫面（**安裝到** `C:\Program Files (x86)\OpenOffice 4\`），**OpenOffice 程式模塊** 底下的 Writer、Calc、Draw、Impress、Base、Math 預設都會安裝（顯示硬碟圖示）。點選 **OpenOffice Writer** 左邊的硬碟圖示，在選單三項（**將在本機硬碟上安裝此功能。**、**此功能及所有子功能將會安裝在本機硬碟上。**、**無法使用此功能。**）中點選 **無法使用此功能。**（見下圖）。

![Writer 的圖示選單：無法使用此功能。](/img/nb-29-oo-menu.png)

**步驟 7：** 對 **OpenOffice Impress**、**OpenOffice Base**、**OpenOffice Math** 重複相同操作，各自點選圖示 → **無法使用此功能。**。完成後應只剩 **OpenOffice Calc** 與 **OpenOffice Draw** 為硬碟圖示，其餘四項均為紅色 **X**（見下圖）。

![程式模塊只剩 Calc、Draw 會安裝](/img/nb-30-oo-calc-draw-only.png)

**步驟 8：** 往下捲可展開 **可選程式元件**，包含 **字典**、**圖形篩選器**、**XSLT 事例篩選器**、**Python-UNO Bridge**、**線上更新**、**ActiveX 控制項**（預設就是 X）、**Windows Explorer Extension**、**快速啟動**（見下圖）。
- 這些屬於共用元件，並非 Calc、Draw 以外的應用程式，115 實測**維持預設**。若想連這些都不裝，也可將 **可選程式元件** 設為 **無法使用此功能。**（未實測）。接著按 **下一步(N) >**。

![可選程式元件的預設狀態](/img/nb-31-oo-optional.png)

**步驟 9：** 在 **檔案類型** 頁中，因 Writer、Impress 未安裝，**Microsoft Word 檔案(M)** 與 **Microsoft PowerPoint 簡報(W)** 會呈灰色無法勾選，**Microsoft Excel 試算表(E)** 預設已勾選。此頁與題目無關，115 實測維持預設 → 按 **下一步(N) >**。

**步驟 10：** 在 **已準備好安裝程式** 頁中，取消勾選 **在桌面上建立啟動連結**（避免桌面多出 OpenOffice 圖示）→ 按 **安裝(I)**（見下圖）。安裝完成出現 **安裝完成**（安裝精靈已成功地安裝了 OpenOffice 4.1.17。）後按 **完成(F)**。

![已準備好安裝程式：取消桌面啟動連結後按安裝](/img/nb-32-oo-ready.png)

**步驟 11：** 驗證僅安裝了 Calc 與 Draw：按 `Win + R` 輸入 `C:\ProgramData\Microsoft\Windows\Start Menu\Programs\OpenOffice 4.1.17` → Enter。
- 資料夾內應只有 **OpenOffice Calc**、**OpenOffice Draw**、**OpenOffice** 三個捷徑（見下圖）。
- **OpenOffice** 是啟動中心，在功能樹裡沒有選項可以取消（靜態查證：屬於一定安裝的核心元件），並非多裝的模組；只要沒有 Writer、Impress、Base、Math 即符合題意。

![開始功能表資料夾：OpenOffice Calc、OpenOffice Draw、OpenOffice](/img/nb-33-oo-startmenu-folder.png)

::: details 指令做法（選用，未實測）
確認程式資料夾裡有 `scalc.exe`、`sdraw.exe`，沒有 `swriter.exe`、`simpress.exe`、`sbase.exe`、`smath.exe`：

```powershell
Get-ChildItem 'C:\Program Files (x86)\OpenOffice 4\program' -Filter 's*.exe' | Select-Object Name
```

靜默安裝（先用 7-Zip 把安裝檔解壓縮，得到 `openoffice4117.msi`；以系統管理員身分執行；`SETUP_USED=1` 依 MSI 啟動條件推導）：

```bat
msiexec /i openoffice4117.msi SETUP_USED=1 ADDLOCAL=ALL REMOVE=gm_p_Wrt,gm_p_Impress,gm_p_Base,gm_p_Math CREATEDESKTOPLINK=0 /qn /norestart
```
:::

### 4.2 開機自動於背景啟動 Calc（115 實測）

評分說明要求「重開機時自動於背景啟動 Calc」。本指南解讀為**重開機並登入後，Calc 自動執行，桌面不出現 Calc 視窗**。評審可用工作管理員或 `tasklist` 確認處理程序。「啟動」資料夾要等使用者登入後才會執行。

::: warning 不要直接複製開始功能表裡的捷徑
開始功能表的 **OpenOffice Calc** 是 Windows Installer 廣告捷徑，複製後的 Properties 沒有 **Shortcut** 索引標籤，無法修改 Target 與 Run（2026-12-29 實測）。請照步驟 1 自己建立捷徑。
:::

**步驟 1：在桌面建立捷徑**（2026-12-29 以 `IT02` 實測）

1. 在桌面空白處按右鍵 → **New → Shortcut**。（Startup 資料夾裡的 **New** 子選單只有 **Folder**，所以要先在桌面建立。）
2. 在 **Create Shortcut** 精靈的 **Type the location of the item:** 輸入 `"C:\Program Files (x86)\OpenOffice 4\program\scalc.exe"` → **Next**。
3. 在 **What would you like to name the shortcut?** 輸入 `OpenOffice Calc` → **Finish**。

**步驟 2：把捷徑複製到 Startup 資料夾**

- 選取桌面上的 **OpenOffice Calc** → 按 `Ctrl + C`（**要用複製，不要用 `Ctrl + X` 剪下**，原因見下方說明）。
- 按 `Win + R` 輸入 `shell:common startup` → Enter，開啟所有使用者的 **Startup** 資料夾（`C:\ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp`，預設為空）→ 按 `Ctrl + V`。
- 跳出 **Destination Folder Access Denied** 時按 **Continue** → 在 UAC（**File Operation**）輸入 `Administrator`／`Skills@2026` → 按 **Yes**（見下圖）。
- 貼上後，刪除桌面上原本的捷徑。

![放進 Startup 時要求管理員權限](/img/nb-34-startup-copy-denied.png)

::: warning 為什麼不能用剪下？
「剪下」會讓檔案保留桌面原本的權限，只有建立捷徑的帳號和系統管理員讀得到，其他帳號登入時就不會啟動 Calc。「複製」出來的捷徑會套用 Startup 資料夾的權限，所有帳號都能讀取。115 兩種都實測過：剪下時只有 `IT02` 會啟動；改用複製後，`IT02`、`IT07`、`IT08` 和第一次登入的 `IT09` 都會啟動。
:::

**步驟 3：修改 Target 與 Run**

在 **Startup** 資料夾對 **OpenOffice Calc** 按右鍵 → **Properties**（或選取後按 `Alt + Enter`）→ 切到 **Shortcut** 索引標籤修改兩處：

- **Target**：原值為 `"C:\Program Files (x86)\OpenOffice 4\program\scalc.exe"`。按 `End` 移到尾端，空一格後貼上這串參數：

  ```text
  -nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc
  ```

  - 所有參數均為**單一減號**。
  - `$SYSUSERCONFIG` 照字面輸入，OpenOffice 會自動展開為登入者的 `C:\Users\<帳號>\AppData\Roaming`，背景設定檔就會建在 `...\Roaming\OpenOffice\bgcalc`。
  - `-invisible` 讓背景實例不顯示視窗；`-nofirststartwizard` 略過第一次啟動精靈；`-norestore` 略過文件回復（加與不加的差異未對照實測）。
- **Run**：從 **Normal window** 改為 **Minimized**。這個設定搭配 `-invisible` 已實測可正常在背景啟動。加上 `-invisible` 後，未單獨實測 **Run** 對視窗的影響。

修改完按 **OK** → 出現 **Access Denied**（You will need to provide administrator permission to change these settings.）按 **Continue** → 在 UAC（畫面顯示 **Domain: TYAI**）輸入 `Administrator`／`Skills@2026` → 按 **Yes**。

![捷徑內容：Target 尾端加上獨立設定檔與背景參數，Run 為 Minimized](/img/nb-35-startup-shortcut-props.png)

- 圖中 **Start in** 為空，是因為實測前先用指令重設過捷徑；以步驟 1 的 **New → Shortcut** 建立的一般捷徑，**Start in** 會是 `"C:\Program Files (x86)\OpenOffice 4\program"`，維持原樣即可。

::: details 為什麼要分開設定檔？如何對照上圖的 Target？
實測發現，若背景 Calc 沿用預設設定檔，之後手動開啟 Calc 時就看不到視窗。推測原因是 OpenOffice 每個設定檔只允許一個實例，導致手動開啟的要求被轉交給隱形背景實例；改用 `-env:UserInstallation=...` 讓背景實例使用獨立設定檔後，手動開啟就能正常出現視窗（實測）。

- **115 實測**：2026-12-26 於此對話框手動輸入並存檔，讀回確認參數逐字正確。
- **115 實測說明（上圖）**：2026-12-26 以 GUI 在 Properties 對話框輸入 `-nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc`（圖左為對話框，右側為同一 Target 欄不同捲動位置，合起來為完整 Target）。
:::

**步驟 4：重新開機並登入**

按 `Win + X` → **Shut down or sign out** → **Restart**，再以網域帳號登入（本實測為 `IT02`）。登入後桌面應**沒有** Calc 視窗，工作列也**沒有** Calc 圖示（2026-12-26 實測，並以 `LastBootUpTime` 確認確實重開機）。

::: tip 評分前要先登入
「啟動」資料夾在使用者登入後才會執行。重開機後若停在鎖定畫面，還看不到任何 Calc 處理程序。
:::

**步驟 5：驗證背景執行**

按 `Win + R` 輸入 `cmd` → Enter，在命令提示字元列出處理程序：

```bat
tasklist /v | findstr /i "soffice scalc"
```

再檢查背景 Calc 的完整參數：

```bat
wmic process where name="scalc.exe" get commandline
```

**115 實測結果（2026-12-26 以 GUI 重做，重開機後以 `IT02` 登入，見下圖）**：
- `tasklist /v` 列出 `scalc.exe`、`soffice.exe`、`soffice.bin` 三個處理程序，使用者為 `TYAI\IT02`，`soffice.bin` 視窗標題為 `VCL ImplGetDefaultWindow`（另以 PowerShell 確認 `MainWindowHandle=0`，代表沒有視窗）。
- `wmic` 輸出的 `scalc.exe` 命令列包含 `-nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc`。
- `C:\Users\IT02\AppData\Roaming\OpenOffice\bgcalc` 已自動建立（內含 `user`、`.lock`，預設設定檔 `4` 資料夾仍在）。

![重開機登入後 tasklist 與 wmic：scalc.exe、soffice.exe、soffice.bin 在背景執行，命令列含新參數（2026-12-26 GUI 重做）](/img/nb-60-tasklist-bgcalc.png)

**向評審展示：** 按 `Ctrl + Shift + Esc` 開啟工作管理員（精簡檢視請先點 **More details**）：
- **Details** 索引標籤：可看到 `scalc.exe`、`soffice.exe`、`soffice.bin` 與使用者 `IT02`（見下圖）。
- **Processes** 索引標籤 → **Background processes**：會列出 `OpenOffice Calc (32 bit)` 與兩個 `OpenOffice 4.1.17 (32 bit)`（見下圖）。

![工作管理員 Details：scalc.exe、soffice.exe、soffice.bin 在背景執行，使用者 IT02（2026-12-26 重開機後）](/img/nb-61-taskmanager-details.png)

![工作管理員 Processes → Background processes：OpenOffice Calc (32 bit) 與兩個 OpenOffice 4.1.17 (32 bit)](/img/nb-62-taskmanager-processes.png)

::: tip 首次手動開啟 Calc
- **2026-12-29 重播補充**：從零建置、尚未有預設設定檔 `4` 的 `IT02`，背景 Calc 執行中第一次手動開啟 Calc 也會先出現 **歡迎使用 OpenOffice 4.1.17** 第一次啟動精靈；按 **繼續(N) >>** → **完成(F)**（預設值）後即可開出 `無標題 1 - OpenOffice Calc` 並建立預設設定檔 `4`。考場任何帳號第一次手動開啟都比照處理。
- **考場提醒**：若評分時會用其他帳號登入 NB-01，請在**舉手前**先以該帳號手動開一次 Calc，按完第一次啟動精靈再關閉視窗，並確認背景程序仍在。舉手後不可再改設定。115 實測過 `NBuser`、`IT03` 與 `IT02` 首次開啟，其餘帳號與「先開好」的做法未實測。
:::

::: details 登出再登入與手動開啟 Calc、.ods（2026-12-26 實測）

**登出再登入實測：** 以 `shutdown /l` 登出再以 `IT02` 登入，三個程序會以新編號重新啟動，`soffice.bin` 同樣沒有視窗（下圖攝於 2026-12-26 上午，當時捷徑由 PowerShell 寫入同一組參數；改用 GUI 輸入後亦登出再登入測過一次，以 PowerShell 確認三個程序在背景，未另外截圖）。

![登出再登入後 tasklist：scalc.exe、soffice.exe、soffice.bin 在背景，視窗標題 VCL ImplGetDefaultWindow](/img/nb-59-tasklist-bgcalc-signout.png)

改用獨立設定檔後，背景 Calc 執行中時手動開啟**仍會正常出現視窗**（實測環境：NB-01、`IT02`）：
- **開始功能表**：搜尋 `OpenOffice Calc` → Enter，搜尋視窗出現後約 8 秒開出 `無標題 1 - OpenOffice Calc` 視窗（見下方截圖），並另外啟動一組 `scalc.exe`、`soffice.exe`、`soffice.bin`，原本的背景程序仍在執行。（測於 2026-12-26 上午，參數相同，當時捷徑以 PowerShell 寫入。）
- **連按兩下 `.ods`**：改用 GUI 輸入參數並重開機後，在檔案總管桌面資料夾對 `test.ods`（由內建範本 `pool.ots` 複製）**連按兩下**，成功開啟 `test.ods - OpenOffice Calc` 視窗。
- 兩次關閉視窗後，背景的 `soffice.bin` 都維持原本的程序且沒有視窗（PowerShell 確認 `MainWindowHandle=0`）。

![背景實例（獨立設定檔）執行中，從開始功能表開 Calc 會出現一般視窗](/img/nb-58-calc-window-with-bg-profile.png)
:::

::: details 其他帳號首次登入與啟動精靈（2026-12-26/27 實測）
先前只測過預設設定檔已存在的 `IT02`。2026-12-26/27 補測以下兩個帳號，結果相同：
- 本機 `.\NBuser`（密碼 `Skills2026@`；Windows 使用者設定檔資料夾已存在，但 `AppData\Roaming\OpenOffice` 下只有背景建立的 `bgcalc`、沒有預設 `4`）
- 從未登入過 NB-01 的網域帳號 `IT03`（密碼 `IT2026@`）

實測觀察：
- **首次登入**：桌面沒有 Calc 視窗、工作列沒有 Calc 圖示。以 PowerShell 查詢 `Win32_Process` 與 `Get-Process`，`scalc.exe`、`soffice.exe`、`soffice.bin` 都在背景執行（`MainWindowHandle=0`、無視窗標題），且已建立 `C:\Users\<帳號>\AppData\Roaming\OpenOffice\bgcalc`，預設設定檔 `4` 尚未建立。
- **首次手動開啟**：從開始功能表搜尋 `OpenOffice Calc` → Enter，會先跳出 **歡迎使用 OpenOffice 4.1.17** 第一次啟動精靈（左側步驟為 `1. 歡迎使用`、`2. 使用者名稱`，見下圖）。
  - 按 **繼續(N) >>** 進入「使用者名稱」頁（**名字(F)**、**姓氏(L)**、**縮寫(I)** 留空），再按 **完成(F)** 使用預設值，即可開出 `無標題 1 - OpenOffice Calc` 空白試算表並建立 `C:\Users\<帳號>\AppData\Roaming\OpenOffice\4`。關閉 Calc 後原本的背景程序仍在（PID 不變、`MainWindowHandle=0`）。
- **切回 `IT02`**：登出後改以 `IT02` 登入，背景 Calc 仍正常啟動（`scalc.exe`、`soffice.exe`、`soffice.bin` 在背景且無視窗）。

![第一次以此帳號手動開 Calc：出現「歡迎使用 OpenOffice 4.1.17」第一次啟動精靈（本機 NBuser，2026-12-26/27 實測）](/img/nb-63-firststart-wizard.png)
:::

::: details 之前測過的方法與結果（115 實測觀察）
**1. 舊做法 `-nofirststartwizard -invisible`（未分開設定檔，2026-12-25）**
- 舊捷徑在背景執行時，無論是 `Win + R` 執行 `"C:\Program Files (x86)\OpenOffice 4\program\scalc.exe"`（等待 45 秒）、開始功能表搜尋 `OpenOffice Calc` 按 Enter（等待 65 秒），或在檔案總管連按兩下新的 `.ods` 檔（以 `pool.ots` 複製成 `test.ods`，等待 65 秒），都**不會出現視窗**。
- 操作前後以 `tasklist /v` 檢查，`scalc.exe`、`soffice.exe`、`soffice.bin` 的程序編號與 `soffice.bin` 視窗標題（`VCL ImplGetDefaultWindow`）完全相同。這正是改用 `-env:UserInstallation=...` 獨立設定檔的原因。

**2. 只設 Run 為 Minimized、不加參數**
- 重開機登入後（`IT02` 第一次執行 OpenOffice），工作列最小化的視窗縮圖標題是 `□□□□ OpenOffice 4.1.17`（前四字為亂碼），內容只有 OpenOffice 圖示，並非試算表（見下方「只設 Minimized」圖）。
- 判斷為第一次啟動精靈（加上 `-nofirststartwizard` 後即不再出現）。每個帳號第一次執行 OpenOffice 都會出現此精靈，因此必須加 `-nofirststartwizard`。

**3. Minimized 加 `-nofirststartwizard`（螢幕 1024×768）**
- 登出再登入後開出 `無標題 1 - OpenOffice Calc` 空白試算表，但視窗**最大化在前景**，捷徑的 Minimized 沒有作用（見下方「加 -nofirststartwizard」圖）。當時推測是 OpenOffice 在螢幕寬度 1024 以下強制最大化。

**4. 加寬螢幕重測（2026-12-26，lab-only，僅在 VirtualBox 實驗機）**
- 為排除 1024×768 限制，把虛擬機的螢幕改成 `1280×800` 與 `1440×900` 再測。
- 在 1440×900（推測比一般筆電常見的 1366 寬更寬）重開機以 `IT02` 登入，Startup 捷徑只加 `-nofirststartwizard`、Run 設 Minimized（`style=7`），結果 `soffice.bin` 的視窗 `無標題 1 - OpenOffice Calc` 依然**最大化在前景**（`IsIconic=False`，見下方「1440×900 重測」圖；主機端截圖只擷取到 1440×900 畫面的左上 1024×768）。
- **結論（事實）**：**Run Minimized 在上述各種寬度都不會讓 Calc 最小化**，「寬度大於 1024 就會最小化」並不成立。此法僅於 VirtualBox 改顯示測試，未在實體筆電（≥1366）驗證；測試完已將 NB-01 顯示還原為 1024×768。

**5. OpenOffice 快速啟動（Quickstarter）測試（2026-12-26，115 實測）**
- **做法**：於 **工具(T)** → **選項** → **OpenOffice** → **記憶體** 勾選 **系統啟動時載入 OpenOffice(G)**（見下方「選項 → 記憶體」圖；推測此選項來自安裝時預設勾選的 **快速啟動** 元件）。
- **重開機結果**：以 `IT02` 登入後桌面沒有 Calc 視窗（見下方「勾選快速啟動重開機」圖）；`C:\Users\IT02\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup` 出現安裝程式建立的 `OpenOffice 4.1.17.lnk`，而 `C:\ProgramData\...\StartUp` 為空。
  - `tasklist` 只看得到 `soffice.exe`、`soffice.bin`（命令列皆為 `-quickstart`，`soffice.bin` 視窗標題 `OpenOffice 4.1.17`），**沒有 `scalc.exe`，也沒有 Calc 文件視窗**。
- **手動開啟**：此時從開始功能表搜尋 `OpenOffice Calc` 按 Enter 可正常開啟空白試算表（第一次因先前測試有未存檔文件遭重開機，先跳出「OpenOffice 文件回復」，選 **啟動回復** → **下一步** 後即可使用；推測正常考場不會出現此對話框）。
- **判斷**：快速啟動僅常駐 Office 核心與系統匣圖示，未在開機時啟動 Calc 試算表，嚴格而言**不能算「重開機時自動於背景啟動 Calc」**。它雖可避免手動開 Calc 被背景實例吸收，但不符合題意，因此本指南仍採用 `-nofirststartwizard -norestore -invisible -env:UserInstallation=...`。測試完已取消勾選快速啟動並還原啟動捷徑。

**6. 只加 `-minimized`（無 `-invisible`、預設設定檔）**
- 未實測。網路資料對 `-minimized` 的說法不一致（有的說只影響啟動畫面，有的說會最小化視窗），在 4.1.17 的實際效果未知。

![舊做法 -nofirststartwizard -invisible 重開機登入後 tasklist：scalc.exe、soffice.exe、soffice.bin 在背景執行（2026-12-25 舊方法；新方法見步驟 5 的圖）](/img/nb-36-tasklist-after-restart.png)

![只設 Minimized：工作列縮圖是第一次啟動精靈](/img/nb-37-first-start-wizard-thumb.png)

![加 -nofirststartwizard：1024×768 畫面 Calc 最大化在前景](/img/nb-38-calc-maximized-1024.png)

![NB-01 只有 1024×768 模式，Display resolution 下拉為灰色（原設定；實驗用加寬已還原）](/img/nb-54-display-only-1024.png)

![實驗機以 lab-only 改為 1440×900 重測：只加 -nofirststartwizard、Run Minimized 的捷徑仍讓 Calc 最大化在前景](/img/nb-56-calc-wide-foreground.png)

上圖只截到 1440×900 畫面的左上 1024×768 區域；畫面寬度與視窗未最小化（`IsIconic` 為 False）是透過 PowerShell 讀取確認的。

![OpenOffice 選項 → 記憶體：勾選「系統啟動時載入 OpenOffice(G)」（快速啟動測試）](/img/nb-55-oo-quickstart-option.png)

![勾選快速啟動重開機登入後：桌面沒有 Calc 視窗](/img/nb-57-quickstart-desktop-no-calc.png)
:::

::: details 指令做法（選用；2026-12-29 重播已逐行實測）
可在系統管理員 PowerShell 建立或修改同樣的「所有使用者」啟動捷徑：
- 2026-12-29 重播以提權 PowerShell 逐行執行下列指令，成功建立一般捷徑並經重開機、登出再登入驗證背景啟動；從開始功能表複製的廣告捷徑沒有 Shortcut 索引標籤時，也可直接用此段替換捷徑（見本節步驟 1 前的「不要直接複製開始功能表裡的捷徑」）。
- 非系統管理員的 PowerShell 存檔會失敗（實測 `Unable to save shortcut`）。
- `Arguments` 必須用單引號；若改用雙引號，PowerShell 會把 `$SYSUSERCONFIG` 當成自己的變數替換掉（推論）。

```powershell
$s = New-Object -ComObject WScript.Shell
```

```powershell
$l = $s.CreateShortcut("$([Environment]::GetFolderPath('CommonStartup'))\OpenOffice Calc.lnk")
```

```powershell
$l.TargetPath = 'C:\Program Files (x86)\OpenOffice 4\program\scalc.exe'
```

```powershell
$l.Arguments = '-nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc'
```

```powershell
$l.WindowStyle = 7
```

```powershell
$l.Save()
```

查看背景 Calc 的完整命令列（115 實測 `scalc.exe` 輸出含 `-nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc`）：

```bat
wmic process where name="scalc.exe" get commandline
```
:::

## 5. 瀏覽 `www` 與 `internal` 網站（115 實測）

試題對 NB-xx 的要求有三處：

- 二、6：`https://www.tyai.com.tw` 要讓 NB-xx 也能正常瀏覽，並設為網域內瀏覽器的預設首頁。
- 三、1：`https://internal.tyai.com.tw` 僅能由 WK-xx 使用 root 帳戶登入，**其他電腦無法瀏覽此網頁**。
- 評分表第 6 項第 1 款：以 https 訪問網頁（www、internal），並檢查網頁憑證資訊正確。

因此 NB-01 的預期結果為：`www` 正常顯示且無憑證警告；`internal` 憑證同樣受信任，但伺服器拒絕存取（HTTP 403），看不到站台內容。因 `internal` 由 Fedora-01 提供，測試前請確認 Host-01 與 Fedora-01 皆已開機。

**步驟 1：** 以網域帳號登入 NB-01（本實測為 `IT02`），點選工作列的 **Microsoft Edge**。

**步驟 2：** 第一次開啟 Edge 會經過首次啟動畫面，依序通過即可：
- **Welcome to the new Microsoft Edge**：直接按 Enter（115 實測當時頁面尚未顯示按鈕）。
- **You're in control**（2026-12-29 重播的較新 Edge 版本）：一開始顯示四個功能介紹的輪播頁，按 **Complete setup** 後直接進入 **Let's set up your new tab page**（這個版本未出現 Welcome 頁面）。
- **Let's set up your new tab page**：按 **Confirm**，此時背後分頁已自動開啟 `https://www.tyai.com.tw`（見下圖）。
- **See your favorites, passwords and more on any device**：按 **Continue without signing in**。

![Edge 第一次啟動：新分頁設定按 Confirm，背後分頁已是 www.tyai.com.tw](/img/nb-40-edge-first-run-homepage.png)

**步驟 3：** 精靈結束後，Edge 會自動載入 `https://www.tyai.com.tw`（由 Default Domain Policy 的 Edge 首頁設定套用，見 [登入設定章](/guide/logon)）：畫面置中顯示藍色兩行字 **崗位號碼：01**、**選手姓名：王小明**，網址列顯示鎖頭且沒有憑證警告。

![NB-01 Edge 首頁自動開啟 https://www.tyai.com.tw，藍色置中兩行字、無憑證警告](/img/nb-41-www-homepage.png)

**步驟 4：** 檢查 `www` 的憑證資訊：
- 點網址列鎖頭 → **About www.tyai.com.tw** → **Connection is secure**，確認顯示 `This site has a valid certificate, issued by a trusted authority.`（見下圖）。
- 點面板右上角的憑證圖示開啟 **Certificate** 視窗，於 **General** 索引標籤核對：**Issued to** 為 `www.tyai.com.tw`、**Issued by** 為 `TYAI-Root-CA`（見下圖），確認後按 **OK** 關閉。有效期間依各自簽發日期而定（本實測為 `12/23/2026 to 12/22/2028`）。

![Connection is secure：valid certificate, issued by a trusted authority](/img/nb-42-www-connection-secure.png)

![www 憑證：Issued to www.tyai.com.tw、Issued by TYAI-Root-CA](/img/nb-43-www-certificate.png)

**步驟 5：** 在網址列輸入 `https://internal.tyai.com.tw` → Enter。
- 畫面**不會**跳出登入視窗，也沒有憑證警告，而是顯示藍底的 **Fedora Webserver Test Page**（見下圖）。也可能只顯示白底的 **Forbidden**（`You don't have permission to access this resource.`，2027-01-01 實測）。兩種畫面都代表網站以 HTTP 403 拒絕。
- 這是 Fedora 將 403 錯誤頁導向的預設測試頁（`welcome.conf`），並非站台內容，代表 NB-01 已被 `Require ip 172.16.1.220` 擋下，符合「其他電腦無法瀏覽」。切勿為了在 NB-01 看到頁面而放寬來源 IP 限制。

![NB-01 開 https://internal.tyai.com.tw：無登入視窗、無憑證警告，顯示 Fedora Webserver Test Page（HTTP 403）](/img/nb-44-internal-test-page.png)

**步驟 6：** 比照步驟 4 檢查 `internal` 憑證：確認 **Issued to** 為 `internal.tyai.com.tw`、**Issued by** 為 `TYAI-Root-CA`（本實測有效期間 `12/24/2026 to 12/23/2028`）。

![internal 憑證：Issued to internal.tyai.com.tw、Issued by TYAI-Root-CA](/img/nb-45-internal-certificate.png)

::: warning 看到 Fedora 測試頁不是失敗
`internal` 在 NB-01 上顯示藍底測試頁才是正確結果。若要進一步確認 HTTP 狀態碼，執行下方 `curl.exe` 看到 `403 Forbidden` 即可；若反而跳出登入視窗或顯示站台內容，代表 Fedora-01 的來源 IP 限制未生效（見 [Fedora 章](/guide/linux) 第 4 節）。
:::

::: details 指令做法（選用，115 已在 NB-01 執行）
在命令提示字元逐行執行（見下方截圖）：

```bat
nslookup www.tyai.com.tw
```

```bat
nslookup internal.tyai.com.tw
```

115 實測分別回傳 `172.16.1.254` 與 `139.223.1.100`。查詢時雖先顯示 `DNS request timed out.` 與 `Server: UnKnown`（`Address: 139.223.1.1`），但隨後仍給出正確位址，不影響結果（推測是因為 DNS 伺服器 `139.223.1.1` 沒有反向對應記錄）。2026-12-29 重播時查詢 `www` 與 `internal` 都先出現 3 次 `DNS request timed out.`，之後才分別回傳 `172.16.1.254` 與 `139.223.1.100`。

```bat
curl.exe -s --head https://www.tyai.com.tw/ | findstr /i "http/ server"
```

115 實測：`HTTP/1.1 200 OK`、`Server: Microsoft-IIS/10.0`。

```bat
curl.exe -s --head https://internal.tyai.com.tw/ | findstr /i "http/ server www-auth"
```

115 實測：`HTTP/1.1 403 Forbidden`、`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`，且無 `WWW-Authenticate` 標頭（因此瀏覽器不會彈出登入視窗）。

```bat
curl.exe -s -o nul -w "www=%{http_code} verify=%{ssl_verify_result}\n" https://www.tyai.com.tw/
```

```bat
curl.exe -s -o nul -w "internal=%{http_code} verify=%{ssl_verify_result}\n" https://internal.tyai.com.tw/
```

115 實測：`www=200 verify=0`、`internal=403 verify=0`。上述指令均未加 `-k`，`curl.exe` 仍能正常取得狀態碼，代表兩張憑證皆通過驗證。

![NB-01 命令提示字元：nslookup internal 回 139.223.1.100，curl.exe 取得 www 200（IIS）、internal 403（Apache）](/img/nb-39-nslookup-curl.png)
:::

## 6. 以遠端桌面連線操控 Fedora-01（115 實測）

試題第 8 項要求 NB-xx 能透過遠端桌面連線操控 Fedora-xx，不限制加密方式與連接埠。115 採用 Fedora 43 內建的 GNOME 遠端桌面（Remote Login，預設 3389 埠，啟用步驟見 [Fedora 章](/guide/linux) 第 5 節）。

GNOME 遠端桌面預設使用自簽憑證（`CN=GNOME`）。因評分第 6 項要求企業根 CA 亦提供**遠端服務憑證**，115 先將 Fedora-01 的 RDP TLS 憑證換成 `TYAI-Root-CA` 簽發、SAN 為 `DNS:internal.tyai.com.tw` 的 `internal.crt`（與 `internal` 網站共用同一張），再從 NB-01 以 **DNS 名稱** 連線，即可免除不受信任憑證警告。操作分為「Fedora-01 端更換憑證」與「NB-01 端遠端桌面」兩部分。

**已完成 [Fedora 章](/guide/linux) 第 5.5 節者，直接從步驟 2 核對**，不用再換一次憑證。

**步驟 1（Fedora-01 端準備）：** 確認 Fedora-01 已開機，且 GNOME 遠端桌面已啟用並監聽 3389 埠（115 實測原本為自簽 `CN=GNOME`）。
- 在 Fedora-01 終端機以 `grdctl --system` 將 RDP 的 TLS 憑證與私鑰改為 `/etc/pki/tls/certs/internal.crt` 與 `/etc/pki/tls/private/internal.key`（詳細指令與輸出見下方「指令做法」）。
- 將 `internal.key` 的擁有者改為 `gnome-remote-desktop`，再重啟 `gnome-remote-desktop` 服務。
- 下圖為 `internal.crt` 的 X509v3 擴充資訊：**Subject Alternative Name 為 `DNS:internal.tyai.com.tw`**、**Extended Key Usage 為 `TLS Web Server Authentication`**，並由 `CN=TYAI-Root-CA` 簽發。

![Fedora-01 終端機：internal.crt 的 SAN 為 DNS:internal.tyai.com.tw，EKU 為 TLS Web Server Authentication](/img/nb-46-fedora-internal-cert-san.png)

**步驟 2（Fedora-01 端檢查）：** 重啟服務後執行 `sudo grdctl --system status` 與 `sudo ss -lntp | grep 3389`，確認以下項目（見下圖）：
- `Status: enabled`、`Port: 3389`。
- `TLS certificate` 指向 `/etc/pki/tls/certs/internal.crt`、`TLS key` 指向 `/etc/pki/tls/private/internal.key`（`sudo grdctl --system status` 的 `TLS certificate/key` 顯示新憑證路徑即代表生效）。
- 指紋與原本自簽憑證不同（每張憑證的指紋都不一樣，不需與截圖相同）。
- `sudo ss -lntp | grep 3389` 顯示 `*:3389` 維持 LISTEN（圖上方）。

![Fedora-01 終端機：grdctl 狀態顯示 TLS certificate 為 /etc/pki/tls/certs/internal.crt、TLS key 為 /etc/pki/tls/private/internal.key、Port 3389、指紋 ae:74:…](/img/nb-47-fedora-rdp-grdctl-status.png)

::: tip 開機後稍候再連線
Fedora-01 出現登入畫面後，建議等約 5 分鐘再從 NB-01 連線。實測曾在通過帳密驗證後停在黑畫面並中斷，原因未確定；改為開機後等 5 分鐘再連，重開機前後都成功。若遇到黑畫面，關閉連線視窗，重新啟動 Fedora-01，等候後再試。
:::

**步驟 3（NB-01）：** 以網域帳號 `IT02` 登入 NB-01（115 實測時 Host-01 與 Fedora-01 皆開機），啟動遠端桌面連線：
- 按 `Win + R` 輸入 `mstsc /v:internal.tyai.com.tw:3389` → Enter（或從開始功能表開啟「遠端桌面連線」，在 **Computer** 欄輸入 `internal.tyai.com.tw:3389` → **Connect**）。
- 由於 `TYAI-Root-CA` 已由 Default Domain Policy 派送到 NB-01 的受信任根憑證，且憑證 SAN 與 `internal.tyai.com.tw` 相符，啟動後**不會**先出現「無法辨識遠端電腦的身分」憑證警告，而是直接進入步驟 4 的 Windows Security 認證視窗。
- 認證按 OK 後，才會出現 **Remote Desktop Connection** 的 **Connecting to: internal.tyai.com.tw:3389／Securing remote connection…** 進度視窗。

**步驟 4：** 在跳出的 **Windows Security** → **Enter your credentials** 視窗（提示文字為 `These credentials will be used to connect to internal.tyai.com.tw.`，預設為目前網域帳號 `TYAI\IT02`，見下圖），改填 GNOME 遠端桌面 Login Details 設定的 NLA 帳密（見 [Fedora 章](/guide/linux) 第 5 節）：
- 點 **More choices** → **Use a different account**。
- **User name** 輸入 `labadmin`（Domain 維持 `TYAI`）、**Password** 輸入 `Skills@2026`（可按眼睛圖示確認密碼）→ 按 **OK**。

![Windows Security：Enter your credentials，These credentials will be used to connect to internal.tyai.com.tw](/img/nb-48-mstsc-credentials-dns.png)

**步驟 5：** 連線後 GNOME 會顯示 **Continue With Insecure Connection?**（此為 GNOME 遠端桌面對 RDSTLS 的提示，並非憑證錯誤；上方連線列顯示 `internal.tyai.com.tw`），請按 **Continue**（見下圖）。若點 **Disconnect** 會直接中斷連線。

![GNOME 遠端桌面：Continue With Insecure Connection? 按 Continue，上方連線列為 internal.tyai.com.tw](/img/nb-49-rdp-continue-insecure.png)

**步驟 6：** 進入 Fedora 的 GDM 登入畫面（上方連線列顯示 `internal.tyai.com.tw`，使用者清單可捲動，亦可點 **Not listed?**）。115 實測點選 **RD01** → 密碼欄輸入 `RD2026@`（可按眼睛圖示確認，見下圖）→ Enter。
- **若改用 `labadmin` 注意事項**：若本機已登入 `labadmin` 的 GNOME，畫面會先顯示 **Session Already Running**，按 **Force Stop** 可結束本機工作階段。但 115 在 NB-01 實測按 Force Stop 後，以 `labadmin` 遠端登入曾停在黑畫面約 1 分鐘無法進入桌面（原因未查明，推測與原工作階段尚未完全結束有關），改用 `RD01` 則立刻成功。若遇到黑畫面，可改用其他 RD 帳號，或先回本機登出 `labadmin` 再連。

![GDM：選 RD01 後的密碼輸入畫面，輸入 RD2026@ 並確認](/img/nb-50-rdp-rd01-password.png)

**步驟 7：** 登入後即進入 GNOME 桌面（115 為火箭升空桌布），此時桌面、滑鼠與鍵盤皆由 NB-01 的遠端桌面視窗操控。
- 首次遠端登入可能會先後跳出兩個 polkit **Authentication Required** 視窗（`Authentication is required to update metadata` 與 `Authentication is required to update information about software`）。115 實測各按一次 **Esc** 取消（等同按 Cancel）即可使用桌面；若下方按鈕被 RDP 視窗捲軸遮擋，按 Esc 會更方便。

**步驟 8：** 在遠端桌面開啟終端機驗證主機名稱：
- 點上方 **Type to search** 搜尋 `terminal` → 在結果中點 **Terminal** 或按 Enter。
- 確認終端機提示字元為 `RD01@Fedora-01:~$`，輸入 `hostname` → Enter，應回傳 `Fedora-01`（見下圖），證明確實是從 NB-01 遠端操控 Fedora-01。
- **115 畫面觀察**：NB-01 上的遠端桌面是以還原視窗顯示（在 1024×768 畫面中約 780×580，底部有水平捲軸），並非全螢幕；上方連線列顯示 `internal.tyai.com.tw:3389 - Remote Desktop Connection`。

![NB-01 遠端桌面中的 Fedora-01：終端機 hostname 回 Fedora-01](/img/nb-51-rdp-hostname-fedora01.png)

**步驟 9（可選，了解以 IP 連線的警示）：** 若改以 `mstsc /v:139.223.1.100:3389` 連線，Windows Security 同樣先要求輸入 `labadmin`／`Skills@2026`，通過後會跳出橘色盾牌的 **The identity of the remote computer cannot be verified. Do you want to connect anyway?**（見下圖一）：
- **Name mismatch**：顯示 `Requested remote computer: 139.223.1.100`、`Name in the certificate from the remote computer: internal.tyai.com.tw`。
- **Certificate errors**：顯示 `The server name on the certificate is incorrect.`。
- 點選 **View certificate…** 可看到 **Issued to: `internal.tyai.com.tw`**、**Issued by: `TYAI-Root-CA`**、**Valid from `12/24/2026` to `12/23/2028`**（2026-12-29 重播為 `12/28/2026` to `12/27/2028`，依簽發日而異；見下圖二）。這代表憑證本身受信任，只是憑證 SAN 僅有 `internal.tyai.com.tw`、沒有 IP，才會出現名稱不符。
- 確認完畢請按 **OK** 再按 **No** 取消連線；正式操作仍請使用 `internal.tyai.com.tw:3389`。

![以 IP 139.223.1.100 連線：Name mismatch，憑證名稱 internal.tyai.com.tw 與要求的 139.223.1.100 不符](/img/nb-52-rdp-ip-name-mismatch.png)

![憑證對話框：Issued to internal.tyai.com.tw、Issued by TYAI-Root-CA、Valid from 12/24/2026 to 12/23/2028](/img/nb-53-rdp-cert-tyai-root-ca.png)

::: warning 以 DNS 名稱連線，不要用 IP 消除警告
評分第 6 項會檢查遠端服務憑證是否由企業根 CA 簽發。本指南以 DNS 名稱 `internal.tyai.com.tw:3389` 連線，憑證鏈與名稱皆相符，因此不會出現憑證警告。改用 IP 連線時出現的名稱不符警告屬於預期現象，雖仍可繼續連線，但考場建議以 DNS 名稱連線。若系統仍在未更換憑證的預設自簽狀態（`CN=GNOME`），則會改跳「無法辨識遠端電腦的身分」警告，按 **是(Y)** 仍可連線（見 [Fedora 章](/guide/linux) 5.2）。
:::

::: details 指令做法（選用，115 已在 Fedora-01 終端機與 NB-01 實測）：更換 RDP 憑證與檢查
以下指令在 Fedora-01 終端機逐行執行，`sudo` 密碼為 `labadmin` 的 `Skills@2026`。
- 115 實測執行 `sudo grdctl --system …` 時**不會**另外跳出 GNOME 的 Authentication Required 視窗，僅會輸出 `Init TPM credentials failed because No TPM device found, using GKeyFile as fallback.`（VM 無 TPM 時的正常訊息）。

先在 Fedora-01 確認更換前的狀態（115 實測：`TLS certificate` 指向 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/certificates/rdp-tls.crt`、`TLS key` 指向同目錄 `rdp-tls.key`、指紋為 `71:be:…:c8:f6`）：

```bash
sudo grdctl --system status
```

檢查 `internal.crt` 的簽發者、主體、效期與 SAN（115 實測：issuer `CN=TYAI-Root-CA`、subject `CN=internal.tyai.com.tw`、notAfter `Dec 23 02:31:51 2028 GMT`；`-text` 可見 `X509v3 Subject Alternative Name: DNS:internal.tyai.com.tw` 與 `TLS Web Server Authentication`）：

```bash
openssl x509 -in /etc/pki/tls/certs/internal.crt -noout -issuer -subject -enddate
```

```bash
openssl x509 -in /etc/pki/tls/certs/internal.crt -noout -text
```

將 RDP 的 TLS 憑證與私鑰換成企業根 CA 簽發的憑證（115 實測執行後回到提示字元，無錯誤）：

```bash
sudo grdctl --system rdp set-tls-cert /etc/pki/tls/certs/internal.crt
```

```bash
sudo grdctl --system rdp set-tls-key /etc/pki/tls/private/internal.key
```

`internal.key` 預設權限為 `root:root` 0600，`gnome-remote-desktop` 服務帳號無法讀取，須更改擁有者（115 實測後 `ls -l` 顯示 `gnome-remote-desktop gnome-remote-desktop`）：

```bash
sudo chown gnome-remote-desktop:gnome-remote-desktop /etc/pki/tls/private/internal.key
```

重啟服務並確認仍監聽 3389 埠（115 實測 `*:3389` LISTEN，`users:(("gnome-remote-de",pid=11258,fd=9))`，pid 每次重啟不同）：

```bash
sudo systemctl restart gnome-remote-desktop
```

```bash
sudo ss -lntp | grep 3389
```

```bash
sudo grdctl --system status
```

115 實測最後一次 `status` 輸出摘要：
- `Status: enabled`、`Port: 3389`
- `TLS certificate: /etc/pki/tls/certs/internal.crt`、`TLS key: /etc/pki/tls/private/internal.key`
- `TLS fingerprint` 由原本的 `71:be:…` 變成 `ae:74:…`（指紋每台不同，只要確認有改變）
- `grdctl` 設定後原本的 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/grd.conf` 已不在原路徑（實際存放位置未進一步追查，推測由 `grdctl`／D-Bus 管理）。

NB-01 端 115 實測是在 `Win + R` 輸入下列指令啟動遠端桌面，並在進入遠端 GNOME 終端機後執行驗證：

```text
mstsc /v:internal.tyai.com.tw:3389
```

```bash
hostname
```

Fedora 端終端機回傳 `Fedora-01`。若改以 IP 測試，`mstsc /v:139.223.1.100:3389` 會出現步驟 9 的 Name mismatch 警告，點檢視憑證可見 Issued by `TYAI-Root-CA`。
:::

## 7. 重開機後檢查清單

- [ ] 主機名稱 `NB-01`，已加入 `tyai.com.tw`，可用 AD 帳號登入
- [ ] 本機 `NBuser` 存在且僅屬於 `Users`（`net user NBuser`）
- [ ] WAN IP `139.223.1.200/24`、閘道與 DNS `139.223.1.1`
- [ ] 桌面文字為黑色標楷體 72 號，含科別名稱、崗位號碼、選手姓名；登出再登入、重開機後仍在
- [ ] OpenOffice 開始功能表資料夾只有 Calc、Draw（與一定會有的 OpenOffice 啟動中心）
- [ ] 重開機登入後桌面沒有 Calc 視窗，`tasklist /v | findstr /i "soffice scalc"` 看得到 `scalc.exe`、`soffice.bin`（捷徑帶 `-nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc`；背景執行時手動開 Calc 與連按兩下 `.ods` 會正常開窗，工作管理員 Details 也可見三個程序，見第 4 節）
- [ ] 登入後自動開啟檔案總管（GPO）；初次登入無動畫（115 實測：只有靜態的 `Welcome`／`Preparing Windows`）
- [ ] Edge 首頁自動開 `https://www.tyai.com.tw` 且無憑證警告；`https://internal.tyai.com.tw` 不跳登入視窗、回 403（Fedora 測試頁或 `Forbidden` 頁面），兩張憑證 Issued by `TYAI-Root-CA`
- [ ] `mstsc` 可連 `internal.tyai.com.tw:3389`（憑證由 `TYAI-Root-CA` 簽發、無憑證警告）操控 Fedora-01；改以 IP `139.223.1.100:3389` 連線會出現名稱不符警告，仍可連線

## 8. 實測範圍摘要

2026-12-25～27 已在 NB-01 以圖形介面確認第 1–6 節。2026-12-29 再測網站、遠端桌面與重開機後的狀態；手動開啟 Calc／`.ods` 沒有重測。2027-01-01 以從未登入過的帳號登入：畫面為靜態 `Welcome` 與 `Preparing Windows`，沒有全螢幕動畫或隱私權設定頁，檔案總管自動開啟；依 4.2 用複製方式重做捷徑後，四個帳號都有背景 Calc。同日重測第 6 節時，遠端桌面視窗全黑並中斷。2027-01-02 再測：Fedora-01 出現登入畫面後等約 5 分鐘，從 NB-01 以 `RD01` 遠端登入成功，終端機 `hostname` 回傳 `Fedora-01`；重開 Fedora-01 後再連亦成功。

::: details 2026-12-29 重播（Host-01 與 Fedora-01、NB-01 兩個 VirtualBox 客體同時開啟）

- **第 5 節瀏覽 `www`／`internal`**
  - Edge 此版本第一次啟動先顯示 **You're in control**（輪播，按 **Complete setup**），接著 **Let's set up your new tab page**（**Confirm**）、**See your favorites, passwords and more on any device**（**Continue without signing in**）；115 的 Welcome 畫面未出現。
  - 自動載入 `https://www.tyai.com.tw`（崗位號碼：01、選手姓名：王小明，無憑證警告）；`www` 憑證 Issued to `www.tyai.com.tw`、Issued by `TYAI-Root-CA`、Valid from `12/28/2026 to 12/27/2028`。
  - `https://internal.tyai.com.tw` 顯示 Fedora Webserver Test Page，無登入視窗；憑證 Issued to `internal.tyai.com.tw`、Issued by `TYAI-Root-CA`、Valid from `12/28/2026 to 12/27/2028`。
  - `nslookup www`／`internal` 都先 3 次 `DNS request timed out.` 後回 `172.16.1.254`／`139.223.1.100`。
  - `curl.exe` 得 `HTTP/1.1 200 OK`／`Server: Microsoft-IIS/10.0`、`HTTP/1.1 403 Forbidden`／`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`（無 `WWW-Authenticate`）、`www=200 verify=0`、`internal=403 verify=0`。
- **第 6 節遠端桌面**
  - Fedora-01 已依 linux 章 5.5 換成 `internal.crt`／`internal.key`（`grdctl --system status`：Status enabled、Port 3389、TLS certificate `/etc/pki/tls/certs/internal.crt`、TLS key `/etc/pki/tls/private/internal.key`、指紋 `d3:83:…`；`ss` `*:3389` LISTEN，gnome-remote-de pid 650；openssl issuer `CN=TYAI-Root-CA`、subject `CN=internal.tyai.com.tw`、notAfter `Dec 27 00:23:11 2028 GMT`；`httpd` 與 `gnome-remote-desktop` active）。這次重跑步驟 1–2 時只確認設定。
  - NB-01 以 `mstsc /v:internal.tyai.com.tw:3389` 連線無憑證警告，Windows Security 顯示 `These credentials will be used to connect to internal.tyai.com.tw.`，以 `More choices → Use a different account` 輸入 `labadmin`／`Skills@2026`；Connecting to `internal.tyai.com.tw:3389`／Securing remote connection…。
  - GNOME **Continue With Insecure Connection?** 按 **Continue**；GDM 以 `RD01`／`RD2026@` 登入，兩個 polkit 提示按 Esc，終端機提示字元 `RD01@Fedora-01:~$`，`hostname` 回 `Fedora-01`，上方連線列顯示 `internal.tyai.com.tw`。
  - 以 IP `139.223.1.100:3389` 連線出現 **Name mismatch**（要求 `139.223.1.100`、憑證名稱 `internal.tyai.com.tw`）與 `The server name on the certificate is incorrect.`，View certificate 顯示 Issued to `internal.tyai.com.tw`、Issued by `TYAI-Root-CA`、Valid from `12/28/2026 to 12/27/2028`，按 No 取消。
- **重開機 NB-01 後清單**
  - 以 `IT02` 登入成功，桌面文字保留；約 25–30 秒後自動開啟 File Explorer（GPO）。
  - `hostname` 回 `NB-01`、`whoami` 回 `tyai\it02`；`net user NBuser` 顯示 Local Group Memberships `*Users`、Global `*None`。
  - `ipconfig /all` 顯示 WAN `139.223.1.200/24`、閘道 `139.223.1.1`，DNS `139.223.1.1`。
  - 桌面登錄 `HKCU\Control Panel\Desktop\Wallpaper` 為 `C:\Users\IT02\Pictures\nb-wall.png`。
  - OpenOffice 4.1.17 開始功能表資料夾只有 `OpenOffice Calc.lnk`、`OpenOffice Draw.lnk`、`OpenOffice.lnk`。
  - `tasklist /v` 顯示 `scalc.exe`、`soffice.exe`、`soffice.bin`（使用者 `TYAI\IT02`，`soffice.bin` 標題 `VCL ImplGetDefaultWindow`），桌面無 Calc 視窗。
  - 重開後 Edge 自動載入 `https://www.tyai.com.tw` 無警告，`mstsc` 以 DNS 名稱可到 Windows Security 視窗且無憑證警告。
:::

::: details 2026-12-25～27（Host-01 GUI，VirtualBox NB-01 虛擬機）

- **第 1 節基本設定（GUI 實測）**：
  - 帳號：Administrator／`Skills@2026` 登入成功；透過 `lusrmgr.msc` 確認 `NBuser` 存在，修正為只屬於 `Users` 並重設密碼為 `Skills2026@`。
  - 網路與名稱：`sysdm.cpl` 確認電腦名稱 `NB-01`；`ncpa.cpl` 確認網卡 `WAN`，將 IPv4 由自動取得改為 `139.223.1.200/24`、閘道與 DNS `139.223.1.1`。
  - 指令驗證：`cmd` 實測 `ipconfig`、`ping 172.16.1.254`（4/4）、`nslookup tyai.com.tw`（回傳 `139.223.1.1` 與 `172.16.1.254`）。
- **第 2 節加入網域（GUI 實測）**：
  - 於 `sysdm.cpl` 設定 Domain `tyai.com.tw`，Windows Security 輸入 `TYAI\Administrator`／`Skills@2026`，顯示 `Welcome to the tyai.com.tw domain.` 後重開機。
  - 點選 **Other user** 以 `IT02`／`IT2026@`（Sign in to: TYAI）登入，確認 **File Explorer** 自動開啟 Quick access、`whoami` 顯示 `tyai\it02`。
- **第 3 節桌面文字（GUI 實測）**：
  - 字型與製作：英文版 Windows 先以 **Install for all users** 安裝 `kaiu.ttf`、`intl.cpl` 系統語系改為 **Chinese (Traditional, Taiwan)** 並重開機後，小畫家字型清單出現「標楷體」，72 號黑字正常以楷書顯示，存成 `Pictures\NB-WALL.png`。
  - 套用比較：小畫家 **File → Set as desktop background → Fill** 當下有效，但登出再登入後被還原成預設圖（登錄 `Wallpaper` 變回 `img0.jpg`、主題仍是 `aero.theme`）；改用 **Settings → Personalization → Background → Browse photos**、**Fill** 後，登出再登入與重開機均保留（主題變為 `Custom.theme`）。
  - 備註：被還原的確切原因未查明（推測與佈景主題有關）；NB-01 未啟用，但「設定」的背景頁仍可正常操作。
- **第 4 節 OpenOffice（GUI 實測）**：
  - 安裝：OpenOffice 4.1.17（zh-TW）以 `IT02` 執行、UAC 輸入 `Administrator`；解壓縮視窗內文為亂碼方塊，安裝精靈中文正常。**自訂(S)** 將 Writer、Impress、Base、Math 設為 **無法使用此功能。**，可選元件維持預設並取消桌面啟動連結；開始功能表有 `OpenOffice Calc`、`OpenOffice Draw`、`OpenOffice` 三個捷徑。
  - 背景啟動（2026-12-26 以 GUI 重做）：於 `shell:common startup` 的 Calc 捷徑 Properties 對話框加上 `-nofirststartwizard -norestore -invisible -env:UserInstallation=$SYSUSERCONFIG/OpenOffice/bgcalc`、Run 設 Minimized。重開機與登出再登入後桌面均無 Calc 視窗；重開機後 `tasklist` 與工作管理員 **Details**／**Processes** 皆看得到三個程序。
  - 手動開啟：背景執行中從開始功能表開 Calc 約 8 秒出現視窗，連按兩下 `.ods` 也會開出視窗，關閉後背景程序不變。
  - 被淘汰的做法：未分開設定檔的 `-nofirststartwizard -invisible` 會讓手動開啟都不出現視窗；Minimized 加 `-nofirststartwizard` 在 1024、1280、1440 寬度均最大化在前景（加寬僅於 VirtualBox 實測）；快速啟動不會啟動 Calc。`-minimized` 未實測。
- **第 4 節其他帳號（2026-12-26/27 補測）**：
  - 本機 `NBuser` 與網域 `IT03`（從未登入過 NB-01）首次登入後，背景 Calc 都正常啟動（無視窗、`MainWindowHandle=0`、`bgcalc` 已建立、預設設定檔 `4` 尚不存在）。
  - 第一次手動從開始功能表開 Calc 會出現第一次啟動精靈（按 **繼續(N) >>** → **完成(F)** 用預設值即可開出空白試算表，圖 nb-63）；之後登出改以 `IT02` 登入，背景 Calc 仍正常啟動。
- **第 5 節瀏覽 `www`／`internal`（GUI 實測）**：
  - 測試環境：Host-01 IIS 與 Fedora-01 httpd 同時開機、WK-01 關機。
  - Edge 瀏覽 `www`：`IT02` 首次開 Edge 通過 Welcome → **Confirm** → **Continue without signing in** 後，自動載入 `https://www.tyai.com.tw`（藍色置中兩行字、鎖頭、無警告），憑證 Issued to `www.tyai.com.tw`、Issued by `TYAI-Root-CA`。
  - Edge 瀏覽 `internal`：開啟 `https://internal.tyai.com.tw` 不跳登入視窗、無憑證警告，顯示 Fedora Webserver Test Page，憑證 Issued to `internal.tyai.com.tw`、Issued by `TYAI-Root-CA`。
  - 指令驗證：`nslookup` 回傳 `172.16.1.254`／`139.223.1.100`，`curl.exe`（不加 `-k`）測得 `www` 回 200（`Microsoft-IIS/10.0`）、`internal` 回 403（`Apache/2.4.69`）。結果與試題預期相符，未修改任何伺服器設定。
- **第 6 節以遠端桌面連線操控 Fedora-01（GUI 實測，2026-12-25 補測）**：
  - Fedora-01 憑證確認：先確認 `internal.crt` 的 SAN 為 `DNS:internal.tyai.com.tw`、EKU 為 `TLS Web Server Authentication`、Issuer 為 `TYAI-Root-CA`。
  - Fedora-01 更換 RDP 憑證：以 `sudo grdctl --system rdp set-tls-cert /etc/pki/tls/certs/internal.crt` 與 `set-tls-key /etc/pki/tls/private/internal.key` 換掉原本自簽 `CN=GNOME` 憑證（指紋 `71:be:…` → `ae:74:…`），執行 `chown gnome-remote-desktop:gnome-remote-desktop /etc/pki/tls/private/internal.key` 並重啟 `gnome-remote-desktop` 後仍監聽 3389。
  - NB-01 以 DNS 連線：執行 `mstsc /v:internal.tyai.com.tw:3389`，Windows Security 透過「More choices → Use a different account」輸入 `labadmin`／`Skills@2026`，**未出現憑證警告**。
  - 遠端登入驗證：GNOME 端出現 **Continue With Insecure Connection?** 按 Continue，GDM 選 `RD01`／`RD2026@`，關閉兩個 polkit 提示後進入桌面，開 Terminal 執行 `hostname` 回傳 `Fedora-01`。
  - NB-01 以 IP 測試：執行 `mstsc /v:139.223.1.100:3389` 時出現 **Name mismatch** 警告（要求 `139.223.1.100`、憑證名稱 `internal.tyai.com.tw`），View certificate 顯示 Issued by `TYAI-Root-CA`、有效期間 `12/24/2026 to 12/23/2028`，按 No 取消。
  - 其他觀察：以 `labadmin` 按 Force Stop 後遠端登入停在黑畫面約 1 分鐘，改用 `RD01` 成功（原因未查明）；RDP 視窗在 NB-01 畫面呈現為還原視窗而非全螢幕。
- 註：本章 115 實測環境為英文版 Windows 11；考場實體筆電的系統版本、光碟機與網路卡名稱可能不同，但操作流程相同。
:::

## 對應評分

> **第 3 項｜NB-xx 桌面文字設定、OpenOffice 軟體安裝 Calc、Draw｜10 分**
> 桌面黑色標楷體 72 號字含科別名稱、崗位號碼、選手姓名；OpenOffice 只裝 Calc、Draw，重開機時自動於背景啟動 Calc。
> **第 5 項第 2 款**：NB-xx 加入 AD、可透過 AD 登入，登入後自動啟動檔案總管。
> **第 6 項第 1 款**：提供 https 協定訪問網頁（www、internal），並檢查網頁憑證資訊正確。
> **第 8 項**：NB-xx 遠端桌面連線操控 Fedora-xx。
