# WK-01（Windows 11）

::: info 本章對應
- 第 4 項：VirtualBox 虛擬機 `WK-01`、磁碟 **120 GB**（C: 70 GB、D: 50 GB）、標籤 `System`／`Data`，全部建置於 `D:\VMachine`
- 第 5 項：加入 `tyai.com.tw` 網域，可用 AD 帳號登入，登入後自動啟動檔案總管且無初次登入動畫
- 第 6 項：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（後者僅限 WK-01 以 root 驗證檢視）
- 第 7 項：由 DHCP 取得保留位址 `172.16.1.220`
- 附表 B：本機 `Administrator` 帳號（密碼未規定，統一設為 `Skills@2026`）
:::

::: tip 圖中的 XX 是崗位號碼
本指南以 **01 號**示範：`WK-01`、`172.16.1.220`。考場實作時，請將 `01` 換成你自己的崗位號碼（試題為 `172.16.XX.220`）。
:::

本章以 115 年英語版 `Win11_English_x64v1.iso`（Windows 11 專業版，實際版本 `10.0.22000.318`）逐一步驟實測。若考場提供的是繁體中文版，按鈕文字會略有不同，但整體流程完全一致。

## 1. 確認 WK-01 虛擬機設定

請先依 [VirtualBox 章](/guide/virtualbox) 建立 `WK-01`，本節僅作開機前最後核對。
- **115 實測畫面（`wk-01-vm-settings.png`）**：基礎記憶體 `4096 MB`、2 CPU、TPM 2.0、EFI 已啟用、視訊記憶體 128 MB／VBoxSVGA、SATA 埠 0 為 `WK-01.vdi`（標準，120.00 GB）、SATA 埠 1 為 `主機磁碟機「F:」`（Windows 11 安裝光碟）、網路介面卡 1 為 **「僅限主機」介面卡** `VirtualBox Host-Only Ethernet Adapter`。

![WK-01 設定：4096 MB、120 GB VDI、主機磁碟機 F:、Host-Only 網路](/img/wk-01-vm-settings.png)

**步驟 1：** 在 VirtualBox 管理員選取 `WK-01`，點選 **設定(S)** 並依下表逐項核對（注意 WK-01 須在關機狀態下才能修改設定）。

| 分頁 | 115 實測值（應與考場附表相符） |
| --- | --- |
| 系統 → 主機板 | 基礎記憶體 `4096 MB`、EFI、TPM 2.0 |
| 系統 → 處理器 | 2 CPU |
| 顯示 → 螢幕 | 視訊記憶體 128 MB、VBoxSVGA |
| 儲存器 → 控制器 SATA | 埠 0 `D:\VMachine\WK-01\WK-01.vdi`（120.00 GB）；埠 1 主機磁碟機 F: |
| 網路 → 介面卡 1 | 「僅限主機」`VirtualBox Host-Only Ethernet Adapter`；MAC `08-00-27-80-37-FD` |

::: warning 記憶體至少 4096 MB，3072 MB 會被 Windows 11 安裝程式擋下
115 初次建立時設定為 `3072 MB`，選完作業系統版本後跳出 **This PC can't run Windows 11**（Windows 11 規定至少需 4 GB RAM）。關機回到 VirtualBox 設定將基礎記憶體調為 `4096 MB` 後，即可順利繼續安裝。試題未規定記憶體；本實驗機 Host-01 為 12 GB 且一次只開一台虛擬機，WK-01 設為 4096 MB 在 3–4 GB 允許範圍內。
:::

::: note 本實驗室的儲存設定（lab-only）
115 實驗室屬 Proxmox 內再跑 VirtualBox 的慢速巢狀磁碟環境，因此在 **儲存器 → 控制器 SATA** 額外勾選了 **使用主機 I/O 快取**（操作詳見 [VirtualBox 章](/guide/virtualbox)）。考場實體 PC 不勾選也能正常安裝，勾選同樣無害。
:::

::: warning 開機「Press any key」只有幾秒
按下 **啟動(T)** 後，畫面出現 `Press any key to boot from CD or DVD` 時須在幾秒內按任意鍵。如果錯過，會跳出 `No bootable option or device was found` 或「虛擬碟片讀取失敗」視窗；此時點選 **機器 → 重設**（或先取消對話框再重開），並在提示出現時立即按鍵即可。
:::

## 2. 安裝 Windows 11 並用 GUI 分成 C 70 GB／D 50 GB

**步驟 2：** 開機按鍵進入 Windows Setup 後，`Language to install`、`Time and currency format` 與 `Keyboard or input method` 維持預設 English (United States)／US，按 **Next**。

**步驟 3：** 依序點選 **Install now** → **I don't have a product key** → 在作業系統清單中選取 **Windows 11 Pro**（注意預設停在 Windows 11 Home）→ **Next** → 勾選 **I accept the Microsoft Software License Terms** → **Next** → 安裝類型選擇 **Custom: Install Windows only (advanced)**。

**步驟 4：** 在「Where do you want to install Windows?」畫面中，確認只看到一顆 `Drive 0 Unallocated Space`，總容量 `120.0 GB`。

![Windows 11 安裝程式：Drive 0 Unallocated Space 120.0 GB](/img/wk-02-disk-unallocated.png)

**步驟 5：** 選取 `Drive 0 Unallocated Space` → 按 **New** → 在 **Size** 欄輸入 `71680`（單位 MB，即 70 GB）→ 按 **Apply**。跳出「Windows might create additional partitions for system files.」提示時按 **OK**。

**步驟 6：** 此時清單會出現 `Drive 0 Partition 1`（100.0 MB System）、`Partition 2`（16.0 MB MSR）、`Partition 3`（69.9 GB Primary），以及剩下的約 `50.0 GB` `Unallocated Space`。

![分成 C 約 70 GB 後：100 MB、16 MB MSR、69.9 GB Primary、50 GB 未配置空間](/img/wk-03-partitions-c70.png)

**步驟 7：** 選取剩下的 `Drive 0 Unallocated Space` → 按 **New** → 維持預設大小（約 50 GB）→ 按 **Apply**，建立為 `Drive 0 Partition 4`（`50.0 GB`）。

![四個分割：100 MB、16 MB MSR、69.9 GB Primary、50.0 GB Primary](/img/wk-04-partitions-both.png)

**步驟 8：** 務必點選 **70 GB 的 Partition 3** 再按 **Next**（若誤選 50 GB 的 Partition 4，下方會提示「To install this version of Windows, the system drive needs to be 52 GB or larger.」）。

**步驟 9：** 系統開始複製檔案並安裝，畫面會依序經過 `Copying Windows files`、`Getting files ready for installation`、`Installing features`、`Installing updates`、`Finishing up`，完成後自動重新開機。

![Windows 11 安裝程式：Copying Windows files](/img/wk-05-installing.png)

::: note 實際容量換算
安裝程式顯示 `69.9 GB`、進系統後磁碟管理顯示 `69.29 GB`，是因為 100 MB EFI、16 MB MSR 以及安裝時自動建立的約 604 MB Recovery 分割佔去部分空間。WK-01 虛擬硬碟總容量仍是 VirtualBox 設定的 120 GB，而資料分割為 `50.00 GB`（114 年同版 ISO 建立 70 GB 分割後亦會自動保留 Recovery 空間）。本節全程透過 GUI 完成，舊稿的 `diskpart` 指令做法 115 未使用，保留於下方供選用。
:::

::: details 指令做法（選用，115 未重測）
在安裝程式按 `Shift + F10` 開啟命令提示字元，以 `diskpart` 進行分割（UEFI 模式；若為 BIOS/MBR 則不需 efi/msr 相關指令）：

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

115 重開機後會停在 **Getting ready** 數分鐘（巢狀磁碟較慢，請耐心等候），隨後進入首次設定（OOBE）。

**步驟 10：** 地區選 **United States** → **Yes**；鍵盤配置選 **US** → **Yes**；第二鍵盤配置頁按 **Skip**。

**步驟 11：** 網路頁顯示 `tyai.com.tw` 與 `No Internet`。點選左下角 **I don't have internet**，下一頁點選 **Continue with limited setup**。

![OOBE 網路頁：tyai.com.tw 顯示 No Internet，選 I don't have internet](/img/wk-06-oobe-network.png)

![OOBE：Continue with limited setup（先建立本機帳號）](/img/wk-07-oobe-limited.png)

**步驟 12：** 在「Who's going to use this device?」的 **Enter your name** 輸入本機帳號 `WKUSER`（試題未規定本機帳號名稱，本指南以 `WKUSER` 示範）→ 按 **Next**。

![OOBE：Enter your name 輸入 WKUSER](/img/wk-08-oobe-account.png)

**步驟 13：** 在「Create a super memorable password」輸入 `Skills@2026`（試題未規定密碼者統一用 `Skills@2026`）→ **Next**；接著於 **Confirm your password** 再輸入一次 `Skills@2026` → **Next**。

![OOBE：Create a super memorable password 頁（輸入 Skills@2026）](/img/wk-09-oobe-password.png)

**步驟 14：** 在「Now add security questions」的三題下拉選單各任選一題（115 挑選了三個不同問題），答案皆輸入自己記得的內容（示範 `Lab2026`）→ 按 **Next**。

![OOBE：安全性問題頁（圖為第 3 題與示範答案 Lab2026）](/img/wk-10-oobe-security.png)

**步驟 15：** 在「Choose privacy settings for your device」頁面捲到最下方，按 **Accept**。

![OOBE：隱私權設定頁，最下方按 Accept](/img/wk-11-oobe-privacy.png)

**步驟 16：** 等待 `Good things coming your way` 結束後，即可進入 Windows 11 桌面（此時以 `WKUSER` 登入）。

![Windows 11 本機帳號 WKUSER 桌面](/img/wk-12-desktop-local.png)

### 把電腦名稱改為 `WK-01`

**步驟 17：** 按 `Win + R` 輸入 `sysdm.cpl` → Enter 開啟 **System Properties** → 按 **Change…** → 在 **Computer name** 輸入 `WK-01` → **OK**。跳出「You must restart your computer to apply these changes」時按 **OK**，關閉 System Properties 後重新開機（可在桌面按 `Alt + F4` 開啟 Shut Down Windows，選 **Restart** → **OK**，或透過開始 → 電源 → 重新啟動）。

![Computer Name/Domain Changes：Computer name 改為 WK-01](/img/wk-13-rename.png)

**步驟 18：** 重新開機後以本機帳號 `WKUSER`／`Skills@2026` 登入，確認 `WK-01` 名稱已生效並檢查網路。按 `Win + R` 輸入 `cmd` → Enter，執行：

```cmd
ipconfig /all
```

- **115 實測結果（`wk-14-ipconfig.png`）**：`Host Name` 為 `WK-01`、`Connection-specific DNS Suffix` 為 `tyai.com.tw`、網卡描述為 `Intel(R) PRO/1000 MT Desktop Adapter`、`Physical Address` 為 `08-00-27-80-37-FD`、`DHCP Enabled` 為 `Yes`、`IPv4 Address` 為 `172.16.1.220 (Preferred)`、子網路遮罩 `255.255.255.0`、`Default Gateway`／`DHCP Server`／`DNS Servers` 均為 `172.16.1.254`；`Lease Obtained` 為 `12/25/2026 5:42:57 AM`、`Lease Expires` 為 `1/2/2027 5:42:57 AM`（保留區租用）。

![WK-01 命令提示字元 ipconfig /all：Host Name WK-01、IP 172.16.1.220、MAC 08-00-27-80-37-FD、DNS 172.16.1.254](/img/wk-14-ipconfig.png)

::: warning 事先在 Host-01 建立 DHCP 保留區
WK-01 要取得 `.220`，Host-01 的 DHCP 領域 `TYAI-LAN` → **保留區** 必須先建立好綁定 MAC `08-00-27-80-37-FD`、IP `172.16.1.220` 的項目（作法見 [DHCP 章](/guide/dhcp) 步驟 3；115 實測截圖 `dhcp-09-reservation.png`）。若先開機才補建保留區，請在 WK-01 執行 `ipconfig /release` 與 `ipconfig /renew`。
- **實測結果**：WK-01 加入網域後，Host-01 DHCP 主控台的 **位址租用** 會自動更新顯示名稱 `WK-01.tyai.com.tw`、IP `172.16.1.220`、租用到期「保留區(使用中)」、唯一識別碼 `080027803…`（`wk-27-dhcp-lease.png`）。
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

115 安裝完成後開啟 **磁碟管理** 會發現：C:（`Local Disk`）尚未命名標籤，50 GB 分割為 **RAW 且無磁碟機代號**，而光碟機 `CCCOMA_X64FRE_EN-US_DV9` 佔用了 `(D:)`。因此須先將光碟機移開，再格式化資料分割並指派 D:，最後為 C: 加上 `System` 標籤。

**步驟 19：** 在 WK-01 按 `Win + R` 輸入 `diskmgmt.msc` → Enter 開啟 **Disk Management**。確認磁碟 0 包含 100 MB EFI、約 69 GB NTFS C:、約 604 MB Recovery、50 GB RAW，且光碟機目前佔用 `(D:)`。

**步驟 20：** 在下方 **CD-ROM 0** 的光碟機方塊（`CCCOMA_X64FRE_EN-US_DV9 (D:)`）上按右鍵 → **Change Drive Letter and Paths…** → **Change…** → 下拉改選 `Z:` → **OK**。跳出「Some programs that rely on drive letters might not run correctly.」警告時按 **Yes**，光碟機即改為 `(Z:)`，空出 `D:` 代號。

**步驟 21：** 對磁碟 0 的 50 GB RAW 分割按右鍵 → **Format…** → **Volume label** 輸入 `Data`、**File system** 確認 `NTFS`、勾選 **Perform a quick format** → **OK**；確認「Formatting this volume will erase all data on it.」後按 **OK**。完成後該磁碟區顯示為 `Data`、NTFS。

**步驟 22：** 對 `Data` 磁碟區按右鍵 → **Change Drive Letter and Paths…** → **Add…** → 選取 **Assign the following drive letter**，確認下拉選單為 `D:` → 按 **OK** → **OK**，即變為 `Data (D:)`。

**步驟 23：** 對 C: 磁碟區按右鍵 → **Properties** → 於 **General** 分頁最上方的 **Label** 欄輸入 `System` → 按 **OK**，標籤即更新為 `System (C:)`。

**步驟 24：** 關閉前核對 Disk Management，確認顯示為 `System (C:)`（69.29 GB NTFS）、`Data (D:)`（50.00 GB NTFS）與光碟機 `(Z:)`。

![115 磁碟管理：System (C:) 69.29 GB NTFS、Data (D:) 50.00 GB NTFS、CD-ROM (Z:)](/img/wk-15-disk-management.png)

::: details 指令做法（選用）
可在 WK-01 的 PowerShell 執行 `Get-Volume | Format-Table DriveLetter, FileSystemLabel, FileSystem, Size` 確認。若要以指令調整，對應 114 年做法為執行 `Set-Volume -DriveLetter C -NewFileSystemLabel "System"`，並先移開佔用 D: 的光碟機，再格式化第 5 分割並指派為 D:（114 年曾測，115 以上述 GUI 實測為準）。
:::

## 5. 設定本機 `Administrator` 帳號

附表 B 指定的 WK-xx 管理帳號為本機 `Administrator`，密碼未規定故設為 `Skills@2026`。Windows 11 預設停用 Administrator，需手動啟用並設密碼。

**步驟 25：** 按 `Win + R` 輸入 `lusrmgr.msc` → Enter，開啟 **Local Users and Groups (Local)** → 點選 **Users**。

**步驟 26：** 對 **Administrator** 按右鍵 → **Properties** → 取消勾選 **Account is disabled**（可維持勾選 **Password never expires**）→ 按 **OK**。

**步驟 27：** 再次對 **Administrator** 按右鍵 → **Set Password…** → 警告視窗按 **Proceed** → **New password** 與 **Confirm password** 皆輸入 `Skills@2026` → **OK** → 看到「The password has been set.」按 **OK**。

![Local Users and Groups：Administrator 密碼已設定（The password has been set.）](/img/wk-16-admin-password.png)

::: note 115 實測範圍
115 已透過 GUI 取消停用勾選並完成本機 Administrator 密碼設定（如上圖）；本輪未另行登出改以本機 Administrator 帳號登入測試。
:::

## 6. 加入網域 `tyai.com.tw`

**步驟 28：** 在 WK-01（使用本機 `WKUSER` 帳號）按 `Win + R` 輸入 `sysdm.cpl` → Enter，在 **System Properties** 的 **Computer Name** 分頁確認 Full computer name 為 `WK-01`、Workgroup 為 `WORKGROUP`，接著按 **Change…**。

**步驟 29：** 在 **Computer Name/Domain Changes** 的 **Member of** 點選 **Domain**，輸入 `tyai.com.tw` → 按 **OK**。

**步驟 30：** 在 **Windows Security** 的 **Computer Name/Domain Changes** 認證視窗中，**User name** 輸入 `TYAI\Administrator`、**Password** 輸入 `Skills@2026` → 按 **OK**。

![加入網域認證：使用者名稱 TYAI\Administrator、密碼 Skills@2026](/img/wk-17-domain-credentials.png)

**步驟 31：** 出現「Welcome to the tyai.com.tw domain.」按 **OK**，接著出現「You must restart your computer to apply these changes」再按 **OK**。關閉 Computer Name/Domain Changes（或按 Esc）後，確認 System Properties 已顯示 Full computer name `WK-01.tyai.com.tw`、Domain `tyai.com.tw`（下方提示「Changes take effect after you restart this computer.」），按 **Close**。

![Windows 網域加入成功：Welcome to the tyai.com.tw domain.](/img/wk-18-domain-welcome.png)

![System Properties：Full computer name WK-01.tyai.com.tw、Domain tyai.com.tw](/img/wk-19-domain-joined.png)

**步驟 32：** 重新開機 WK-01（例如於桌面按 `Alt + F4` 選 **Restart** → **OK**，或點選開始 → 電源 → 重新啟動）。若系統跳出「Microsoft Windows You must restart your computer…」視窗，直接按 **Restart Now**。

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

**步驟 33：** WK-01 重新開機回到登入畫面時，若左下角只看到 `WKUSER`，請先將 VirtualBox 切換到全螢幕（按 `右 Ctrl + F` 或點選 **檢視 → 全螢幕模式**），避免左下角的 **Other user** 被工作列擋住，接著點選 **Other user**。

**步驟 34：** 在 **Other user** 畫面確認下方顯示 **Sign in to: TYAI**。**Username** 輸入 `IT01`、**Password** 輸入 `IT2026@` → 按 Enter 登入。

![Other user 登入畫面：Username、Password、Sign in to: TYAI](/img/wk-20-other-user.png)

::: tip 登入失敗先查 AD 帳號
115 實測第一次以 `IT01`／`IT2026@` 登入時曾跳出「The user name or password is incorrect.」。檢查 Host-01 的 AD 後發現 `IT01` 雖為 Enabled、未鎖定且密碼未過期，但先前建立 `IT01` 時密碼欄位並未確實存成 `IT2026@`。在 Host-01 重設 `IT01` 密碼為附表 B 的 `IT2026@` 後，WK-01 即順利登入（`IT02` 與 `Sales01` 也驗證正常）。考場若遇到相同訊息，請先回 Host-01 核對該帳號密碼，並確認已取消勾選「使用者必須在下次登入時變更密碼」。
:::

**步驟 35：** 觀察首次以網域帳號登入的畫面：115 實測為靜態的 **Preparing Windows**，沒有出現全螢幕初次登入動畫，代表 Default Domain Policy 的「顯示首次登入動畫」已成功停用。

![IT01 首次登入：靜態 Preparing Windows，沒有初次登入動畫](/img/wk-21-preparing-windows.png)

**步驟 36：** 稍候桌面載入完成（115 巢狀磁碟約需 1 分多鐘），登入後 **File Explorer** 會自動開啟並停在 Quick access，對應 Default Domain Policy 使用者設定「在使用者登入時執行這些程式」中的 `explorer.exe`。

![IT01 桌面：登入後 File Explorer 自動開啟](/img/wk-22-explorer-auto.png)

**步驟 37：** 開啟 Microsoft Edge。首次啟動會先經過精靈畫面：「Welcome to the new Microsoft Edge」按 Enter／繼續 → 新分頁設定按 **Confirm** → 「See your favorites, passwords and more on any device」按 **Continue without signing in**。完成後 Edge 會自動開啟 `https://www.tyai.com.tw`（由 Default Domain Policy 的 Edge 首頁 GPP 套用），網址列顯示鎖頭且沒有憑證警告，頁面呈現藍色兩行字 **崗位號碼：01** 與 **選手姓名：王小明**。

![WK-01 Edge：首頁自動開啟 https://www.tyai.com.tw，藍色 H3 頁面、無憑證警告](/img/wk-23-edge-homepage.png)

::: note 時區
115 全新安裝的 Windows 11 預設時區為 `(UTC-08:00) Pacific Time (US & Canada)`，會比台灣時間慢 16 小時。考場可至 **設定 → 時間與語言 → 日期與時間 → 時區** 改選 `(UTC+08:00) 台北` 後按 **立即同步**；115 實測於命令提示字元執行 `tzutil /s "Taipei Standard Time"` 後，系統時鐘即顯示正確（見下方指令）。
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

**步驟 38：** 前一步驟中 Edge 首頁已自動載入 `https://www.tyai.com.tw`（見上圖），顯示藍色 H3 兩行字且沒有憑證警告，代表 Default Domain Policy 已將企業根 CA `TYAI-Root-CA` 派送至 WK-01 的受信任根憑證存放區。可再於命令提示字元執行一行指令確認狀態碼：

```cmd
curl.exe -s -I https://www.tyai.com.tw/ | findstr "HTTP/"
```

- **115 實測結果**：輸出 `HTTP/1.1 200 OK`（見下方站台驗證截圖）。

### 8.2 `https://internal.tyai.com.tw`（Fedora-01，需要兩台客體同時開機）

::: warning 測試內部站台時 WK-01 與 Fedora-01 必須同時開機
`internal.tyai.com.tw` 由 Fedora-01 的 Apache 提供服務，因此測試時兩台虛擬機必須同時處於開機狀態。
- **實驗室環境提醒**：115 實驗機 Host-01（Proxmox VM 125）配 12 GB RAM，同時開啟 WK-01（4096 MB）與 Fedora-01（3072 MB）可完成驗證，但 Host-01 會明顯變慢（啟動 Fedora-01 約需等數分鐘才會到達 GDM）；請先確認 Fedora-01 已開完機且 `httpd` 正常運作，再從 WK-01 連線。考場實體 Host 記憶體通常較寬裕；若遇主機資源吃緊而暫時無回應，請先關閉不必要程式，切勿反覆連點啟動。
:::

**步驟 39：** 保持 WK-01 開機，到 Host-01 的 VirtualBox 管理員啟動 `Fedora-01`，等到 Fedora-01 進入 GDM 登入畫面即可（不需登入，網路與 `httpd` 皆已就緒）。接著在 WK-01 開啟 Edge，於網址列輸入：

```text
https://internal.tyai.com.tw
```

**步驟 40：** Edge 不會出現憑證警告，而是直接彈出 **Sign in to access this site** 與 `Authorization required by https://internal.tyai.com.tw` 的帳密輸入視窗。

![WK-01 Edge 開 https://internal.tyai.com.tw：Sign in to access this site 登入提示](/img/wk-24-internal-prompt.png)

**步驟 41：** 先驗證錯誤密碼會被擋下：Username 輸入 `root`、Password 輸入任意錯誤密碼（115 使用 `WrongPass`）→ Enter，登入視窗會再次彈出（HTTP 401）。接著輸入正確帳密 `root`／`Skills@2026` → Enter（若 Edge 詢問「Save password」可按 **Never**）。

**步驟 42：** 驗證通過後，頁面顯示 `internal.tyai.com.tw` 與 `Fedora · Fedora-01`（來自 Fedora-01 的 `/var/www/linux`），且網址列有鎖頭、無憑證警告。

![WK-01 Edge 以 root/Skills@2026 通過驗證：顯示 internal.tyai.com.tw／Fedora · Fedora-01 頁面](/img/wk-25-internal-page.png)

**步驟 43：** 開啟 WK-01 命令提示字元，執行以下四行指令分別測試「錯密碼／正確 root／不帶帳密／www 首頁」：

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

- **115 實測結果**：依序回傳 `HTTP/1.1 401 Unauthorized`（錯密碼）、`HTTP/1.1 200 OK`（root 正確密碼）、`HTTP/1.1 401 Unauthorized`（無帳密）與 `HTTP/1.1 200 OK`（www）。

![WK-01 命令提示字元：internal 錯密碼 401、root 正確 200、無帳密 401、www 200](/img/wk-26-http-status.png)

## 9. 實測範圍摘要（115，2026-12-25）

- **已完成並截圖（Part 1 全部）**：核對 WK-01 設定（4096 MB、2 CPU、EFI+TPM 2.0、120 GB VDI 位於 `D:\VMachine\WK-01`、主機磁碟機 F:、Host-Only `08-00-27-80-37-FD`）；英語版 ISO 安裝 Windows 11 專業版；GUI 分割 C 約 70 GB／D 50 GB；OOBE 建立本機帳號 `WKUSER`／`Skills@2026`；更改電腦名稱為 `WK-01`；於磁碟管理以 GUI 設定 `System (C:)`／`Data (D:)`（先將光碟機改為 Z:，再格式化資料分割並指派 D:）；取消本機 Administrator 停用勾選並重設密碼；以 `ipconfig /all` 確認取得保留位址 `172.16.1.220`，同步截圖 Host-01 DHCP 主控台保留區與租用狀態；透過 GUI 加入 `tyai.com.tw` 網域並重新開機。
- **已完成並截圖（Part 2）**：以網域帳號 `TYAI\IT01`／`IT2026@` 登入，確認無初次登入動畫（靜態 Preparing Windows）、登入後自動開啟檔案總管、Edge 首頁自動載入 `https://www.tyai.com.tw`（藍色 H3 頁面 200、無憑證警告）；在 Fedora-01 同時開機狀態下，從 WK-01 連線 `https://internal.tyai.com.tw` 完成登入提示、錯誤密碼 401、`root`／`Skills@2026` 200 顯示 `/var/www/linux` 頁面（無憑證警告），以及命令列四項狀態碼 401／200／401／200 驗證。
- **115 過程修正**：Host-01 AD 的 `IT01` 密碼先前未確實存成 `IT2026@`，本輪已重設為 `IT2026@` 並驗證登入；WK-01 記憶體由 3072 MB 調至 4096 MB 後通過 Windows 11 安裝檢查；WK-01 加入網域後，DHCP 保留區名稱自動更新為 `WK-01.tyai.com.tw`。
- **未實測**：`diskpart` 指令分割流程、繁體中文版 Windows ISO、以本機 Administrator 帳號實際登入，以及 NB-01（屬 notebook 章，以 VBox 代替或未實測）。此外，Edge 首次啟動的歡迎與新分頁設定頁皆於 115 實際滑鼠點擊通過，但未逐頁截圖。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 選完 Windows 11 版本出現 `This PC can't run Windows 11` | 虛擬機記憶體僅 3072 MB，未達 Windows 11 的 4 GB 門檻，或未啟用 EFI/TPM | 先關機，至 VirtualBox 設定 → 系統 → 主機板將基礎記憶體改為 `4096 MB`，並確認已開啟 EFI 與 TPM 2.0 |
| 開機顯示 `No bootable option or device was found` 或「虛擬碟片讀取失敗」 | 錯過 `Press any key to boot from CD or DVD` 的按鍵時機 | 確認光碟機已掛載主機磁碟機 F:（Win11 ISO），點選機器 → 重設後立即按任意鍵 |
| 安裝完 D: 為 RAW 且無代號，D: 被光碟機佔用 | Windows 11 安裝程式將光碟機分配為 D:，且 50 GB 分割尚未格式化 | 至磁碟管理把光碟機改為 Z:，將 50 GB 分割格式化並設標籤為 Data（NTFS），再指派為 D:（見第 4 節） |
| C: 標籤不是 System | 安裝程式預設為 Local Disk，未主動填寫標籤 | 開啟磁碟管理 → 對 C: 按右鍵 Properties → General → Label 改為 `System` |
| WK-01 拿到 `.100`–`.199` 而非 `.220` | Host-01 的 DHCP 保留區尚未建立或綁錯 MAC | 至 Host-01 DHCP 建立或修正保留區（MAC `08-00-27-80-37-FD`），再到 WK-01 執行 `ipconfig /release` 與 `ipconfig /renew` |
| 加入網域出現「The specified domain…」或找不到網域 | WK-01 的 DNS 未指向 `172.16.1.254`，或 Host-01 DNS 服務未啟動 | 以 `ipconfig /all` 核對 DNS，並至 Host-01 檢查 DNS 服務與 `www`／`internal` 記錄 |
| 網域帳號登入顯示「The user name or password is incorrect.」 | 密碼打錯、帳號鎖定，或 AD 密碼與附表 B 不符 | 確認 Username 填 `IT01` 且下方顯示 `Sign in to: TYAI`，並至 Host-01 AD 確認帳號已啟用且密碼為 `IT2026@` |
| 登入畫面左下角看不到 `Other user` | VirtualBox 視窗底部被 Host 工作列遮擋 | 按 `右 Ctrl + F` 切換全螢幕，或調整 VirtualBox 視窗位置 |
| 登入後沒自動開啟檔案總管／Edge 首頁不是 www | Default Domain Policy 尚未套用或 GPO 連結有誤 | 重新開機或執行 `gpupdate /force`，並用 `gpresult /r` 與 [登入設定](/guide/logon) 核對 |
| 第一次開 Edge 出現歡迎／新分頁設定頁 | Edge 首次啟動精靈 | 依步驟完成或略過歡迎頁與新分頁設定頁，之後首頁原則即會直接開啟 www.tyai.com.tw |
| 連不到 `internal.tyai.com.tw` 或遇到 403／逾時 | Fedora-01 未同時開機、httpd 未啟動，或請求來源 IP 不是 WK-01 | 至 Host-01 啟動 Fedora-01 等候 GDM 出現並確認 Fedora `httpd` 為 active；本測試須讓 WK-01 與 Fedora-01 同時開機 |
| 系統時間比台灣慢 16 小時 | Windows 11 預設為 Pacific Time | 至 設定 → 時間與語言 → 日期與時間 → 時區改選 `(UTC+08:00) 台北`，或執行 `tzutil /s "Taipei Standard Time"` |

### 對應評分

> **第 4 項**：虛擬機名稱 `WK-01`、容量 120 GB（C 70 GB／D 50 GB）、標籤 `System`／`Data`，位於 `D:\VMachine`。
> **第 5、7 項**：加入 `tyai.com.tw`、可用 AD 帳號登入、登入後自動啟動檔案總管，並取得 DHCP 保留位址 `172.16.1.220`。
> **第 6 項**：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（root 驗證回 200、錯密碼回 401）。
