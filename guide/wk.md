# WK-01（Windows 11）

::: info 本章對應
- 第 4 項：VirtualBox 虛擬機 `WK-01`、磁碟 **120 GB**（C: 70 GB、D: 50 GB）、標籤 `System`／`Data`，全部建置於 `D:\VMachine`
- 第 5 項：網路介面名稱 `LAN`、加入 `tyai.com.tw` 網域，可用 AD 帳號登入，登入後自動啟動檔案總管且無初次登入動畫
- 第 6 項：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（後者僅限 WK-01 以 root 驗證檢視）
- 第 7 項：由 DHCP 取得保留位址 `172.16.1.220`
- 附表 A：本機 `Administrator` 帳號（密碼未規定，統一設為 `Skills@2026`）
:::

::: tip 圖中的 XX 是崗位號碼
本指南以 **01 號**示範：`WK-01`、`172.16.1.220`。主機名稱用兩位崗位號碼，IP 第三段不補零。
:::

本章以 115 年英語版 `Win11_English_x64v1.iso`（Windows 11 專業版，實際版本 `10.0.22000.318`）實測。若考場提供的是繁體中文版，按鈕文字會略有不同，整體流程相同。

## 1. 確認 WK-01 虛擬機設定

依 [VirtualBox 章](/guide/virtualbox) 建立 `WK-01`。開機前先核對記憶體、網路介面卡與 Host-01 的 DHCP 保留區。

**步驟 1：** 確認 WK-01 已關機，才能修改設定。在 VirtualBox 管理員選取 `WK-01`，按 **設定(S)**，依下表核對。

| 分頁 | 設定範例（介面卡、安裝媒體與 MAC 請依自己的電腦核對） |
| --- | --- |
| 系統 → 主機板 | 基礎記憶體 `4096 MB`、EFI、TPM 2.0 |
| 系統 → 處理器 | 2 CPU |
| 顯示 → 螢幕 | 視訊記憶體 128 MB、VBoxSVGA |
| 儲存器 → 控制器 SATA | 埠 0 `D:\VMachine\WK-01\WK-01.vdi`（標準，120.00 GB）<br>埠 1 Windows 11 ISO 或安裝光碟（圖中為主機磁碟機 F:） |
| 網路 → 介面卡 1 | 「僅限主機」`VirtualBox Host-Only Ethernet Adapter`。記下介面卡 1 顯示的 12 碼 MAC 位址 |

**實體 LAN 例外（未實測）**：若依[系統基礎步驟 3](/guide/system-basics#步驟-3-設定-virtualbox-host-only-網卡-lan) 使用實體 LAN，請選「橋接介面卡」並指定接 LAN 的實體網卡，切勿橋接到 WAN。

::: warning 基礎記憶體至少要設為 4096 MB
Windows 11 至少需要 4 GB RAM。若設為 `3072 MB`，選完版本會出現 **This PC can't run Windows 11**。請關機，回到 VirtualBox 將基礎記憶體改為 `4096 MB`，再繼續安裝。試題未規定記憶體容量。
:::

::: warning 開機前先在 Host-01 建立 DHCP 保留區
在 Host-01 的 DHCP 領域 `TYAI-LAN` → **保留區**，將 WK-01 的網路介面卡 MAC 位址綁定到 `172.16.1.220`。請使用剛記下的 MAC 位址。做法見 [DHCP 章](/guide/dhcp) 步驟 3。
:::

::: details 115 實測的虛擬機設定
Host-01 有 12 GB RAM，安裝時一次只開一台虛擬機。WK-01 設為 4096 MB，符合 Windows 11 至少 4 GB 的需求。下圖的虛擬硬碟為 `WK-01.vdi`。

![WK-01 設定：4096 MB、120 GB VDI、主機磁碟機 F:、Host-Only 網路](/img/wk-01-vm-settings.png)

115 實測在 **儲存器 → 控制器 SATA** 勾選 **使用主機 I/O 快取**（見 [VirtualBox 章](/guide/virtualbox)）。
:::

## 2. 安裝 Windows 11 並用 GUI 分成 C 70 GB／D 50 GB

::: warning 開機提示只會出現幾秒
按 **啟動(T)**，看到 `Press any key to boot from CD or DVD` 就立刻按任意鍵。

若錯過提示，可能會看到 `No bootable option or device was found` 或「虛擬機器開機失敗」（115 實測為「虛擬碟片讀取失敗」）。按 **機器 → 重設**，或先取消對話框再重新開機，看到提示就按任意鍵。
:::

**步驟 2：** 進入 Windows Setup 後，`Language to install`、`Time and currency format` 與 `Keyboard or input method` 維持預設的 English (United States)／US，按 **Next**。

**步驟 3：** 按 **Install now** → **I don't have a product key**。清單預設選取 Windows 11 Home，請改選 **Windows 11 Pro**，按 **Next**。

勾選 **I accept the Microsoft Software License Terms** → **Next**，安裝類型選 **Custom: Install Windows only (advanced)**。

**步驟 4：** 在「Where do you want to install Windows?」確認清單只有 `Drive 0 Unallocated Space`，總容量為 `120.0 GB`。

![Windows 11 安裝程式：Drive 0 Unallocated Space 120.0 GB](/img/wk-02-disk-unallocated.png)

**步驟 5：** 選取 `Drive 0 Unallocated Space` → 按 **New** → 在 **Size** 欄輸入 `71680`（單位 MB，即 70 GB）→ 按 **Apply**。跳出「Windows might create additional partitions for system files.」提示時按 **OK**。

**步驟 6：** 核對分割區清單，確認還有約 `50.0 GB` 的 `Unallocated Space`。

| 分割區 | 容量 | 類型 |
| --- | --- | --- |
| `Drive 0 Partition 1` | 100.0 MB | System |
| `Partition 2` | 16.0 MB | MSR |
| `Partition 3` | 69.9 GB | Primary |

![分成 C 約 70 GB 後：100 MB、16 MB MSR、69.9 GB Primary、50 GB 未配置空間](/img/wk-03-partitions-c70.png)

**步驟 7：** 選取剩下的 `Drive 0 Unallocated Space` → 按 **New** → 維持預設大小（約 50 GB）→ 按 **Apply**，建立為 `Drive 0 Partition 4`（`50.0 GB`）。

![四個分割：100 MB、16 MB MSR、69.9 GB Primary、50.0 GB Primary](/img/wk-04-partitions-both.png)

**步驟 8：** 選取 **Partition 3（約 70 GB）**，按 **Next**。若誤選 50 GB 的 Partition 4，下方會提示「To install this version of Windows, the system drive needs to be 52 GB or larger.」。

**步驟 9：** 系統開始複製檔案並安裝，畫面會依序經過 `Copying Windows files`、`Getting files ready for installation`、`Installing features`、`Installing updates`、`Finishing up`，完成後自動重新開機。

![Windows 11 安裝程式：Copying Windows files](/img/wk-05-installing.png)

::: details 為什麼 C: 不足 70 GB？
安裝程式顯示 `69.9 GB`，進入系統後磁碟管理顯示 `69.29 GB`。100 MB EFI、16 MB MSR 和安裝時自動建立的約 604 MB Recovery 分割區都會占用空間。虛擬硬碟總容量仍為 120 GB，資料分割區為 `50.00 GB`。114 年使用同版 ISO 建立 70 GB 分割區時，也會自動保留 Recovery 空間。
:::

本章使用 UEFI 模式與全新的 120 GB 虛擬硬碟。依步驟 4–8 分割後，請留到第 4 節再格式化約 50 GB 的資料分割區並指派 D:。

## 3. 首次開機（OOBE）與本機帳號 `WKUSER`

重新開機後，等 **Getting ready** 結束，進入首次設定（OOBE）。115 實測這一步等了幾分鐘。

::: tip 先將 VirtualBox 切換為全螢幕
點選 **檢視 → 全螢幕模式**，在資訊視窗按 **Enter**。再按右上角「滑鼠整合…」與「自動擷取鍵盤…」通知面板各自的 **×**，關閉通知。在 1024×768 等較小的畫面上，工作列或右下角的通知面板可能會遮住 **Yes** 等按鈕。
:::

**步驟 10：** 地區選 **United States** → **Yes**；鍵盤配置選 **US** → **Yes**；第二鍵盤配置頁按 **Skip**。

**步驟 11：** 網路頁顯示 `tyai.com.tw` 與 `No Internet`。點選左下角 **I don't have internet**，下一頁點選 **Continue with limited setup**。

![OOBE 網路頁：tyai.com.tw 顯示 No Internet，選 I don't have internet](/img/wk-06-oobe-network.png)

![OOBE：Continue with limited setup（先建立本機帳號）](/img/wk-07-oobe-limited.png)

**步驟 12：** 在「Who's going to use this device?」的 **Enter your name** 輸入 `WKUSER`，按 **Next**。試題未規定本機帳號名稱。

![OOBE：Enter your name 輸入 WKUSER](/img/wk-08-oobe-account.png)

**步驟 13：** 在「Create a super memorable password」輸入 `Skills@2026`，按 **Next**。在 **Confirm your password** 再輸入一次，按 **Next**。試題未指定密碼時，本指南統一使用 `Skills@2026`。

![OOBE：Create a super memorable password 頁（輸入 Skills@2026）](/img/wk-09-oobe-password.png)

**步驟 14：** 在「Now add security questions」逐頁回答三題（`Security question (1 of 3)` 到 `3 of 3`）。每頁從下拉選單任選一題，在 **Your answer** 輸入自己記得的答案，按 **Next**。115 實測選了三個不同的問題，示範答案為 `Lab2026`。

![OOBE：安全性問題頁（圖為第 3 題與示範答案 Lab2026）](/img/wk-10-oobe-security.png)

**步驟 15：** 在「Choose privacy settings for your device」頁面捲到最下方，按 **Accept**。

![OOBE：隱私權設定頁，最下方按 Accept](/img/wk-11-oobe-privacy.png)

**步驟 16：** 等畫面依序顯示 `Hi.`、`This might take a few minutes.`、`Good things coming your way.`，接著就會以 `WKUSER` 進入 Windows 11 桌面。115 巢狀環境每個階段約需 1–2 分鐘。

![Windows 11 本機帳號 WKUSER 桌面](/img/wk-12-desktop-local.png)

### 把電腦名稱改為 `WK-01`

**步驟 17：** 按 `Win + R`，輸入 `sysdm.cpl`，按 Enter 開啟 **System Properties**。按 **Change…**，在 **Computer name** 輸入 `WK-01`，按 **OK**。

看到「You must restart your computer to apply these changes」後按 **OK**，關閉 System Properties。回到桌面按 `Alt + F4` 開啟 Shut Down Windows，選 **Restart** → **OK**，也可選開始 → 電源 → 重新啟動。

![Computer Name/Domain Changes：Computer name 改為 WK-01](/img/wk-13-rename.png)

**步驟 18：** 重新開機後，以本機帳號 `WKUSER`／`Skills@2026` 登入。

**步驟 18-1：** 附表 A 指定 WK-01 的網路介面名稱為 `LAN`。在 WK-01 按 `Win + R`，輸入 `ncpa.cpl`，按 Enter。對連到 Host-01 LAN 的 **Ethernet** 按右鍵 → **Rename**（或選單上方動作列的 **Rename this connection**），輸入 `LAN`，按 Enter。保留自動取得 IP 位址與 DNS 伺服器位址的設定。

![WK-01 網路連線：Ethernet 已改名為 LAN](/img/wk-14-1-lan-rename.png)

按 `Win + R`，輸入 `cmd`，按 Enter，執行下列指令核對電腦名稱和 DHCP 保留位址。

```cmd
ipconfig /all
```

確認介面標題為 `Ethernet adapter LAN:`，再核對 `Host Name`、`Physical Address` 和 `IPv4 Address`。MAC 位址和 IP 應符合步驟 1 的保留區設定。下表和截圖是改名前拍的，標題仍是 `Ethernet`，其餘欄位相同。

| 欄位 | 115 實測值（`wk-14-ipconfig.png`） |
| --- | --- |
| `Host Name` | `WK-01` |
| `Physical Address` | `08-00-27-80-37-FD` |
| `IPv4 Address` | `172.16.1.220 (Preferred)` |
| `DHCP Enabled` | `Yes` |
| 子網路遮罩 | `255.255.255.0` |
| `Default Gateway`、`DHCP Server`、`DNS Servers` | 均為 `172.16.1.254` |
| `Connection-specific DNS Suffix` | `tyai.com.tw` |
| 網路介面卡描述 | `Intel(R) PRO/1000 MT Desktop Adapter` |

若開機後才補建保留區，請在 WK-01 依序執行 `ipconfig /release` 和 `ipconfig /renew`，重新取得 `.220`。

![WK-01 命令提示字元 ipconfig /all：Host Name WK-01、IP 172.16.1.220、MAC 08-00-27-80-37-FD、DNS 172.16.1.254](/img/wk-14-ipconfig.png)

::: details 115 實測的 DHCP 保留區與位址租用
WK-01 的 `Lease Obtained` 為 `12/25/2026 5:42:57 AM`，`Lease Expires` 為 `1/2/2027 5:42:57 AM`。下圖為 Host-01 的保留區（`dhcp-09-reservation.png`）。

![Host-01 DHCP 主控台保留區：172.16.1.220 WK-01.tyai.com.tw（加入網域後名稱自動更新）](/img/dhcp-09-reservation.png)

加入網域後，Host-01 DHCP 主控台的 **位址租用** 自動將名稱更新為 `WK-01.tyai.com.tw`，IP 為 `172.16.1.220`，租用到期顯示「保留區(使用中)」，唯一識別碼為 `080027803…`（`wk-27-dhcp-lease.png`）。

![Host-01 DHCP 主控台位址租用：WK-01.tyai.com.tw、172.16.1.220、保留區(使用中)、唯一識別碼 080027803…](/img/wk-27-dhcp-lease.png)
:::

::: details 指令確認網路（選用）
```powershell
Get-NetAdapter | Format-Table ifIndex, Name, InterfaceDescription, MacAddress, Status
```

```powershell
ipconfig /all
```
:::

## 4. 設定磁碟區標籤 `System`(C:) 與 `Data`(D:)

先把光碟機 `CCCOMA_X64FRE_EN-US_DV9` 從 `(D:)` 改到 Z:，讓 50 GB 的資料分割區使用 D:。最後再將 C: 的 `Local Disk` 改為 `System`。若資料分割區已標示 `Data`、檔案系統為 NTFS，只需核對代號，請勿重新格式化。

**步驟 19：** 在 WK-01 按 `Win + R`，輸入 `diskmgmt.msc`，按 Enter 開啟 **Disk Management**。確認磁碟 0 有 100 MB EFI、約 69 GB NTFS C:、約 604 MB Recovery 和 **50 GB RAW（尚無磁碟機代號）**。此時光碟機占用 `(D:)`。

**步驟 20：** 在下方 **CD-ROM 0** 的 `CCCOMA_X64FRE_EN-US_DV9 (D:)` 上按右鍵，選 **Change Drive Letter and Paths…** → **Change…**。在下拉選單改選 `Z:`，按 **OK**。看到「Some programs that rely on drive letters might not run correctly.」時按 **Yes**。光碟機改為 `(Z:)` 後，就能空出 `D:`。

**步驟 21：** 在磁碟 0 的 **50 GB RAW** 分割區上按右鍵，選 **Format…**。在 **Volume label** 輸入 `Data`，確認 **File system** 為 `NTFS`，勾選 **Perform a quick format**，按 **OK**。

格式化會清除該磁碟區的所有資料。看到「Formatting this volume will erase all data on it.」後按 **OK**。完成後確認磁碟區顯示 `Data`、NTFS。

**步驟 22：** 對 `Data` 磁碟區按右鍵 → **Change Drive Letter and Paths…** → **Add…** → 選取 **Assign the following drive letter**，確認下拉選單為 `D:` → 按 **OK** → **OK**，即變為 `Data (D:)`。

**步驟 23：** 對 C: 磁碟區按右鍵 → **Properties** → 於 **General** 分頁最上方的 **Label** 欄輸入 `System` → 按 **OK**，標籤即更新為 `System (C:)`。

**步驟 24：** 關閉前核對 Disk Management，確認顯示為 `System (C:)`（69.29 GB NTFS）、`Data (D:)`（50.00 GB NTFS）與光碟機 `(Z:)`。

![115 磁碟管理：System (C:) 69.29 GB NTFS、Data (D:) 50.00 GB NTFS、CD-ROM (Z:)](/img/wk-15-disk-management.png)

::: details 指令做法（選用）
在 WK-01 的 PowerShell 執行 `Get-Volume | Format-Table DriveLetter, FileSystemLabel, FileSystem, Size` 可核對磁碟區。

114 年曾用 `Set-Volume -DriveLetter C -NewFileSystemLabel "System"` 設定 C: 標籤。設定 D: 時，先讓光碟機空出 D:，再依約 50 GB、RAW、尚無代號三項條件辨認磁碟 0 的資料分割區。確認後依步驟 21–22 格式化並指派 D:。
:::

## 5. 設定本機 `Administrator` 帳號

附表 A 指定 WK-xx 的管理帳號為本機 `Administrator`。Windows 11 預設停用這個帳號，請先啟用再設定密碼。試題未指定密碼，本指南使用 `Skills@2026`。

**步驟 25：** 按 `Win + R` 輸入 `lusrmgr.msc` → Enter，開啟 **Local Users and Groups (Local)** → 點選 **Users**。

**步驟 26：** 對 **Administrator** 按右鍵 → **Properties** → 取消勾選 **Account is disabled**（可維持勾選 **Password never expires**）→ 按 **OK**。

**步驟 27：** 再次對 **Administrator** 按右鍵 → **Set Password…** → 警告視窗按 **Proceed** → **New password** 與 **Confirm password** 皆輸入 `Skills@2026` → **OK** → 看到「The password has been set.」按 **OK**。

![Local Users and Groups：Administrator 密碼已設定（The password has been set.）](/img/wk-16-admin-password.png)

## 6. 加入網域 `tyai.com.tw`

::: warning 加入網域前先確認時間與 DNS
- 執行 `ipconfig /all`，確認 DNS 為 `172.16.1.254`。
- 以系統管理員身分開啟命令提示字元，執行 `w32tm /stripchart /computer:172.16.1.254 /samples:2 /dataonly`，核對 WK-01 與 Host-01 的時間差。

網域驗證使用 Kerberos，兩台電腦的時間相差超過 5 分鐘就無法加入網域。若時間差過大或時區仍為 Pacific，先依下方「步驟 28 前若要調整時區與對時」操作，確認時間差接近 0 後再做步驟 28。
:::

::: info 步驟 28 前若要調整時區與對時
115 全新安裝的 Windows 11 預設為 `(UTC-08:00) Pacific Time (US & Canada)`，比台灣慢 16 小時。到 **設定 → 時間與語言 → 日期與時間 → 時區** 改選 `(UTC+08:00) 台北`，按 **立即同步**。

若用指令，`tzutil` 只會改變時區和顯示時間，仍須對時。以系統管理員身分開啟命令提示字元，依下方指令啟動 Windows Time，指定 Host-01 為時間來源並重新同步。確認 `w32tm /stripchart` 顯示的秒差接近 0，再加入網域。
:::

::: details 指令做法（選用）：設定時區
```cmd
tzutil /s "Taipei Standard Time"
```

```cmd
tzutil /g
```
:::

::: details 指令做法（選用）：以 Host-01 同步時間
若 `w32tm /resync /force` 顯示 `no time data was available`，稍候再執行一次即可。

```cmd
net start w32time
```

```cmd
w32tm /config /manualpeerlist:172.16.1.254 /syncfromflags:manual /update
```

```cmd
w32tm /resync /force
```
:::

**步驟 28：** 在 WK-01（使用本機 `WKUSER` 帳號）按 `Win + R` 輸入 `sysdm.cpl` → Enter，在 **System Properties** 的 **Computer Name** 分頁確認 Full computer name 為 `WK-01`、Workgroup 為 `WORKGROUP`，接著按 **Change…**。

**步驟 29：** 在 **Computer Name/Domain Changes** 的 **Member of** 點選 **Domain**，輸入 `tyai.com.tw` → 按 **OK**。

**步驟 30：** 在 **Windows Security** 的 **Computer Name/Domain Changes** 認證視窗中，**User name** 輸入 `TYAI\Administrator`、**Password** 輸入 `Skills@2026` → 按 **OK**。

![加入網域認證：使用者名稱 TYAI\Administrator、密碼 Skills@2026](/img/wk-17-domain-credentials.png)

**步驟 31：** 看到「Welcome to the tyai.com.tw domain.」後按 **OK**。看到「You must restart your computer to apply these changes」後再按 **OK**。

關閉 Computer Name/Domain Changes（或按 Esc），在 System Properties 核對下列內容，再按 **Close**。

- Full computer name 為 `WK-01.tyai.com.tw`。
- Domain 為 `tyai.com.tw`。
- 下方顯示「Changes take effect after you restart this computer.」。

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

**步驟 33：** WK-01 重新開機後，在登入畫面左下角選 **Other user**。若只看到 `WKUSER`，可能是工作列擋住了 **Other user**。先按 `右 Ctrl + F` 或點選 **檢視 → 全螢幕模式**，再選 **Other user**。

**步驟 34：** 在 **Other user** 畫面確認下方顯示 **Sign in to: TYAI**。**Username** 輸入 `IT01`、**Password** 輸入 `IT2026@` → 按 Enter 登入。

![Other user 登入畫面：Username、Password、Sign in to: TYAI](/img/wk-20-other-user.png)

::: tip 登入失敗先查 AD 帳號
若出現「The user name or password is incorrect.」，回到 Host-01 核對 `IT01` 的密碼是否為附表 B 的 `IT2026@`，並確認已取消勾選「使用者必須在下次登入時變更密碼」。
:::

**步驟 35：** 首次以網域帳號登入時，確認只看到靜態的 **Preparing Windows**，沒有全螢幕初次登入動畫。這表示 Default Domain Policy 已停用「顯示首次登入動畫」。

![IT01 首次登入：靜態 Preparing Windows，沒有初次登入動畫](/img/wk-21-preparing-windows.png)

**步驟 36：** 等桌面載入後，確認 **File Explorer** 自動開啟並停在 Quick access。這對應到 Default Domain Policy 使用者設定「在使用者登入時執行這些程式」中的 `explorer.exe`。115 巢狀環境約等了 1 分多鐘。

![IT01 桌面：登入後 File Explorer 自動開啟](/img/wk-22-explorer-auto.png)

**步驟 37：** 開啟 Microsoft Edge。首次啟動時，依序完成下列設定。

- 在「Welcome to the new Microsoft Edge」按 Enter／繼續。
- 在新分頁設定按 **Confirm**。
- 在「See your favorites, passwords and more on any device」按 **Continue without signing in**。

確認 Edge 自動開啟 `https://www.tyai.com.tw`，網址列有鎖頭且沒有憑證警告。頁面應顯示兩行藍字「**崗位號碼：01**」和「**選手姓名：王小明**」。首頁由 Default Domain Policy 的 Edge 首頁 GPP 套用。

![WK-01 Edge：首頁自動開啟 https://www.tyai.com.tw，藍色 H3 頁面、無憑證警告](/img/wk-23-edge-homepage.png)

## 8. 瀏覽兩個 HTTPS 站台

### 8.1 `https://www.tyai.com.tw`（IIS）

**步驟 38：** 核對 Edge 首頁 `https://www.tyai.com.tw`。看到兩行藍色 H3 文字且沒有憑證警告，代表首頁設定已生效，且 WK-01 信任 `TYAI-Root-CA` 簽發的憑證。可在命令提示字元執行下列指令確認狀態碼。

```cmd
curl.exe -s -I https://www.tyai.com.tw/ | findstr "HTTP/"
```

115 實測輸出為 `HTTP/1.1 200 OK`。

### 8.2 `https://internal.tyai.com.tw`（Fedora-01，需要兩台客體同時開機）

::: warning 測試內部站台時 WK-01 與 Fedora-01 必須同時開機
內部站台由 Fedora-01 的 Apache 提供。等 Fedora-01 開機完成、確認 `httpd` 正常運作後，再從 WK-01 連線。若主機資源不足、暫時沒有回應，先關閉不必要的程式，**不要反覆按啟動**。
:::

**步驟 39：** 保持 WK-01 開機，在 Host-01 的 VirtualBox 管理員啟動 `Fedora-01`。等到 GDM 登入畫面出現即可，不必登入 Fedora-01。若稍後連不上，先確認 Fedora-01 的網路和 `httpd` 已就緒。回到 WK-01，開啟 Edge，在網址列輸入下列網址。

```text
https://internal.tyai.com.tw
```

**步驟 40：** 確認 Edge 沒有憑證警告，直接顯示 **Sign in to access this site** 登入視窗，畫面上有 `Authorization required by https://internal.tyai.com.tw`。

![WK-01 Edge 開 https://internal.tyai.com.tw：Sign in to access this site 登入提示](/img/wk-24-internal-prompt.png)

**步驟 41：** 先測試錯誤密碼，再用正確密碼登入。

- **錯誤密碼**：Username 輸入 `root`，Password 輸入任意錯誤密碼（115 使用 `WrongPass`），按 Enter。登入視窗應再次出現（HTTP 401）。
- **正確密碼**：輸入 `root`／`Skills@2026`，按 Enter。若 Edge 詢問「Save password」，可按 **Never**。

**步驟 42：** 驗證通過後，頁面顯示 `internal.tyai.com.tw` 與 `Fedora · Fedora-01`（來自 Fedora-01 的 `/var/www/linux`），且網址列有鎖頭、無憑證警告。

![WK-01 Edge 以 root/Skills@2026 通過驗證：顯示 internal.tyai.com.tw／Fedora · Fedora-01 頁面](/img/wk-25-internal-page.png)

**步驟 43：** 在 WK-01 開啟命令提示字元，依序執行下列四個指令，逐一核對狀態碼。

**內部站台，密碼錯誤**（115 實測為 `HTTP/1.1 401 Unauthorized`）

```cmd
curl.exe -s -I -u root:WrongPass https://internal.tyai.com.tw/ | findstr "HTTP/"
```

**內部站台，root 密碼正確**（115 實測為 `HTTP/1.1 200 OK`）

```cmd
curl.exe -s -I -u root:Skills@2026 https://internal.tyai.com.tw/ | findstr "HTTP/"
```

**內部站台，未提供帳號密碼**（115 實測為 `HTTP/1.1 401 Unauthorized`）

```cmd
curl.exe -s -I https://internal.tyai.com.tw/ | findstr "HTTP/"
```

**www 首頁**（115 實測為 `HTTP/1.1 200 OK`）

```cmd
curl.exe -s -I https://www.tyai.com.tw/ | findstr "HTTP/"
```

![WK-01 命令提示字元：internal 錯密碼 401、root 正確 200、無帳密 401、www 200](/img/wk-26-http-status.png)

從 Host-01 連線則回傳 `HTTP/1.1 403 Forbidden`。

## 9. 實測範圍摘要（115，2026-12-25）

**2026-12-25 已完成並截圖的項目**

| 階段 | 實測結果 |
| --- | --- |
| Part 1 虛擬機 | 4096 MB、2 CPU、EFI、TPM 2.0。120 GB VDI 位於 `D:\VMachine\WK-01`，光碟機使用主機磁碟機 F:，Host-Only 介面卡 MAC 為 `08-00-27-80-37-FD`。 |
| Part 1 安裝 | 使用英語版 ISO 安裝 Windows 11 專業版，以圖形介面分割 C 約 70 GB、D 50 GB。OOBE 建立本機帳號 `WKUSER`／`Skills@2026`，再將電腦名稱改為 `WK-01`。 |
| Part 1 磁碟與帳號 | 在磁碟管理將光碟機改為 Z:，格式化資料分割區並指派 D:，確認標籤為 `System (C:)`、`Data (D:)`。已啟用本機 Administrator 並重設密碼。 |
| Part 1 網路與網域 | `ipconfig /all` 顯示保留位址 `172.16.1.220`，另有 Host-01 DHCP 保留區與位址租用截圖。以圖形介面加入 `tyai.com.tw` 網域並重新開機。加入網域後，保留區名稱自動更新為 `WK-01.tyai.com.tw`。 |
| Part 2 網域登入 | 以 `TYAI\IT01`／`IT2026@` 登入，只看到靜態的 Preparing Windows，沒有初次登入動畫。登入後檔案總管自動開啟。 |
| Part 2 首頁 | Edge 自動載入 `https://www.tyai.com.tw`，顯示藍色 H3 文字，回傳 200，沒有憑證警告。 |
| Part 2 內部站台 | Fedora-01 同時開機時，WK-01 開啟 `https://internal.tyai.com.tw` 會出現登入提示。錯誤密碼回傳 401，`root`／`Skills@2026` 回傳 200，顯示 `/var/www/linux` 頁面，沒有憑證警告。步驟 43 的狀態碼依序為 401／200／401／200。 |

驗證內部網站時，請同時啟動 WK-01 和 Fedora-01。若主機反應變慢，先等 Fedora 出現登入畫面，再從 WK 測試。

2027-01-01 另實測 WK-01 以本機 `WKUSER` 登入後將網路介面由 `Ethernet` 改名為 `LAN`，重新開機以 `TYAI\IT01` 登入後介面仍為 `LAN`、`ipconfig /all` 顯示 `Ethernet adapter LAN:` 與 `172.16.1.220`，檔案總管自動開啟，Edge 開啟 `https://www.tyai.com.tw`（有 Restore pages 提示）。

**未實測**的項目包括繁體中文版 Windows ISO，以及以本機 Administrator 登入。NB-01 的實測範圍見[筆電章](/guide/notebook)。

Edge 首次啟動的歡迎頁與新分頁設定頁都已用滑鼠點選完成，未逐頁截圖。

115 實測曾遇到 WK-01 與 Host-01 的時鐘看似相近，實際時間卻相差約 15.5 小時。請依第 6 節在加入網域前核對時區與時間差。

若 Edge 出現 **Restore pages** 並停在新分頁，請正常關閉後再開啟。實測重新開啟後會載入 `https://www.tyai.com.tw`，首次未載入的原因未確認。可在 `edge://policy` 核對 `HomepageLocation`、`RestoreOnStartupURLs` 指向該網址，`RestoreOnStartup` 為 `4`，狀態皆為 OK。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 選完 Windows 11 版本出現 `This PC can't run Windows 11` | 虛擬機記憶體僅 3072 MB，未達 Windows 11 的 4 GB 門檻，或未啟用 EFI/TPM | 先關機，至 VirtualBox 設定 → 系統 → 主機板將基礎記憶體改為 `4096 MB`，並確認已開啟 EFI 與 TPM 2.0 |
| 開機顯示 `No bootable option or device was found` 或「虛擬碟片讀取失敗」 | 錯過 `Press any key to boot from CD or DVD` 的按鍵時機 | 確認光碟機已掛載 Windows 11 ISO 或安裝光碟，點選機器 → 重設後立即按任意鍵 |
| 50 GB 分割區為 RAW 且沒有代號，D: 由光碟機占用 | 安裝程式將 D: 指派給光碟機，50 GB 分割區尚未格式化 | 在磁碟管理把光碟機改為 Z:，將 50 GB 分割區格式化為 NTFS，標籤設為 Data，再指派 D:（見第 4 節） |
| C: 標籤不是 System | 安裝程式預設為 Local Disk，未主動填寫標籤 | 開啟磁碟管理 → 對 C: 按右鍵 Properties → General → Label 改為 `System` |
| WK-01 拿到 `.100`–`.199` 而非 `.220` | Host-01 的 DHCP 保留區尚未建立或綁錯 MAC | 在 WK-01 執行 `ipconfig /all`，記下 LAN 的 `Physical Address`。在 Host-01 的 DHCP 主控台將 `.220` 保留區綁定這組 MAC，再回 WK-01 執行 `ipconfig /release` 和 `ipconfig /renew` |
| 加入網域出現「The specified domain…」或找不到網域 | WK-01 的 DNS 未指向 `172.16.1.254`，或 Host-01 DNS 服務未啟動 | 以 `ipconfig /all` 核對 DNS，並至 Host-01 檢查 DNS 服務與 `www`／`internal` 記錄 |
| 網域帳號登入顯示「The user name or password is incorrect.」 | 密碼打錯、帳號鎖定，或 AD 密碼與附表 B 不符 | 確認 Username 填 `IT01` 且下方顯示 `Sign in to: TYAI`，並至 Host-01 AD 確認帳號已啟用且密碼為 `IT2026@` |
| 登入畫面左下角看不到 `Other user` | VirtualBox 視窗底部被 Host 工作列遮擋 | 按 `右 Ctrl + F` 切換全螢幕，或調整 VirtualBox 視窗位置 |
| 登入後沒自動開啟檔案總管／Edge 首頁不是 www | Default Domain Policy 尚未套用或 GPO 連結有誤 | 重新開機或執行 `gpupdate /force`，並用 `gpresult /r` 與 [登入設定](/guide/logon) 核對 |
| 第一次開 Edge 出現歡迎／新分頁設定頁 | Edge 首次啟動精靈 | 依步驟完成或略過歡迎頁與新分頁設定頁，之後首頁原則即會直接開啟 www.tyai.com.tw |
| 連不到 `internal.tyai.com.tw` 或遇到 403／逾時 | Fedora-01 未同時開機、httpd 未啟動，或請求來源 IP 不是 WK-01 | 至 Host-01 啟動 Fedora-01 等候 GDM 出現並確認 Fedora `httpd` 為 active；本測試須讓 WK-01 與 Fedora-01 同時開機 |
| 系統時間比台灣慢 16 小時 | Windows 11 預設為 Pacific Time | 至 設定 → 時間與語言 → 日期與時間 → 時區改選 `(UTC+08:00) 台北`，或執行 `tzutil /s "Taipei Standard Time"` |

### 對應評分

> **第 4 項**：虛擬機名稱 `WK-01`、容量 120 GB（C 70 GB／D 50 GB）、標籤 `System`／`Data`，位於 `D:\VMachine`。
> **第 5、7 項**：介面名稱為 `LAN`、加入 `tyai.com.tw`、可用 AD 帳號登入、登入後自動啟動檔案總管，並取得 DHCP 保留位址 `172.16.1.220`。
> **第 6 項**：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（root 驗證回 200、錯密碼回 401）。
