# 主機命名、磁碟與網路（第 4、5 項）

::: info 本章對應
- 第 4 項：實體機名稱 `Host-01`（實際請用 `Host-xx`）、硬碟容量與標籤（C: `System`、D: `VMachine`）。
- 第 5 項：網路介面的名稱（`LAN`、`WAN`）與 IP（`172.16.1.254/24`、`139.223.1.1/24`）。
- 後續 WK-01 ↔ Fedora-01、NB-01 ↔ LAN 的互通：Host-01 需啟用 IPv4 路由。
:::

::: tip 本章操作方式
115 版以 **Windows 圖形介面**操作：電腦改名用「系統內容」、磁碟標籤與 D: 代號用「磁碟管理」、網卡改名與 IP 用「網路連線」的 IPv4 內容視窗、Host-Only 位址用 VirtualBox「網路管理員」、路由用 Server Manager 的「新增角色及功能」與「路由及遠端存取」。
:::

## 步驟 1：用「系統內容」把電腦改名為 Host-01

::: danger 先改名再升級網域控制站
務必在升級 AD DS 前完成改名；升級後再改須 `netdom` 並調整 DNS/SPN，風險高。
:::

1. 在開始按鈕按右鍵 → **執行(R)**。
2. 在「執行」對話框輸入 `sysdm.cpl` → 按 **確定**。
3. 在「系統內容」視窗確認在 **電腦名稱** 分頁，按 **變更(C)…**。
4. 在「電腦名稱/網域變更」的 **電腦名稱(C)** 欄位輸入 `Host-01`（`01` 換成自己的崗位號碼），按 **確定**。
5. 出現「您必須重新啟動電腦，才能套用這些變更」提示按 **確定**，回「系統內容」視窗按 **關閉**。
6. 畫面跳出「您必須重新啟動電腦…」對話框，按 **立即重新啟動(R)**。

![系統內容：紅框為電腦名稱右側的「變更…」按鈕](/img/system-basics-01-sysdm.png)

![電腦名稱/網域變更：在「電腦名稱」欄輸入 Host-01](/img/system-basics-02-rename-dialog.png)

## 步驟 2：用「磁碟管理」格式化 D: 並設定標籤

安裝程式在上一章建立了「系統保留 100 MB」、「主要 99.9 GB（C:）」、「修復分割 863 MB」與「主要 412 GB（D:）」；其中 412 GB 分割雖已配到代號 D:，但檔案系統仍是 RAW（未格式化），C: 的標籤也還不是 `System`。

::: warning 試題要求：C: 100 GB 標籤 System、其餘全部 D: 標籤 VMachine
標籤大小寫要一致：`System`、`VMachine`（V、M 大寫）。本節用圖形介面完成，不需要 `diskpart`。
:::

1. 在開始按鈕按右鍵 → **磁碟管理(K)**。
2. 確認「磁碟 0」有四個分割：系統保留 100 MB、C: 99.06 GB（NTFS）、修復分割 863 MB、D: 412.00 GB（RAW）。
3. 對 **D:（412 GB RAW）** 按右鍵 → **格式化(F)…** → 在 **磁碟區標籤(V)** 欄位把預設「新磁碟區」改成 `VMachine`、檔案系統 **NTFS**、勾選 **執行快速格式化(P)** → **確定** → 格式化警告按 **確定**。
4. C: 改名：對 **系統 (C:)** 按右鍵 → **內容(P)** → 在 **一般** 分頁的 **磁碟機標籤** 輸入 `System` → **確定**。
5. 回到「磁碟管理」確認磁碟區清單顯示 `System (C:)` 與 `VMachine (D:)`，兩者都是 NTFS、良好。

::: tip 115 實測注意事項
本節在 2026-12-22 以全新 GUI 安裝的 Host-01 實際操作。若你的「磁碟管理」開啟時出現「初始化磁碟」提示，選 **MBR（主開機記錄）** 後確定（本實驗機安裝程式已建立 MBR 分割，沒有再跳此提示）。Windows 內容量以 GiB 顯示，99.9 GB 與 412 GB 是正常換算。
:::

![磁碟管理：分割 3（約 412 GB）指派 D:、格式化並標籤 VMachine；C: 標籤改 System](/img/system-basics-03-diskmgmt.png)

![格式化 D:：在磁碟區標籤欄位輸入 VMachine、NTFS、執行快速格式化](/img/system-basics-04-format.png)

![完成後本機可見 System (C:) 與 VMachine (D:)](/img/system-basics-05-volume.png)

## 步驟 3：設定 VirtualBox Host-Only 網卡（LAN）

比賽機有兩張實體網卡（LAN＋WAN）；本實驗機（Proxmox 虛擬機）只有一張實體網卡，第二張由 VirtualBox 的 Host-Only 虛擬網卡提供。Host-Only 預設位址 `192.168.56.1` 且有時啟用內建 DHCP，要改成 `172.16.1.254/24` 並關閉 DHCP。

::: danger 先安裝 VirtualBox 才有 Host-Only 網卡
Host-Only 網卡與「網路管理員」由 VirtualBox 提供。請先到 [VirtualBox 建置虛擬機](/guide/virtualbox) 步驟 1 安裝 VirtualBox（本實驗機用移動式安裝媒體 `G:\VBoxWin.exe` 與 `VC_redist.x64.exe`），再回來做本節。實體競賽機兩張都是實體網卡，不需要 Host-Only。
:::

1. 開啟 **Oracle VirtualBox 管理員**。
2. 選單 **檔案(F)** → **工具(T)** → **網路(N)…**（Ctrl+H；VirtualBox 7.2.22 把「網路管理員」放在這裡），選 **「僅限主機」網路** 分頁。
3. 選取 `VirtualBox Host-Only Ethernet Adapter`，在下方 **介面卡(A)** 分頁選 **手動組態介面卡(M)**，將 **IPv4 位址(I)** 改為 `172.16.1.254`、**IPv4 網路遮罩(M)** `255.255.255.0`，按 **套用**。
4. 切到 **DHCP 伺服器(D)** 分頁，取消勾選 **啟用伺服器(E)**（7.2.22 全新安裝預設為勾選啟用），按 **套用**。
5. 回到 Windows 桌面，在開始按鈕按右鍵 → **網路連線(W)**。
6. 找到 `VirtualBox Host-Only Ethernet Adapter`，對它按右鍵 → **重新命名(M)**，輸入 `LAN` 後按 Enter。
7. 找另一張實體網卡（本實驗機描述為 `Intel(R) 82574L Gigabit Ethernet Connection`，名稱可能顯示「乙太網路」），右鍵 → **重新命名(M)**，輸入 `WAN` 後按 Enter。

![VirtualBox 網路視窗的僅限主機網路：IPv4 172.16.1.254/24、DHCP 伺服器停用](/img/system-basics-06-vbox-network.png)

## 步驟 4：用 IPv4 內容視窗設定兩張網卡的 IP

| 網卡 | IP | 子網路遮罩 | 預設閘道 | 慣用 DNS |
| --- | --- | --- | --- | --- |
| `LAN`（Host-Only） | `172.16.1.254` | `255.255.255.0` | 留空 | `127.0.0.1` |
| `WAN`（實體網卡） | `139.223.1.1` | `255.255.255.0` | 留空 | `127.0.0.1` |

**LAN（Host-Only）**：若步驟 3 已在 VirtualBox 網路管理員設定 IPv4，打開 `LAN` 的 IPv4 內容應該已帶入 `172.16.1.254`；只需改 DNS。

1. 在「網路連線」視窗對 **LAN** 按右鍵 → **內容(R)**。
2. 在清單點選 **網際網路通訊協定第 4 版 (TCP/IPv4)** → 按 **內容**。
3. 確認已選 **使用下列的 IP 位址**，IP 位址 `172.16.1.254`、子網路遮罩 `255.255.255.0`、預設閘道留空。
4. 選 **使用下列的 DNS 伺服器位址**，慣用 DNS 伺服器填 `127.0.0.1`，備用留空 → **確定** → **關閉**。

**WAN（實體網卡）**：

1. 對 **WAN** 按右鍵 → **內容(R)**。
2. 選 **網際網路通訊協定第 4 版 (TCP/IPv4)** → **內容**。
3. 選 **使用下列的 IP 位址**：IP 位址 `139.223.1.1`、子網路遮罩 `255.255.255.0`、預設閘道留空。
4. 選 **使用下列的 DNS 伺服器位址**：慣用 DNS 伺服器 `127.0.0.1`、備用留空 → **確定** → **關閉**。

![網路連線：已改名的 LAN 與 WAN 兩張網卡](/img/system-basics-07-ncpa.png)

![LAN 的 IPv4 內容：172.16.1.254／255.255.255.0、DNS 127.0.0.1](/img/system-basics-08-ipv4-lan.png)

![WAN 的 IPv4 內容：139.223.1.1／255.255.255.0、預設閘道留空](/img/system-basics-09-ipv4-wan.png)

### 為什麼兩張網卡都不設預設閘道？

Host-01 本身就是 `172.16.1.0/24` 與 `139.223.1.0/24` 之間的閘道，兩張網卡都直接相連，預設閘道要留空；若填閘道會把封包誤送上游或形成迴路。預設閘道只需在用戶端設定：WK-01 指向 `172.16.1.254`，NB-01 指向 `139.223.1.1`。

## 步驟 5：用 Server Manager 安裝「路由」並開啟 IP 轉送

WK-01 在 LAN（`172.16.1.0/24`），Fedora-01 與 NB-01 在 WAN（`139.223.1.0/24`）。Host-01 的兩張網卡預設不轉送封包：WK-01 要連 `https://internal.tyai.com.tw`（139.223.1.100），NB-01 要連 `https://www.tyai.com.tw`（172.16.1.254），都必須靠 Host-01 的 IPv4 路由。

### 5.1 新增「遠端存取」的「路由」角色服務

1. 開啟 **伺服器管理員**（開始 → 伺服器管理員）。
2. 選 **管理(M)** → **新增角色及功能(A)**（或儀表板第 2 項「新增角色及功能」）。
3. 「安裝類型」選 **角色型或功能型安裝** → 下一步。
4. 「伺服器選擇」確認選取 `Host-01` → 下一步。
5. 「伺服器角色」勾選 **遠端存取**，跳出提示按 **新增功能**；其餘角色（AD DS、DNS、DHCP、Web Server IIS）也一起勾選（下一章 AD DS 會用到）。
6. 在「遠端存取」的「角色服務」頁，勾選 **路由**（清單中的「路由」／Routing；不要勾 DirectAccess/VPN 等不需要的項目）→ 下一步 → 安裝。
7. 安裝完成後按 **關閉**。

![伺服器角色：勾選 Active Directory 網域服務、DHCP 伺服器、DNS 伺服器、Web Server (IIS)、遠端存取](/img/ad-ds-04-role-select.png)

### 5.2 用「路由及遠端存取」主控台啟用 LAN 路由

1. 伺服器管理員 → **工具(T)** → **路由及遠端存取**（或執行 `rrasmgmt.msc`）。
2. 展開左側伺服器節點，對伺服器名稱按右鍵 → **設定並啟用路由及遠端存取(Configure and Enable Routing and Remote Access)**。
3. 精靈歡迎頁按 **下一步**，設定選 **自訂設定(Custom configuration)** → 下一步。
4. 服務清單勾選 **LAN 路由(L)** → 下一步 → 完成。
5. 若跳出防火牆連接埠警告（「路由及遠端存取無法…在 Windows 防火牆服務中開啟…的連接埠」）按 **確定**；在「啟動服務」對話框按 **啟動服務**，等初始化完成。之後伺服器圖示變成綠色向上箭頭，左側出現 **IPv4** 節點。
6. 展開 **IPv4** → **一般**，右側應看到 `WAN`（139.223.1.1）與 `LAN`（172.16.1.254）兩個固定介面；另外在「網路連線」對網卡 IPv4 內容 → **進階(V)…** 可確認 **IP 啟用** 已勾選（由路由服務啟用）。

![路由及遠端存取伺服器安裝精靈的「設定」頁：選最下方的「自訂設定(C)」](/img/system-basics-10-rras-wizard.png)

![路由及遠端存取：自訂設定勾選「LAN 路由(L)」](/img/system-basics-11-rras-lan.png)

![路由及遠端存取 IPv4 一般：WAN（139.223.1.1）與 LAN（172.16.1.254）兩個固定介面](/img/system-basics-12-rras-ipv4.png)

::: warning 不同時開啟轉送的後果（114 年實測）
若 Host 沒開 IPv4 轉送，WAN 的 Fedora 連不到 172.16.1.254（ping 100% 遺失、DNS 查詢卡住），LAN 的 WK 也連不到 Fedora HTTPS。114 年開啟轉送後 Fedora ping LAN 回應 `ttl=127`、`getent hosts` 立刻解出記錄，重開機後設定保留。
:::

## 步驟 6：用命令提示字元確認（單行驗證）

在開始按鈕按右鍵 → **Windows PowerShell(系統管理員)**（或終端機）執行單行確認：

```powershell
hostname
```

```powershell
ipconfig | Select-String "IPv4","預設閘道","DNS"
```

```powershell
Get-NetIPInterface -AddressFamily IPv4 | Format-Table InterfaceAlias, Forwarding
```

預期：主機名 `Host-01`；`LAN` 172.16.1.254/24、`WAN` 139.223.1.1/24、兩者預設閘道空白、DNS 127.0.0.1；`Forwarding` 皆為 `Enabled`。

::: details 指令做法（選用）：PowerShell
若不方便點圖形介面，以下為等效指令（115 實驗室第一次建置已驗證，之後改以 GUI 重做；GUI 與指令等效）：

```powershell
Rename-Computer -NewName "Host-01" -Force
```

```powershell
Set-Volume -DriveLetter C -NewFileSystemLabel "System"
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
