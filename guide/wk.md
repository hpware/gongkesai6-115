# WK-01（Windows 11）

::: info 本章對應
- 第 4 項：VirtualBox 虛擬機 `WK-01`、磁碟 **120 GB**（C: 70 GB、D: 50 GB）、標籤 `System`／`Data`、建置於 `D:\VMachine`
- 第 5 項：加入 `tyai.com.tw` 網域，可用 AD 帳號登入，登入後自動啟動檔案總管、沒有初次登入動畫
- 第 6 項：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（後者僅 WK-01 以 root 驗證可看）
- 第 7 項：由 DHCP 取得保留位址 `172.16.1.220`
- 附表 B：本機 `Administrator` 帳號（密碼未規定 → `Skills@2026`）
:::

::: tip 圖中的 XX 是崗位號碼
本指南以 **01 號**示範：`WK-01`、`172.16.1.220`。考場請把 `01` 換成自己的崗位號碼（試題 `172.16.XX.220`）。
:::

本章以 115 年英語版 `Win11_English_x64v1.iso`（Windows 11 專業版，實際版本 `10.0.22000.318`）逐一步驟實測。考場若提供繁體中文版，按鈕文字不同但流程相同。

## 1. 確認 WK-01 虛擬機設定

先照 [VirtualBox 章](/guide/virtualbox) 建立 `WK-01`，本節只核對設定。115 實測畫面（`wk-01-vm-settings.png`）：基礎記憶體 `4096 MB`、2 CPU、TPM 2.0、EFI 啟用、視訊記憶體 128 MB／VBoxSVGA、SATA 埠 0 `WK-01.vdi`（標準，120.00 GB）、SATA 埠 1 `主機磁碟機「F:」`（Windows 11 安裝光碟）、網路介面卡 1 **「僅限主機」介面卡** `VirtualBox Host-Only Ethernet Adapter`。

![WK-01 設定：4096 MB、120 GB VDI、主機磁碟機 F:、Host-Only 網路](/img/wk-01-vm-settings.png)

**步驟 1：** 在 VirtualBox 管理員選 `WK-01` 按 **設定(S)**，依下表確認；WK-01 關機時才能修改。

| 分頁 | 115 實測值（應與考場附表相符） |
| --- | --- |
| 系統 → 主機板 | 基礎記憶體 `4096 MB`、EFI、TPM 2.0 |
| 系統 → 處理器 | 2 CPU |
| 顯示 → 螢幕 | 視訊記憶體 128 MB、VBoxSVGA |
| 儲存器 → 控制器 SATA | 埠 0 `D:\VMachine\WK-01\WK-01.vdi`（120.00 GB）；埠 1 主機磁碟機 F: |
| 網路 → 介面卡 1 | 「僅限主機」`VirtualBox Host-Only Ethernet Adapter`；MAC `08-00-27-80-37-FD` |

::: warning 記憶體至少 4096 MB，3072 MB 會被 Windows 11 安裝程式擋下
115 初次建立時給 `3072 MB`，選完版本後出現 **This PC can't run Windows 11**（Windows 11 要求至少 4 GB RAM）。回到 VirtualBox 關機設定把基礎記憶體改為 `4096 MB` 後即可繼續安裝。試題未規定記憶體；本實驗機 Host-01 12 GB 一次只開一台客體，WK-01 用 4096 MB 在允許的 3–4 GB 範圍內。
:::

::: note 本實驗室的儲存設定（lab-only）
115 實驗室為 Proxmox 內再跑 VirtualBox 的慢速巢狀磁碟，在 **儲存器 → 控制器 SATA** 另有勾 **使用主機 I/O 快取**（作法見 [VirtualBox 章](/guide/virtualbox)）；考場實體 PC 不勾也能正常安裝，勾選也無害。
:::

::: warning 開機「Press any key」只有幾秒
按 **啟動(T)** 後，若出現 `Press any key to boot from CD or DVD` 要在幾秒內按鍵；錯過會出現 `No bootable option or device was found` 或「虛擬碟片讀取失敗」對話框，選 **機器 → 重設**（或取消對話框後重開）再於提示出現時按鍵。
:::

## 2. 安裝 Windows 11 並用 GUI 分成 C 70 GB／D 50 GB

**步驟 2：** 開機按鍵後進入 Windows Setup：`Language to install`、`Time and currency format`、`Keyboard or input method` 維持 English (United States)／US → **Next**。

**步驟 3：** 按 **Install now** → **I don't have a product key** → 作業系統清單選 **Windows 11 Pro**（清單預設是 Windows 11 Home）→ **Next** → 勾選 **I accept the Microsoft Software License Terms** → **Next** → 安裝類型選 **Custom: Install Windows only (advanced)**。

**步驟 4：** 在「Where do you want to install Windows?」確認只有 `Drive 0 Unallocated Space`、總計 `120.0 GB`。

![Windows 11 安裝程式：Drive 0 Unallocated Space 120.0 GB](/img/wk-02-disk-unallocated.png)

**步驟 5：** 選 `Drive 0 Unallocated Space` → 按 **New** → 在 **Size** 欄輸入 `71680`（MB，即 70 GB）→ 按 **Apply** → 出現「Windows might create additional partitions for system files.」按 **OK**。

**步驟 6：** 清單出現 `Drive 0 Partition 1`（100.0 MB System）、`Partition 2`（16.0 MB MSR）、`Partition 3`（69.9 GB Primary）與約 `50.0 GB` 的 `Unallocated Space`。

![分成 C 約 70 GB 後：100 MB、16 MB MSR、69.9 GB Primary、50 GB 未配置空間](/img/wk-03-partitions-c70.png)

**步驟 7：** 選剩下的 `Drive 0 Unallocated Space` → 按 **New** → 維持預設大小（剩餘約 50 GB）→ **Apply**，變成 `Drive 0 Partition 4`（`50.0 GB`）。

![四個分割：100 MB、16 MB MSR、69.9 GB Primary、50.0 GB Primary](/img/wk-04-partitions-both.png)

**步驟 8：** 選 **70 GB 的 Partition 3**（選到 50 GB 的 Partition 4 時下方會顯示「To install this version of Windows, the system drive needs to be 52 GB or larger.」），再按 **Next**。

**步驟 9：** 開始複製檔案並安裝；畫面依序經過 `Copying Windows files`、`Getting files ready for installation`、`Installing features`、`Installing updates`、`Finishing up` 後自動重開機。

![Windows 11 安裝程式：Copying Windows files](/img/wk-05-installing.png)

::: note 實際容量換算
Windows 安裝程式顯示 `69.9 GB`、磁碟管理顯示 `69.29 GB`，是因為 100 MB EFI、16 MB MSR 與安裝時自動建立的約 604 MB Recovery 分割佔用空間；WK-01 硬碟總容量仍為 VirtualBox 設定的 120 GB，`50.00 GB` 為資料分割。114 年同版 ISO 也是在建立 70 GB 分割後由安裝程式自動保留 Recovery 空間。本節全部用 GUI 實際點擊；舊稿的 `diskpart` 路徑 115 未使用（列在下方供選用）。
:::

::: details 指令做法（選用，115 未重測）
在安裝程式按 `Shift + F10` 開命令提示字元，使用 `diskpart` 切割（UEFI 模式；BIOS/MBR 不需要 efi/msr 行）：

```cmd
diskpart
```

```cmd
list disk
```

```cmd
select disk 0
```

```cmd
create partition efi size=100
```

```cmd
format quick fs=fat32 label="System"
```

```cmd
create partition msr size=16
```

```cmd
create partition primary size=71680
```

```cmd
format quick fs=ntfs label="System"
```

```cmd
assign letter=C
```

```cmd
create partition primary
```

```cmd
format quick fs=ntfs label="Data"
```

```cmd
assign letter=D
```

```cmd
exit
```
:::

## 3. 首次開機（OOBE）與本機帳號 `WKUSER`

115 重開機後停在 **Getting ready** 數分鐘（巢狀磁碟較慢），之後進入 OOBE。

**步驟 10：** 地區頁選 **United States** → **Yes**；鍵盤版面選 **US** → **Yes**；第二鍵盤版面頁按 **Skip**。

**步驟 11：** 網路頁顯示 `tyai.com.tw`、`No Internet`。點左下 **I don't have internet**，下一頁按 **Continue with limited setup**。

![OOBE 網路頁：tyai.com.tw 顯示 No Internet，選 I don't have internet](/img/wk-06-oobe-network.png)

![OOBE：Continue with limited setup（先建立本機帳號）](/img/wk-07-oobe-limited.png)

**步驟 12：** 「Who's going to use this device?」的 **Enter your name** 輸入本機帳號 `WKUSER`（試題未規定本機帳號名稱；本指南示範 `WKUSER`）→ **Next**。

![OOBE：Enter your name 輸入 WKUSER](/img/wk-08-oobe-account.png)

**步驟 13：** 「Create a super memorable password」輸入 `Skills@2026`（試題未規定密碼者一律使用 `Skills@2026`）→ **Next**；下一頁 **Confirm your password** 再輸入一次 `Skills@2026` → **Next**。

![OOBE：Create a super memorable password 頁（輸入 Skills@2026）](/img/wk-09-oobe-password.png)

**步驟 14：** 「Now add security questions」三題各用下拉選單任選一題（115 選了三題不同問題），三個答案都輸入自己記得的字串（示範 `Lab2026`）→ **Next**。

![OOBE：安全性問題頁（圖為第 3 題與示範答案 Lab2026）](/img/wk-10-oobe-security.png)

**步驟 15：** 「Choose privacy settings for your device」拉到最下方按 **Accept**。

![OOBE：隱私權設定頁，最下方按 Accept](/img/wk-11-oobe-privacy.png)

**步驟 16：** 等待 `Good things coming your way` → 進入 Windows 11 桌面（`WKUSER` 已登入）。

![Windows 11 本機帳號 WKUSER 桌面](/img/wk-12-desktop-local.png)

### 把電腦名稱改為 `WK-01`

**步驟 17：** 按 `Win + R` 輸入 `sysdm.cpl` → Enter 開 **System Properties** → 按 **Change…** → 在 **Computer name** 輸入 `WK-01` → **OK** → 「You must restart your computer to apply these changes」按 **OK** → 關閉 System Properties，重新啟動（例如桌面按 `Alt + F4` 開 Shut Down Windows，選 **Restart** → **OK**；或開始 → 電源 → 重新啟動）。

![Computer Name/Domain Changes：Computer name 改為 WK-01](/img/wk-13-rename.png)

**步驟 18：** 重開機後以本機 `WKUSER`／`Skills@2026` 登入，確認 `WK-01` 已生效並查看網路設定。按 `Win + R` 輸入 `cmd` → Enter，執行：

```cmd
ipconfig /all
```

115 實測（`wk-14-ipconfig.png`）：`Host Name` 為 `WK-01`、`Connection-specific DNS Suffix` 為 `tyai.com.tw`、網卡描述 `Intel(R) PRO/1000 MT Desktop Adapter`、`Physical Address` 為 `08-00-27-80-37-FD`、`DHCP Enabled` 為 `Yes`、`IPv4 Address` 為 `172.16.1.220 (Preferred)`、子網路遮罩 `255.255.255.0`、`Default Gateway`／`DHCP Server`／`DNS Servers` 皆為 `172.16.1.254`、`Lease Obtained` 顯示 `12/25/2026 5:42:57 AM`、`Lease Expires` 顯示 `1/2/2027 5:42:57 AM`（保留區租用）。

![WK-01 命令提示字元 ipconfig /all：Host Name WK-01、IP 172.16.1.220、MAC 08-00-27-80-37-FD、DNS 172.16.1.254](/img/wk-14-ipconfig.png)

::: warning 事先在 Host-01 建立 DHCP 保留區
WK-01 要拿到 `.220`，Host-01 的 DHCP 領域 `TYAI-LAN` → **保留區** 必須已有綁定 MAC `08-00-27-80-37-FD`、IP `172.16.1.220` 的保留（步驟見 [DHCP 章](/guide/dhcp) 步驟 3；115 實測截圖 `dhcp-09-reservation.png`）。若先開機才補保留區，在 WK-01 執行 `ipconfig /release` 與 `ipconfig /renew`。加入網域後，Host-01 DHCP 主控台 **位址租用** 會顯示名稱 `WK-01.tyai.com.tw`、IP `172.16.1.220`、租用到期「保留區(使用中)」、唯一識別碼 `080027803…`（`wk-27-dhcp-lease.png`）。
:::

![Host-01 DHCP 主控台保留區：172.16.1.220 WK-01.tyai.com.tw（加入網域後名稱自動更新）](/img/dhcp-09-reservation.png)

![Host-01 DHCP 主控台位址租用：WK-01.tyai.com.tw、172.16.1.220、保留區(使用中)、唯一識別碼 080027803…](/img/wk-27-dhcp-lease.png)

::: details 指令確認網路（選用）
```powershell
Get-NetAdapter | Format-Table ifIndex, Name, InterfaceDescription, MacAddress, Status
```

```powershell
ipconfig /all
```
:::

## 4. 設定磁碟區標籤 `System`(C:) 與 `Data`(D:)

115 安裝完後在 **磁碟管理** 看到：C:（`Local Disk`）沒有磁碟區標籤、50 GB 分割是 **RAW 且沒有磁碟機代號**，而光碟機 `CCCOMA_X64FRE_EN-US_DV9` 佔用了 `(D:)`。因此要先把光碟機代號讓開，再格式化資料分割並指派 D:，最後把 C: 標籤改成 `System`。

**步驟 19：** 在 WK-01 按 `Win + R` 輸入 `diskmgmt.msc` → Enter 開 **Disk Management**。確認磁碟 0 有 100 MB EFI、約 69 GB NTFS C:、約 604 MB Recovery、50 GB RAW，且光碟機目前是 `(D:)`。

**步驟 20：** 在磁碟 0 下方的 50 GB RAW 磁碟區方塊或上方清單的 `CD-ROM` 項目上按右鍵 → **Change Drive Letter and Paths…** → **Change…** → 下拉選 `Z:` → **OK** → 警告「Some programs that rely on drive letters might not run correctly.」按 **Yes**。光碟機變成 `(Z:)`，`D:` 空出來。

**步驟 21：** 對磁碟 0 的 50 GB RAW 分割按右鍵 → **Format…** → **Volume label** 輸入 `Data`、**File system** 確認 `NTFS`、勾選 **Perform a quick format** → **OK** → 確認「Formatting this volume will erase all data on it.」按 **OK**。格式化後磁碟區顯示 `Data`、NTFS。

**步驟 22：** 對 `Data` 磁碟區按右鍵 → **Change Drive Letter and Paths…** → **Add…** → 選 **Assign the following drive letter**，下拉確認為 `D:` → **OK** → **OK**。磁碟區變成 `Data (D:)`。

**步驟 23：** 對 C: 磁碟區按右鍵 → **Properties** → **General** 分頁最上方 **Label** 欄輸入 `System` → **OK**。此時標籤已改為 `System (C:)`。

**步驟 24：** 關閉前確認 Disk Management 顯示 `System (C:)`（69.29 GB NTFS）、`Data (D:)`（50.00 GB NTFS）、光碟機 `(Z:)`。

![115 磁碟管理：System (C:) 69.29 GB NTFS、Data (D:) 50.00 GB NTFS、CD-ROM (Z:)](/img/wk-15-disk-management.png)

::: details 指令做法（選用）
可在 WK-01 開啟 PowerShell 執行 `Get-Volume | Format-Table DriveLetter, FileSystemLabel, FileSystem, Size` 檢查；若要用指令修正，對應 114 年做法為 `Set-Volume -DriveLetter C -NewFileSystemLabel "System"` 及先處理佔用 D: 的光碟機再格式化第 5 分割並指派 D:（114 年曾測，115 以上述 GUI 實測為準）。
:::

## 5. 設定本機 `Administrator` 帳號

附表 B 的 WK-xx 管理帳號為本機 `Administrator`，密碼未規定 → `Skills@2026`。Windows 11 預設停用 Administrator。

**步驟 25：** 按 `Win + R` 輸入 `lusrmgr.msc` → Enter 開 **Local Users and Groups (Local)** → **Users**。

**步驟 26：** 對 **Administrator** 按右鍵 → **Properties** → 取消勾選 **Account is disabled**（可保留 **Password never expires**）→ **OK**。

**步驟 27：** 再對 **Administrator** 按右鍵 → **Set Password…** → 警告頁按 **Proceed** → **New password** 與 **Confirm password** 都輸入 `Skills@2026` → **OK** → 出現「The password has been set.」→ **OK**。

![Local Users and Groups：Administrator 密碼已設定（The password has been set.）](/img/wk-16-admin-password.png)

::: note 115 實測範圍
115 以 GUI 停用勾選並設定本機 Administrator 密碼成功（畫面如圖）；本輪沒有另外登出改以本機 Administrator 登入測試。
:::

## 6. 加入網域 `tyai.com.tw`

**步驟 28：** 在 WK-01（本機 `WKUSER` 帳號）按 `Win + R` 輸入 `sysdm.cpl` → Enter → **System Properties** 的 **Computer Name** 分頁確認 Full computer name 為 `WK-01`、Workgroup 為 `WORKGROUP` → 按 **Change…**。

**步驟 29：** 在 **Computer Name/Domain Changes** 的 **Member of** 選 **Domain**，輸入 `tyai.com.tw` → **OK**。

**步驟 30：** 在 **Windows Security** 的 **Computer Name/Domain Changes** 對話框輸入 **User name** `TYAI\Administrator`、**Password** `Skills@2026` → **OK**。

![加入網域認證：使用者名稱 TYAI\Administrator、密碼 Skills@2026](/img/wk-17-domain-credentials.png)

**步驟 31：** 出現「Welcome to the tyai.com.tw domain.」→ **OK** → 出現「You must restart your computer to apply these changes」→ **OK**。關閉 Computer Name/Domain Changes（或按 Esc）→ System Properties 顯示 Full computer name `WK-01.tyai.com.tw`、Domain `tyai.com.tw`，且下方提示「Changes take effect after you restart this computer.」→ 按 **Close**。

![Windows 網域加入成功：Welcome to the tyai.com.tw domain.](/img/wk-18-domain-welcome.png)

![System Properties：Full computer name WK-01.tyai.com.tw、Domain tyai.com.tw](/img/wk-19-domain-joined.png)

**步驟 32：** 重新啟動 WK-01（例：桌面按 `Alt + F4` → 選 **Restart** → **OK**；或開始 → 電源 → 重新啟動）。若出現「Microsoft Windows You must restart your computer…」對話框，按 **Restart Now**。

::: details 指令做法（選用，115 未重測）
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
:::

## 7. 用網域帳號登入、確認 Default Domain Policy 效果

**步驟 33：** WK-01 重開機到登入畫面後，如果左下角只有 `WKUSER`，先把 VirtualBox 視窗切到全螢幕（`右 Ctrl + F` 或 **檢視 → 全螢幕模式**）讓左下角 **Other user** 不被工作列遮住；點 **Other user**。

**步驟 34：** 在 **Other user** 畫面確認下方顯示 **Sign in to: TYAI**。**Username** 輸入 `IT01`、**Password** 輸入 `IT2026@` → Enter。

![Other user 登入畫面：Username、Password、Sign in to: TYAI](/img/wk-20-other-user.png)

::: tip 登入失敗先查 AD 帳號
115 實測第一次以 `IT01`／`IT2026@` 登入時顯示「The user name or password is incorrect.」。在 Host-01 查 AD 確認 `IT01` 為 Enabled、未鎖定、密碼未過期，但密碼驗證失敗；當時是先前建立 `IT01` 時密碼欄位實際未存成 `IT2026@`。在 Host-01 以 AD 工具把 `IT01` 密碼重設為試題附表 B 的 `IT2026@` 後，WK-01 即可登入（`IT02`、`Sales01` 驗證正常）。考場若遇到相同錯誤，請到 Host-01 確認該帳號密碼與「使用者必須在下次登入時變更密碼」是否已取消。
:::

**步驟 35：** 觀察第一次網域帳號登入畫面：115 看到的是靜態的 **Preparing Windows**（沒有全螢幕初次登入動畫），對應 Default Domain Policy 的「顯示首次登入動畫」已停用。

![IT01 首次登入：靜態 Preparing Windows，沒有初次登入動畫](/img/wk-21-preparing-windows.png)

**步驟 36：** 等待桌面載入（115 巢狀磁碟約 1 分多鐘），登入後 **File Explorer** 會自動開啟在 Quick access，對應 Default Domain Policy 使用者設定「在使用者登入時執行這些程式」中的 `explorer.exe`。

![IT01 桌面：登入後 File Explorer 自動開啟](/img/wk-22-explorer-auto.png)

**步驟 37：** 開啟 Microsoft Edge。115 第一次開啟 Edge 會先出現「Welcome to the new Microsoft Edge」→ Enter／繼續 → 新分頁設定按 **Confirm** → 「See your favorites, passwords and more on any device」按 **Continue without signing in**。之後 Edge 自動開啟 `https://www.tyai.com.tw`（Default Domain Policy 的 Edge 首頁 GPP 設定），網址列有鎖頭、沒有憑證警告，頁面顯示藍色兩行字 **崗位號碼：01**、**選手姓名：王小明**。

![WK-01 Edge：首頁自動開啟 https://www.tyai.com.tw，藍色 H3 頁面、無憑證警告](/img/wk-23-edge-homepage.png)

::: note 時區
115 全新 Windows 11 預設時區為 `(UTC-08:00) Pacific Time (US & Canada)`，時鐘會比台灣慢 16 小時。考場可在 **設定 → 時間與語言 → 日期與時間 → 時區** 選 `(UTC+08:00) 台北` 後按 **立即同步**；115 以命令提示字元執行 `tzutil /s "Taipei Standard Time"` 後時鐘顯示正確（見下方指令做法）。
:::

::: details 指令做法（選用）：設定時區
```cmd
tzutil /s "Taipei Standard Time"
```

```cmd
tzutil /g
```
:::

## 8. 瀏覽兩個 HTTPS 站台

### 8.1 `https://www.tyai.com.tw`（IIS）

**步驟 38：** 在 WK-01 的 Edge 首頁已載入 `https://www.tyai.com.tw`（見上圖），顯示藍色 H3 兩行字且無憑證警告，代表 Default Domain Policy 已派送企業根 CA `TYAI-Root-CA` 到 WK-01 受信任根憑證存放區。用命令提示字元一行確認狀態碼：

```cmd
curl.exe -s -I https://www.tyai.com.tw/ | findstr "HTTP/"
```

115 實測輸出 `HTTP/1.1 200 OK`（與下方站台驗證同一張截圖）。

### 8.2 `https://internal.tyai.com.tw`（Fedora-01，需要兩台客體同時開機）

::: warning 測試內部站台時 WK-01 與 Fedora-01 必須同時開機
`internal.tyai.com.tw` 由 Fedora-01 的 Apache 提供，WK-01 要能連線就必須 Fedora-01 也在執行。115 實驗機 Host-01（Proxmox VM 125）為 12 GB RAM，WK-01 4096 MB＋Fedora-01 3072 MB 可同時執行並完成下列驗證；但兩台同時開機時 Host-01 會明顯變慢（啟動 Fedora-01 約等數分鐘才到 GDM），請先確認 Fedora-01 開機完成、`httpd` 服務已啟動，再從 WK-01 測試。考場實體 Host 記憶體通常較充足；若主機記憶體不足而無回應，請先關閉不必要程式，切勿一直重複按啟動。
:::

**步驟 39：** 在 Host-01 的 VirtualBox 管理員啟動 `Fedora-01`（WK-01 保持開機），等待 Fedora-01 開機到 GDM 登入畫面（不必登入，網路與 `httpd` 已啟動）。在 WK-01 開啟 Edge，於網址列輸入：

```text
https://internal.tyai.com.tw
```

**步驟 40：** Edge 顯示 **Sign in to access this site**、`Authorization required by https://internal.tyai.com.tw`，有 Username／Password 欄位（沒有憑證警告）。

![WK-01 Edge 開 https://internal.tyai.com.tw：Sign in to access this site 登入提示](/img/wk-24-internal-prompt.png)

**步驟 41：** 先測試錯誤密碼：Username 輸入 `root`、Password 輸入任意錯密碼（115 用 `WrongPass`）→ Enter；登入提示會重新出現（HTTP 401）。再輸入正確的 `root`／`Skills@2026` → Enter（若出現 Edge「Save password」提示按 **Never**）。

**步驟 42：** 認證成功後頁面顯示 `internal.tyai.com.tw` 與 `Fedora · Fedora-01`（來自 Fedora-01 的 `/var/www/linux` 頁面），網址列有鎖頭、沒有憑證警告。

![WK-01 Edge 以 root/Skills@2026 通過驗證：顯示 internal.tyai.com.tw／Fedora · Fedora-01 頁面](/img/wk-25-internal-page.png)

**步驟 43：** 在 WK-01 的命令提示字元執行四行檢查（錯密碼／正確 root／不帶帳密／www 首頁）：

```cmd
curl.exe -s -I -u root:WrongPass https://internal.tyai.com.tw/ | findstr "HTTP/"
```

```cmd
curl.exe -s -I -u root:Skills@2026 https://internal.tyai.com.tw/ | findstr "HTTP/"
```

```cmd
curl.exe -s -I https://internal.tyai.com.tw/ | findstr "HTTP/"
```

```cmd
curl.exe -s -I https://www.tyai.com.tw/ | findstr "HTTP/"
```

115 實測輸出依序為：`HTTP/1.1 401 Unauthorized`（錯密碼）、`HTTP/1.1 200 OK`（root 正確密碼）、`HTTP/1.1 401 Unauthorized`（無帳密）、`HTTP/1.1 200 OK`（www）。

![WK-01 命令提示字元：internal 錯密碼 401、root 正確 200、無帳密 401、www 200](/img/wk-26-http-status.png)

## 9. 實測範圍摘要（115，2026-12-25）

- **已完成並截圖（Part 1 全部）**：確認 WK-01 設定（4096 MB、2 CPU、EFI+TPM 2.0、120 GB VDI 於 `D:\VMachine\WK-01`、主機磁碟機 F:、Host-Only `08-00-27-80-37-FD`）；Windows 11 專業版英語 ISO 安裝；GUI 分割 C 約 70 GB／D 50 GB；OOBE 本機帳號 `WKUSER`／`Skills@2026`；電腦名稱 `WK-01`；磁碟管理 GUI 標籤 `System (C:)`／`Data (D:)`（並把光碟機代號 D: 改 Z:、格式化分割、指派 D:）；本機 Administrator 停用勾選並重設密碼；`ipconfig /all` 取得保留位址 `172.16.1.220` 與 Host-01 DHCP 主控台保留區／租用截圖；GUI 加入 `tyai.com.tw` 網域並重開機。
- **已完成並截圖（Part 2）**：以 `TYAI\IT01`／`IT2026@` 網域帳號登入；確認沒有初次登入動畫（靜態 Preparing Windows）、登入後檔案總管自動開啟、Edge 首頁自動開啟 `https://www.tyai.com.tw` 且藍色 H3 頁面 200、無憑證警告；Fedora-01 同時開機下 WK-01 瀏覽 `https://internal.tyai.com.tw`：登入提示、錯誤密碼 401、`root`／`Skills@2026` 200 顯示 `/var/www/linux` 頁面且無憑證警告；指令列四項狀態碼 401／200／401／200。
- **115 修正的實驗室狀態**：Host-01 AD 的 `IT01` 密碼先前建立時未存成 `IT2026@`，本輪已重設為 `IT2026@` 並驗證可登入；WK-01 記憶體由 3072 MB 改為 4096 MB 才通過 Windows 11 安裝檢查；WK-01 在此期間加入網域，DHCP 保留區名稱自動更新為 `WK-01.tyai.com.tw`。
- **未實測**： `diskpart` 路徑、繁體中文版 Windows ISO、本機 Administrator 帳號實際登入、NB-01（屬 notebook 章，以 VBox 代替或未實測）。另 Edge 第一次啟動的歡迎／新分頁設定頁為 115 滑鼠點擊確認，未逐一截圖。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 選完 Windows 11 版本出現 `This PC can't run Windows 11` | 虛擬機記憶體只有 3072 MB，低於 Windows 11 的 4 GB 要求；或未開 EFI/TPM | 關機後在 VirtualBox 設定 → 系統 → 主機板把基礎記憶體改為 `4096 MB`；確認 EFI 與 TPM 2.0 |
| 開機顯示 `No bootable option or device was found` 或「虛擬碟片讀取失敗」 | 錯過 `Press any key to boot from CD or DVD` 的幾秒 | 確定光碟機掛的是主機磁碟機 F:（Win11 ISO），機器 → 重設後立即按鍵 |
| 安裝完 D: 是 RAW 沒代號，且 D: 被光碟機佔用 | Windows 11 安裝程式把光碟機配為 D:，50 GB 分割尚未格式化 | 磁碟管理把光碟機改 Z:，格式化 50 GB 分割標籤 Data（NTFS），再指派 D:（第 4 節） |
| C: 標籤不是 System | 安裝程式預設 Local Disk、未填標籤 | 磁碟管理 → C: 右鍵 Properties → General → Label 改 `System` |
| WK-01 拿到 `.100`–`.199` 不是 `.220` | Host-01 DHCP 保留區未建或 MAC 不符 | 在 Host-01 DHCP 建立/修正保留區（MAC `08-00-27-80-37-FD`），WK-01 執行 `ipconfig /release`、`ipconfig /renew` |
| 加入網域出現「The specified domain…」或找不到網域 | WK-01 的 DNS 不是 `172.16.1.254`，或 Host-01 DNS 未啟動 | 以 `ipconfig /all` 確認 DNS；在 Host-01 檢查 DNS 服務與 `www`／`internal` 記錄 |
| 網域帳號登入顯示「The user name or password is incorrect.」 | 密碼輸入錯誤、帳號被鎖定、或 AD 密碼與附表 B 不符 | 確認 Username 欄填 `IT01`、下方顯示 `Sign in to: TYAI`；在 Host-01 AD 確認帳號啟用且密碼為 `IT2026@` |
| 登入畫面左下角看不到 `Other user` | VirtualBox 視窗下方被 Host 工作列遮住 | 按 `右 Ctrl + F` 全螢幕，或調整 VirtualBox 視窗位置 |
| 登入後沒有自動開檔案總管／Edge 首頁不是 www | Default Domain Policy 尚未套用或 GPO 連結錯誤 | 重新開機或執行 `gpupdate /force`，再檢查 `gpresult /r` 與 [登入設定](/guide/logon) |
| 第一次開 Edge 出現歡迎／新分頁設定頁 | Edge 首次啟動精靈 | 完成或跳過歡迎頁、新分頁設定頁，之後首頁政策才會直接顯示 www.tyai.com.tw |
| 連不到 `internal.tyai.com.tw` 或出現 403／逾時 | Fedora-01 沒有同時開機、httpd 未啟動，或請求不是來自 WK-01 | 在 Host-01 啟動 Fedora-01 等 GDM 出現，確認 Fedora `httpd` active；這項驗證必須 WK-01 與 Fedora-01 同時開機 |
| 時間比台灣慢 16 小時 | Windows 11 預設 Pacific Time | 設定 → 時間與語言 → 日期與時間 → 時區選 `(UTC+08:00) 台北`，或使用 `tzutil /s "Taipei Standard Time"` |

### 對應評分

> **第 4 項**：虛擬機名稱 `WK-01`、120 GB（C 70 GB／D 50 GB）、標籤 `System`／`Data`、位於 `D:\VMachine`。
> **第 5、7 項**：加入 `tyai.com.tw`、可用 AD 帳號登入、登入後自動啟動檔案總管、取得 DHCP 保留位址 `172.16.1.220`。
> **第 6 項**：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（root 驗證 200、錯密碼 401）。
