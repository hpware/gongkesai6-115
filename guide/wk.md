# WK-01（Windows 11）

::: info 本章對應
- 第 4 項：VirtualBox 虛擬機 `WK-01`、磁碟 **120 GB**（C: 70 GB、D: 50 GB）、標籤、建置於 `D:\VMachine`
- 第 5 項：加入 `tyai.com.tw` 網域，可用 AD 帳號登入，登入後自動啟動檔案總管
- 第 6 項：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（後者僅 WK-01 以 root 驗證可看）
- 第 7 項：由 DHCP 取得保留位址 `172.16.1.220`
:::

## 1. 虛擬機設定

先照 [VirtualBox 章](/guide/virtualbox) 建立 `WK-01`：120 GB VDI（`D:\VMachine\WK-01\WK-01.vdi`）、4096 MB、2 vCPU、Windows 11 (64-bit)、網路 **僅限主機**、光碟機掛 Windows 11 安裝媒體。EFI 與 TPM 2.0 是 VirtualBox 建 Windows 11 VM 的預設，不是題目要求；沒有 TPM 時可在安裝程式以 `LabConfig` 登錄值略過（114 年未用）。

::: warning 開機「Press any key」只有幾秒
用 `VBoxManage startvm` 或按「啟動」後，若出現 `Press any key to boot from CD or DVD` 要立刻按鍵；錯過會停在 `No bootable option or device was found`，選 **機器 → 重設** 再連按空白鍵。
:::

114 年安裝畫面為英文版 `Win11_English_x64v1.iso`；考場若提供繁體中文版，按鈕文字不同但流程相同。

## 2. 磁碟分割與標籤（C 70 GB、D 50 GB）

題目指定總容量 120 GB（C 70 GB、D 50 GB），磁碟管理標籤為 `System`(C:) 與 `Data`(D:)（注意與 Host-01 的 `VMachine` 不同）。

在「您要在何處安裝 Windows？」（Where do you want to install Windows?）畫面：

1. 選取「磁碟機 0 未配置的空間」→ **新增 (New)** → 大小輸入 `71680`（MB，= 70 GB）→ **套用 (Apply)** → 確定。
2. 選取剩下的未配置空間 → **新增 (New)** → 大小維持預設（約 50 GB）→ **套用 (Apply)**。
3. 選取 70 GB 的分割 → **下一步 (Next)**。

::: tip 圖形介面實測注意事項（114 年 Windows 11 Pro，115 本輪見章末）
- 全新 120 GB 硬碟（實際顯示約 119.5 GB）新增時「大小」欄預設是全部容量，先全選再輸入 `71680`；在這個欄位按 Enter **不會**套用，要按旁邊的 **套用** 按鈕。
- 按套用會跳「Windows 可能會為系統檔案建立額外的磁碟分割區」，按 OK。
- 剩下的未配置空間再新增一次，大小直接套用。
- 選到最後那個約 50 GB 的分割時會被警告系統磁碟機需要 52 GB 以上，那是提醒；改選 70 GB 分割即可按下一步。
- 若曾中斷安裝，先刪除舊分割回到單一未配置空間再開始。
:::

### 若 GUI 難以操作：diskpart

按 `Shift + F10` 開命令提示字元，先 `diskpart` 再依序輸入（這是在 UEFI 模式的切割；若為 MBR/BIOS 不需要 efi/msr 行，照一般 `create partition primary`）：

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

（115 本輪若用 GUI，diskpart 路徑會標未實測。）

### 安裝完成後確認與修正標籤

裝完第一次進入桌面後開啟 PowerShell：

```powershell
Get-Volume | Format-Table DriveLetter, FileSystemLabel, FileSystem, Size
```

C: 只改標籤（安裝程式預設可能已經是 System，仍確認）：

```powershell
Set-Volume -DriveLetter C -NewFileSystemLabel "System"
```

D: 若是 NTFS 只改標籤：

```powershell
Set-Volume -DriveLetter D -NewFileSystemLabel "Data"
```

::: warning 114 年實測：D: 被安裝光碟佔用、50 GB 分割沒有代號
114 年在 Win11 24H2 英文 ISO 實測 `Get-Partition` 有五個分割：1 System（100 MB）、2 Reserved（16 MB）、3 C:（70 GB）、4 Recovery（約 600 MB 自動多建）、5 Basic（約 50 GB，沒有代號與檔案系統），而 `D:` 被 Windows 安裝光碟（UDF）佔用，`Set-Volume -DriveLetter D` 回 `Invalid Parameter`。處理方式：先把光碟代號讓出來，再格式化第 5 個分割並指派 D:（會清空該空分割）：

```powershell
$v = Get-CimInstance Win32_Volume -Filter "DriveLetter='D:'"
```

```powershell
Set-CimInstance -InputObject $v -Property @{DriveLetter='Z:'}
```

```powershell
Get-Partition -DiskNumber 0 -PartitionNumber 5 | Format-Volume -FileSystem NTFS -NewFileSystemLabel Data -Confirm:$false
```

```powershell
Set-Partition -DiskNumber 0 -PartitionNumber 5 -NewDriveLetter D
```

```powershell
Get-Volume | Format-Table DriveLetter, FileSystemLabel, FileSystem, Size
```

若分割編號不同，先用 `Get-Partition` 確認那個沒有代號的 50 GB 分割是第幾號。
:::

## 3. 首次開機（OOBE）與本機帳號

英文版 OOBE 流程（114 年實測）：
1. 地區選 United States → 鍵盤 US → 第二鍵盤 Skip。
2. 網路頁若顯示 `No Internet`（WAN/內網無對外）選 **I don't have internet** → **Continue with limited set up**。
3. 建立本機帳號（本輪示範 `WKUSER`，密碼 `Skills@2026`）與安全問題（任意填）。
4. 隱私設定頁用 Tab 移到最下方 Accept 按 Enter。

Windows 11 內建 Administrator 預設停用；請設定密碼並啟用（題目管理帳號 Administrator、未規定密碼 → `Skills@2026`）：

```powershell
net user Administrator Skills@2026
```

```powershell
net user Administrator /active:yes
```

確認網卡名稱與 MAC（WK-01 的網卡是模擬 Intel PRO/1000，描述依 VirtualBox 版本不同，**不要用 Host-Only 字樣去猜**）：

```powershell
Get-NetAdapter | Format-Table ifIndex, Name, InterfaceDescription, MacAddress, Status
```

將有拿到 `172.16.x.x` 或對應虛擬網卡的那張改名為 `LAN`（ifIndex 依實際看到的填）：

```powershell
Get-NetAdapter -InterfaceIndex <上面認出來的 ifIndex> | Rename-NetAdapter -NewName "LAN"
```

確認 DHCP 取得的位址與 DNS（應為保留的 `172.16.1.220`、閘道／DNS `172.16.1.254`）：

```powershell
ipconfig /all
```

::: warning 第一次租用可能拿到 `.100`–`.199`，不是 `.220`
若 Host-01 的 DHCP 保留區還沒建立或 MAC 不符，WK-01 會先拿到動態範圍的位址。請回 [DHCP 章](/guide/dhcp) 確認保留區綁的是 WK-01 這張網卡的 MAC，再在 WK-01 執行：

```cmd
ipconfig /release
```

```cmd
ipconfig /renew
```

實測（114 年）：修正保留區 MAC 後 `/renew` 立即取得保留位址；加入網域後 Server 的保留區名稱會隨 DNS 自動更新為 `WK-01.tyai.com.tw`，租用狀態 `ActiveReservation`。
:::

先把電腦改名為 `WK-01` 並重開機，**再加入網域**（避免留下重複電腦物件）：

```powershell
Rename-Computer -NewName "WK-01"
```

```powershell
Restart-Computer
```

## 4. 加入網域 `tyai.com.tw`

### 方法 A：圖形介面

在 WK-01 以本機管理員登入，`Win + R` → `sysdm.cpl` → Computer Name → **Change…**：

1. 選 **Domain**，輸入 `tyai.com.tw` → OK。
2. 帳密視窗輸入 `TYAI\Administrator` 與 `Skills@2026` → OK。
3. 出現「Welcome to the tyai.com.tw domain.」→ OK → 重開機提示 OK → Restart Now。

### 方法 B：PowerShell `Add-Computer`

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

114 年實測 GUI 與 `Add-Computer` 都成功（`VERBOSE: Performing the operation "Join in domain 'tyai.com.tw'"`，重開後生效）；若電腦曾加入過網域，可用 `Remove-Computer -UnjoinDomainCredential $c -WorkgroupName WORKGROUP -Force` 退出後重開再來。

## 5. 登入驗證（網域帳號）

重開機後選 **Other user**，輸入 `TYAI\Administrator`（密碼 `Skills@2026`）或一般網域帳號（如 `TYAI\IT01`／`IT2026@`、`TYAI\Sales01`／`Sales2026@`）。輸入框下方應顯示「Sign in to: TYAI」。

登入後設定時區為台北（英文版預設 Pacific Standard Time，時鐘會差 8 小時；114 年實測）：

```powershell
tzutil /s "Taipei Standard Time"
```

```powershell
tzutil /g
```

四項確認：

```powershell
whoami
```

```powershell
hostname
```

```powershell
nltest /sc_query:tyai.com.tw
```

```powershell
ipconfig | findstr /i "IPv4"
```

預期：`tyai\administrator`（或 `tyai\it01`）、`WK-01`、`NERR_Success`、`172.16.1.220`。

### 根 CA 信任與 GPO

加入網域後，企業根 CA 應已透過 Default Domain Policy 自動出現在受信任的根憑證存放區（114 年實測加入網域後、還沒 `gpupdate` 就有 `KSVS-Root-CA`；115 以 `TYAI-Root-CA` 驗證）：

```powershell
Get-ChildItem Cert:\LocalMachine\Root | Where-Object Subject -like "*TYAI*" | Format-List Subject, Thumbprint, NotAfter
```

```powershell
(Invoke-WebRequest https://www.tyai.com.tw -UseBasicParsing).StatusCode
```

預期：`200` 且沒有憑證錯誤。接著套用 GPO（關閉初次登入動畫、登入自動啟動檔案總管、Edge 首頁，見 [登入設定](/guide/logon) 與 [IIS 章](/guide/iis) 第 6 節）：

```powershell
gpupdate /force
```

```powershell
reg query "HKLM\SOFTWARE\Policies\Microsoft\Edge" /v HomepageLocation
```

```powershell
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Run" /v Explorer
```

## 6. 可存取的服務

| 服務 | 測試方式 | 預期 |
| --- | --- | --- |
| DNS | `nslookup www.tyai.com.tw`、`nslookup internal.tyai.com.tw` | `172.16.1.254`、`139.223.1.100` |
| IIS 網站 | 瀏覽 `https://www.tyai.com.tw` 或 `Invoke-WebRequest` | 200，顯示藍色 H3 兩行字，無憑證警告 |
| Linux 站台 | `curl.exe -u root:Skills@2026 https://internal.tyai.com.tw/ -o NUL -w "%{http_code}\n"` | 200（需 Fedora-01 已開機並設定完成；WK 是唯一允許的來源 IP） |
| 無帳密 internal | `curl.exe https://internal.tyai.com.tw/ -o NUL -w "%{http_code}\n"` | 401 |
| DHCP | `ipconfig /all` | 172.16.1.220，閘道與 DNS 172.16.1.254 |
| 網域 | `whoami`、`nltest /sc_query:tyai.com.tw` | `tyai\...`、`NERR_Success` |
| 自動啟動 | 重開機登入後看桌面與 `tasklist` | 檔案總管視窗開啟；Edge 首頁為 `https://www.tyai.com.tw` |

::: warning 一次只能開一台客體的限制
本實驗室 Host-01 只有 8 GB RAM；測試 WK-01 連 `internal.tyai.com.tw` 時需要 Fedora-01 同時開機。若記憶體不足，關掉其他程式或分次驗證；本輪實際做到哪一項會寫在章末實測摘要，未做到的在該項標「未實測」。
:::

## 7. 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 拿不到 `.220` | 保留區 MAC 不符或未建立 | 核對 VBox 網卡 MAC 與 Server 保留區，`ipconfig /release` `/renew` |
| `Set-Volume -DriveLetter D` 回 Invalid Parameter | D: 被安裝光碟佔用、50 GB 分割沒代號 | 見第 2 節 114 年實測做法 |
| 加入網域失敗 | DNS 未指向 172.16.1.254 | 檢查 DHCP 選項 006 與 `ipconfig /all` |
| 網域登入「工作站信任關係」錯誤 | AD 電腦物件與主機名不符 | 退出網域 → 刪舊電腦物件 → 改名 WK-01 重開 → 重新加入 |
| 時鐘差 8 小時 | 時區 Pacific | `tzutil /s "Taipei Standard Time"` |
| HTTPS 出現憑證警告 | 根 CA 未派送 | `gpupdate /force` 後重開；確認 SAN 與 CA |
| 連不到 `www.tyai.com.tw` 卡住 | Host 未開路由或防火牆 | 見 [系統基礎](/guide/system-basics) 第 4 節 |
| 開機很慢 | Host 只有 8 GB RAM | 一次只開一台，WK 給 2048–4096 MB |

## 8. 實測範圍摘要

（2026-12-22 本輪實驗室結果會補在本節：Windows 11 安裝、磁碟切割與標籤、DHCP .220、加入網域、AD 登入、根 CA 信任、首頁 GPO、瀏覽兩個站台、檔案總管自動啟動。）

## 對應評分

> **第 4 項**：虛擬機名稱 `WK-01`、120 GB（C 70 GB／D 50 GB）、標籤 `System`／`Data`、位於 `D:\VMachine`。
> **第 5、7 項**：加入 `tyai.com.tw`、可用 AD 帳號登入、登入後自動啟動檔案總管、取得 DHCP 保留位址 `172.16.1.220`。
> **第 6 項**：可瀏覽 `https://www.tyai.com.tw` 與 `https://internal.tyai.com.tw`（root 驗證）。
