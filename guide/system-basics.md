# 主機命名、磁碟與網路（第 4、5 項）

::: info 本章對應
- 第 4 項：實體機名稱 `Host-01`（實際請依崗位改為 `Host-xx`）、硬碟容量與標籤（C: `System`、D: `VMachine`）。
- 第 5 項：網路介面名稱（`LAN`、`WAN`）與 IP 設定（`172.16.1.254/24`、`139.223.1.1/24`）。
- 跨網段互通：Host-01 須啟用 IPv4 路由，後續 WK-01 ↔ Fedora-01 與 NB-01 ↔ LAN 才能互相連線。
:::

::: tip 本章操作方式
115 版全程使用 **Windows 圖形介面**。依設定項目開啟對應工具：

- 電腦名稱 →「系統內容」
- 磁碟標籤與 D: 代號 →「磁碟管理」
- 網卡名稱與 IP →「網路連線」的 IPv4 內容視窗
- Host-Only 位址 → VirtualBox「網路管理員」
- 路由 → 伺服器管理員的「新增角色及功能」與「路由及遠端存取」
:::

## 步驟 1：用「系統內容」把電腦改名為 Host-01

::: danger 先改名再升級網域控制站
**務必先改主機名稱，再升級 AD DS**。如果升級後才改名，必須使用 `netdom` 並調整 DNS／SPN，風險極高。
:::

1. 對開始按鈕按右鍵 → **執行(R)**。
2. 在「執行」對話框輸入 `sysdm.cpl` → 按 **確定**。
3. 在「系統內容」視窗中確認位於 **電腦名稱** 分頁，點選 **變更(C)…**。
4. 在「電腦名稱/網域變更」的 **電腦名稱(C)** 欄輸入 `Host-01`（將 `01` 換成自己的崗位號碼），按 **確定**。
5. 出現「您必須重新啟動電腦，才能套用這些變更」提示時按 **確定**，回到「系統內容」視窗後按 **關閉**。
6. 畫面跳出「您必須重新啟動電腦…」對話框時，按 **立即重新啟動(R)**。

![系統內容：紅框為電腦名稱右側的「變更…」按鈕](/img/system-basics-01-sysdm.png)

![電腦名稱/網域變更：在「電腦名稱」欄輸入 Host-01](/img/system-basics-02-rename-dialog.png)

## 步驟 2：用「磁碟管理」格式化 D: 並設定標籤

上一章的安裝程式在本實驗機共建立了四個分割（UEFI 機器的系統分割種類和數量會不同）：「系統保留 100 MB」、「主要 99.9 GB（C:）」、「修復分割 863 MB」與「主要 412 GB（D:）」。其中 412 GB 分割雖然已分配代號 D:，但檔案系統仍為 RAW（未格式化），C: 的標籤也還不是 `System`。

::: warning 試題要求：C: 100 GB 標籤 System、其餘全部 D: 標籤 VMachine
標籤須符合指定的大小寫：`System` 與 `VMachine`（V、M 皆大寫）。本節直接使用圖形介面完成，不需要 `diskpart`。
:::

1. 對開始按鈕按右鍵 → **磁碟管理(K)**。
2. 在「磁碟 0」找到 C:（約 100 GB、NTFS）和 D:（其餘空間、RAW，本實驗機為 412.00 GB）。系統保留、EFI、修復等小分割不用處理。
3. 格式化 D:：對 **D:（412 GB RAW）** 按右鍵 → **格式化(F)…**。將 **磁碟區標籤(V)** 預設的「新磁碟區」改為 `VMachine`，檔案系統選 **NTFS**，勾選 **執行快速格式化(P)** 後按 **確定**；跳出格式化警告時再按 **確定**。
4. 修改 C: 標籤：對 **系統 (C:)** 按右鍵 → **內容(P)**，在 **一般** 分頁的 **磁碟機標籤** 輸入 `System` → 按 **確定**。
5. 回到「磁碟管理」畫面，確認清單已顯示 `System (C:)` 與 `VMachine (D:)`，且兩者皆為 NTFS、狀態良好。

::: tip 115 實測注意事項
115 實測結果（2026-12-22）：於全新 GUI 安裝的 Host-01 實際操作時，因為安裝程式已建立 MBR 分割，開啟「磁碟管理」並沒有跳出初始化提示。如果出現「初始化磁碟」提示，代表接了另一顆全新磁碟，請先確認那不是你要用的系統碟，不需要用到就按 **取消**。另外，Windows 是以 GiB 換算顯示容量，看到 99.9 GB 與 412 GB 屬於正常現象。
:::

![磁碟管理：分割 3（約 412 GB）指派 D:、格式化並標籤 VMachine；C: 標籤改 System](/img/system-basics-03-diskmgmt.png)

![格式化 D:：在磁碟區標籤欄位輸入 VMachine、NTFS、執行快速格式化](/img/system-basics-04-format.png)

![完成後本機可見 System (C:) 與 VMachine (D:)](/img/system-basics-05-volume.png)

## 步驟 3：設定 VirtualBox Host-Only 網卡（LAN）

LAN 側只有 Host-01 和虛擬機 WK-01，所以本指南用 VirtualBox 的 Host-Only 虛擬網卡當 LAN，實體網卡當 WAN。Host-Only 網卡預設位址為 `192.168.56.1` 且常會啟用內建 DHCP，必須先改成 `172.16.1.254/24` 並停用 DHCP。

::: danger 先安裝 VirtualBox 才有 Host-Only 網卡
Host-Only 網卡與「網路管理員」須安裝 VirtualBox 後才會出現。請先前往 [VirtualBox 建置虛擬機](/guide/virtualbox) 步驟 1 安裝 VirtualBox（本實驗機使用安裝光碟內的 `E:\VBoxWin.exe` 與 `VC_redist.x64.exe`），完成後再回來操作本節。
:::

1. 開啟 **Oracle VirtualBox 管理員**（首次開啟若出現「請選擇體驗模式」，請選 **專家模式**；基本模式會隱藏 檔案 → 工具 下的「網路(N)…」）。
2. 點選上方選單 **檔案(F)** → **工具(T)** → **網路(N)…**（快速鍵 Ctrl+H；VirtualBox 7.2.22 的「網路管理員」位於此處），切換至 **「僅限主機」網路** 分頁。
3. 按兩下 `VirtualBox Host-Only Ethernet Adapter`，在下方的 **介面卡(A)** 分頁選擇 **手動組態介面卡(M)**，將 **IPv4 位址(I)** 設為 `172.16.1.254`、**IPv4 網路遮罩(M)** 設為 `255.255.255.0`，再按 **套用**。
4. 切換至 **DHCP 伺服器(D)** 分頁，取消勾選 **啟用伺服器(E)**（7.2.22 全新安裝預設為啟用），按 **套用**。
5. 回到 Windows 桌面，對開始按鈕按右鍵 → **網路連線(W)**（若開啟「設定」的網路頁，請點選下方的 **變更介面卡選項**）。
6. 找到 `VirtualBox Host-Only Ethernet Adapter`，按右鍵 → **重新命名(M)**，輸入 `LAN` 後按 Enter。
7. 找到另一張實體網卡（本實驗機描述為 `Intel(R) 82574L Gigabit Network Connection`，名稱可能為「乙太網路」），按右鍵 → **重新命名(M)**，輸入 `WAN` 後按 Enter。

::: info 考場要求 LAN 使用第二張實體網卡時
試題沒有指定 LAN 要用實體網卡或虛擬網卡。若現場規定使用實體網卡，請略過步驟 1–6 的 Host-Only 設定，直接把該網卡改名為 `LAN`，在步驟 4 設定 `172.16.1.254/24`，並把 WK-01 的網路改為橋接到這張網卡。實體網卡沒有接線時會顯示「網路電纜已拔除」，IP 不會生效，DHCP 也無法發放。本指南未實測這種接法。
:::

![VirtualBox 網路視窗的僅限主機網路：IPv4 172.16.1.254/24、DHCP 伺服器停用](/img/system-basics-06-vbox-network.png)

## 步驟 4：用 IPv4 內容視窗設定兩張網卡的 IP

| 網卡 | IP | 子網路遮罩 | 預設閘道 | 慣用 DNS |
| --- | --- | --- | --- | --- |
| `LAN`（Host-Only） | `172.16.1.254` | `255.255.255.0` | 留空 | `127.0.0.1` |
| `WAN`（實體網卡） | `139.223.1.1` | `255.255.255.0` | 留空 | `127.0.0.1` |

**LAN（Host-Only）**：如果步驟 3 已在 VirtualBox 網路管理員設定好 IPv4，開啟 `LAN` 的 IPv4 內容時應已自動帶入 `172.16.1.254`，只要補填 DNS 即可。

1. 在「網路連線」視窗對 **LAN** 按右鍵 → **內容(R)**。
2. 在清單中點選 **網際網路通訊協定第 4 版 (TCP/IPv4)** → 按 **內容**。
3. 確認已勾選 **使用下列的 IP 位址**，核對 IP 位址為 `172.16.1.254`、子網路遮罩為 `255.255.255.0`，預設閘道留空。
4. 點選 **使用下列的 DNS 伺服器位址**，慣用 DNS 伺服器輸入 `127.0.0.1`，備用留空 → **確定** → **關閉**。

**WAN（實體網卡）**：

1. 對 **WAN** 按右鍵 → **內容(R)**。
2. 點選 **網際網路通訊協定第 4 版 (TCP/IPv4)** → **內容**。
3. 選擇 **使用下列的 IP 位址**，填入 IP 位址 `139.223.1.1`、子網路遮罩 `255.255.255.0`，預設閘道留空。
4. 選擇 **使用下列的 DNS 伺服器位址**，慣用 DNS 伺服器輸入 `127.0.0.1`，備用留空 → **確定** → **關閉**。

![網路連線：已改名的 LAN 與 WAN 兩張網卡](/img/system-basics-07-ncpa.png)

![LAN 的 IPv4 內容：172.16.1.254／255.255.255.0、DNS 127.0.0.1](/img/system-basics-08-ipv4-lan.png)

![WAN 的 IPv4 內容：139.223.1.1／255.255.255.0、預設閘道留空](/img/system-basics-09-ipv4-wan.png)

### 為什麼兩張網卡都不設預設閘道？

Host-01 本身就是 `172.16.1.0/24` 與 `139.223.1.0/24` 之間的閘道，兩張網卡皆直接連在兩個網段上，因此預設閘道必須留空；若填寫閘道，反而可能把封包誤送上層或造成迴路。預設閘道只要設定在用戶端即可：WK-01 指向 `172.16.1.254`，NB-01 指向 `139.223.1.1`。

## 步驟 5：用伺服器管理員安裝「路由」並開啟 IP 轉送

WK-01 位於 LAN（`172.16.1.0/24`），Fedora-01 與 NB-01 位於 WAN（`139.223.1.0/24`）。Host-01 兩張網卡預設不會互相轉送封包，但 WK-01 需要連到 `https://internal.tyai.com.tw`（139.223.1.100），NB-01 也需要連到 `https://www.tyai.com.tw`（172.16.1.254），因此必須開啟 Host-01 的 IPv4 路由。

::: info 圖 2 與附表 A 的差異
試題圖 2 把 Fedora-xx 和 WK-xx 畫在 Host-xx 下方的同一台交換器，但附表 A 給 Fedora-xx 的 IP 是 `139.223.xx.100/24`，屬於 WAN 網段。圖 2 是邏輯示意圖，本指南依附表 A 的 IP 把 Fedora-01 橋接到 WAN。若現場對接法有疑問，請在評分前向評審確認。
:::

### 5.1 新增「遠端存取」的「路由」角色服務

1. 開啟 **伺服器管理員**（開始 → 伺服器管理員）。
2. 點選 **管理(M)** → **新增角色及功能(A)**（或點儀表板第 2 項「新增角色及功能」）。
3. 「安裝類型」選 **角色型或功能型安裝** → 下一步。
4. 「伺服器選擇」確認選取 `Host-01` → 下一步。
5. 「伺服器角色」勾選 **遠端存取**，同時一併勾選其餘角色（AD DS、DNS、DHCP、Web Server IIS，下一章 AD DS 會用到）；每當跳出「新增…所需的功能」提示時按 **新增功能**。
6. 在「遠端存取」的「角色服務」頁，只勾選 **路由**（清單中的「路由」／Routing，不要勾選 DirectAccess/VPN 等無關項目）；若跳出「新增 路由 所需的功能」提示，按 **新增功能**。接著在各角色的說明頁與 IIS 角色服務頁維持預設按 **下一步**，到確認頁按 **安裝**。
7. 安裝完成後按 **關閉**。

![伺服器角色：勾選 Active Directory 網域服務、DHCP 伺服器、DNS 伺服器、Web Server (IIS)、遠端存取](/img/ad-ds-04-role-select.png)

### 5.2 用「路由及遠端存取」主控台啟用 LAN 路由

1. 在伺服器管理員點選 **工具(T)** → **路由及遠端存取**（或執行 `rrasmgmt.msc`）。
2. 展開左側伺服器節點，對伺服器名稱按右鍵 → **設定並啟用路由及遠端存取**（Configure and Enable Routing and Remote Access）。
3. 在精靈歡迎頁按 **下一步**；「設定」頁選 **自訂設定**（Custom configuration）→ 下一步。
4. 在服務清單勾選 **LAN 路由(L)** → 下一步 → 完成。
5. 若出現防火牆連接埠警告（「路由及遠端存取無法…在 Windows 防火牆服務中開啟…的連接埠」），按 **確定**；接著在「啟動服務」對話框點選 **啟動服務** 並等待初始化。完成後伺服器圖示會變成綠色向上箭頭，左側也會出現 **IPv4** 節點。
6. 展開 **IPv4** → **一般**，右側清單應顯示 `WAN`（139.223.1.1）與 `LAN`（172.16.1.254）兩個固定介面。

![路由及遠端存取伺服器安裝精靈的「設定」頁：選最下方的「自訂設定(C)」](/img/system-basics-10-rras-wizard.png)

![路由及遠端存取：自訂設定勾選「LAN 路由(L)」](/img/system-basics-11-rras-lan.png)

![路由及遠端存取 IPv4 一般：WAN（139.223.1.1）與 LAN（172.16.1.254）兩個固定介面](/img/system-basics-12-rras-ipv4.png)

::: warning 不同時開啟轉送的後果（114 年實測）
如果 Host 未開啟 IPv4 轉送，WAN 側的 Fedora 將無法連到 172.16.1.254（ping 100% 遺失、DNS 查詢卡住），LAN 側的 WK 也連不到 Fedora HTTPS。

114 年實測結果：開啟轉送後，Fedora ping LAN 會回應 `ttl=127`、`getent hosts` 能立即解析記錄，且重新開機後設定仍會保留。
:::

## 步驟 6：用命令提示字元確認（單行驗證）

對開始按鈕按右鍵 → **Windows PowerShell(系統管理員)**（或終端機），逐行執行確認：

```powershell
hostname
```

```powershell
ipconfig /all | Select-String "IPv4","預設閘道","DNS"
```

```powershell
Get-NetIPInterface -AddressFamily IPv4 | Format-Table InterfaceAlias, Forwarding
```

預期結果：主機名稱為 `Host-01`；`LAN` 為 172.16.1.254/24、`WAN` 為 139.223.1.1/24，兩者預設閘道皆空白、DNS 為 127.0.0.1；`Forwarding` 皆顯示 `Enabled`。

::: details 指令做法（選用）：PowerShell
若不方便使用圖形介面，可改用以下指令（115 初次建置時驗證可行，後續改以 GUI 重做；`Format-Volume` 那一條未實測）。第一條執行後請先重新開機，再用系統管理員 PowerShell 繼續；Host-Only 網卡要先安裝 VirtualBox 才有：

```powershell
Rename-Computer -NewName "Host-01" -Force
```

```powershell
Restart-Computer
```

```powershell
Set-Volume -DriveLetter C -NewFileSystemLabel "System"
```

格式化 D: 會清空該磁碟區，先確認 D: 是剛建立的空分割：

```powershell
Format-Volume -DriveLetter D -FileSystem NTFS -NewFileSystemLabel "VMachine"
```

```powershell
$vbm = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"
```

```powershell
$lan = @(& $vbm list hostonlyifs | Select-String '^Name:')[0].Line.Trim().Substring(5).Trim()
```

```powershell
& $vbm hostonlyif ipconfig "$lan" --ip 172.16.1.254 --netmask 255.255.255.0
```

```powershell
& $vbm dhcpserver modify --ifname "$lan" --disable
```

```powershell
Get-NetAdapter | Where-Object InterfaceDescription -like '*Host-Only*' | Rename-NetAdapter -NewName "LAN"
```

WAN 的篩選字串 `82574L` 是本實驗機的網卡型號。先用 `Get-NetAdapter` 查看自己的網卡型號，再替換：

```powershell
Get-NetAdapter | Where-Object InterfaceDescription -like '*82574L*' | Rename-NetAdapter -NewName "WAN"
```

```powershell
New-NetIPAddress -InterfaceAlias "WAN" -IPAddress 139.223.1.1 -PrefixLength 24
```

```powershell
Set-DnsClientServerAddress -InterfaceAlias "LAN" -ServerAddresses 127.0.0.1
```

```powershell
Set-DnsClientServerAddress -InterfaceAlias "WAN" -ServerAddresses 127.0.0.1
```

```powershell
Install-WindowsFeature -Name Routing -IncludeManagementTools
```

```powershell
Get-NetIPInterface -AddressFamily IPv4 | Set-NetIPInterface -Forwarding Enabled
```

```powershell
Set-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters" -Name "IPEnableRouter" -Value 1 -Type DWord
```

```powershell
Set-ExecutionPolicy RemoteSigned -Scope LocalMachine -Force
```
:::

## 對應評分

> **第 4 項**：主機名稱 `Host-xx`，C: 100 GB（`System`）／D: 其餘（`VMachine`）。
> **第 5 項**：網路介面名稱、IP Address（`LAN` 172.16.xx.254/24、`WAN` 139.223.xx.1/24）與路由互通。
