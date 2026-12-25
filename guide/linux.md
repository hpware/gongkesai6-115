# Fedora-01（Linux）

::: info 本章對應
- 第 4 項：VirtualBox 虛擬機 `Fedora-01`、磁碟 **60 GB**、建置於 `D:\VMachine\Fedora-01`
- 第 5 項：管理帳號 `root`、`RD01`–`RD100`（`RDGroup`，`RD2026@`，shell `/bin/bash`）、網路介面名稱 `Eth0` 與 IP `139.223.1.100/24`
- 第 6 項：`https://internal.tyai.com.tw`（實體路徑 `/var/www/linux`），基本驗證＋僅 WK-01 可存取，憑證由 Host CA 簽發
- 第 8 項：能讓 NB-01 以遠端桌面連線操控（本指南用 GNOME 內建遠端桌面，預設 3389 埠；題目允許連接埠與加密方式不拘）
:::

## 1. 建立虛擬機與安裝 Fedora 43

在 VirtualBox 建立 `Fedora-01`（指令見 [VirtualBox 章](/guide/virtualbox) 第 2 節；115 先以 2048 MB 建立，實際安裝時調高，見下方 RAM 實測）：

| 設定 | 值 |
| --- | --- |
| 名稱 | `Fedora-01` |
| 類型／版本 | Linux / Fedora (64-bit) |
| 記憶體 | **4096 MB** 安裝（115 實驗室 2026-12-24 重建值；安裝完成後正常使用改回 **3072 MB**。VirtualBox 章建立時是 2048 MB。考場實體 PC 不受此限） |
| 硬碟 | 60 GB（VDI，動態配置，`D:\VMachine\Fedora-01\Fedora-01.vdi`；2026-12-24 以媒體管理員刪除舊 VDI 後重建新檔） |
| 儲存控制器 | SATA → 勾選 **使用主機 I/O 快取**（本實驗室慢速巢狀磁碟必需；考場實體 PC 不勾也能運作，勾選無害；見 [VirtualBox 章](/guide/virtualbox) 第 2 節） |
| 網路介面卡 1 | **橋接介面卡**，綁定接 WAN（`139.223.1.0/24`）的實體網卡 |
| 顯示 | VBoxVGA、視訊記憶體 128 MB |

確認要橋接的 WAN 網卡（Host-01 上 IPv4 為 `139.223.1.1` 的那張，不要選 `172.16.1.254` 的 Host-Only）：

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" list bridgedifs | Select-String "Name:|IPAddress:|Status:"
```

::: warning 安裝完成先退出 ISO 再開機
安裝完成後若未卸載光碟機的 ISO，重開機可能再進入 Live 環境（設定重開後消失）。請先關機，至 **VirtualBox → 設定 → 儲存媒體** 移除 ISO，或把開機順序改為硬碟優先。

115 最後檢查 **Fedora-01 → 設定 → 儲存媒體**：控制器 IDE 底下是空的、控制器 SATA 只有 `Fedora-01.vdi`，Live ISO 已不在光碟機（截圖見下方），所以本輪不需要再移除。
:::

![VirtualBox 的 Fedora-01 儲存媒體設定（115）：SATA 只有 Fedora-01.vdi，IDE 無裝置](/img/linux-16-virtualbox-storage.png)

::: danger 115 實驗室實測的 RAM 教訓（巢狀慢碟特例）
Fedora-43 Live 安裝在本實驗室（Proxmox VM 125 內再跑 Host-01 VirtualBox）曾兩次卡死：

- **2048 MB**：Anaconda 卡在 Storage configuration 的 `Creating disklabel on /dev/sda` 約 18 分鐘無進度（CPU 持續約 53%），只好關機改記憶體。
- **4096 MB**：重開重裝後卡在 `Creating btrfs on /dev/sda3` 約 50 分鐘；Proxmox 端磁碟寫入只有約 30 KB/s，Host-01 工作管理員顯示 VirtualBox 佔 51% CPU、記憶體 6.4/8.0 GB。再關機把記憶體改 **5120 MB**。
- **5120 MB**：重裝時 Storage configuration 約 30 秒內完成，Software installation 正常推進，最後安裝成功（截圖 `linux-15-virtualbox-ram.png` 是完成後的 VirtualBox 系統設定 5120 MB）。

這是實驗室磁碟非常慢造成的 **lab-only** 現象；考場實體 PC 安裝不會有這種問題。若你也在慢的巢狀 VirtualBox 練習，建議一開始就把 Fedora-01 記憶體設 4096–5120 MB，並用 `Proxmox` 或工作管理員看磁碟寫入，不要一直以為是當機。

2026-12-24 續測補記：第一次嘗試時，實驗室 Proxmox VM 125 只有 8 GB RAM，卻把 Fedora-01 給了 5120 MB，結果 Host-01 記憶體耗盡、swap 到慢 NAS 而多次凍結，Fedora-01 的 btrfs 根在 dnf 交易中 I/O error 轉唯讀；**這是實驗室 RAM 不足造成的 lab-only 問題**。續測把 VM 125 提高到 12 GB（沒有再更高），並把 Fedora-01 正常使用改為 **3072 MB**；之後檔案系統一度 `rw`、`btrfs device stats` 全 0、`btrfs scrub start -B /` 回報 `no errors found`，但進行離線 RPM 修復時 `/dev/sda3` 又發生 write barrier I/O failure 強制唯讀（見 [離線章](/guide/linux-rpm-offline) 第 6 節）。

**2026-12-24 重建（I/O 快取修正）**：舊 VDI 的 btrfs 根目錄在修復 RPM 時再次 write barrier `I/O error` 轉唯讀，因此依 [VirtualBox 章](/guide/virtualbox) 第 2 節在 SATA 控制器勾選 **使用主機 I/O 快取**，以媒體管理員刪除舊 60 GB VDI 後建立全新 `D:\VMachine\Fedora-01\Fedora-01.vdi`（60 GB 動態 VDI），並以 **4096 MB** 重裝 Fedora 43：分割與寫入正常（Storage configuration 很快完成，安裝約 34 分鐘完成），完成後把記憶體改回 **3072 MB**。開機後 `findmnt /` 為 `rw`、`sudo dmesg | grep -ci 'I/O error'` 為 `0`、`ping 172.16.1.254` 0% loss（截圖 `linux-23-health.png`）。可見慢速巢狀磁碟真正需要的是 **使用主機 I/O 快取**；有勾選時 4096 MB 已足夠安裝（VM 125 為 12 GB）。
:::

![VirtualBox 的 Fedora-01 系統設定：正常使用基礎記憶體 3072 MB（2026-12-24 以 4096 MB＋使用主機 I/O 快取安裝完成後改回）](/img/linux-15-virtualbox-ram.png)

### Fedora 43 Workstation 安裝畫面

Fedora Workstation Live 43 安裝程式共四步：Welcome → Installation method → Storage configuration → Review and install。

::: danger 開機選單預設是「Test this media」，在 VirtualBox 內媒體檢查失敗會停止開機
Fedora Live ISO 開機先出現 GRUB 選單，**預設反白第二項 `Test this media & start Fedora-Workstation-Live`**。直接等倒數或按 Enter 會跑媒體檢查，114 年實測在 VirtualBox 以 `host:E:` 掛載時檢查 FAIL 並停止開機（`Supported ISO: no`、`Media check failed`）。**必須在倒數結束前按 `↑` 選第一項 `Start Fedora-Workstation-Live` 再按 Enter**；或在選單按 `e` 刪掉 `rd.live.check` 後 Ctrl+X（未測）。115 若不小心進入媒體檢查，可在檢查畫面按 `Esc` 中止，仍會進入 Live 桌面；或重開在倒數結束前按 `↑`。
:::

::: tip 安裝畫面實測補充（114 年；115 本輪見本節與章末）
- 巢狀環境下 GNOME 反應慢，點擊後常要等 15–60 秒才有畫面變化，請耐心等不要連點；按鈕可能被 VirtualBox 視窗底部遮住，需改成全螢幕（檢視 → 全螢幕模式）才看得到，或先關閉 Windows 右側通知中心。
- 安裝中途中止後重裝同一台 VM 時，第二步「Installation method」會預選「Share disk with other operating systems」，務必改選 **Use entire disk**。
- 本實驗室磁碟很慢時 Anaconda 可能長時間停在 Storage configuration；先看 Host 磁碟有沒有在寫入，再判斷是慢還是卡死。
- 安裝完成頁只有 `Exit to live desktop`（文字說 reboot 但沒有重開按鈕）；此時若 ISO 還掛著，請先關機退出 ISO 再開機。
:::

![Fedora 43 安裝程式 Review and install（115）：Use entire disk 與分割清單；右側為 Host-01 的 Windows 通知中心](/img/linux-17-install-review.png)

115 安裝步驟（實測 ISO 為 `Fedora-Workstation-Live-43-1.6.x86_64.iso`）：

1. Welcome：English (United States)、鍵盤 us → Next。
2. Installation method：按 Change destination，選內接磁碟 **ATA VBOX HARDDISK (sda) 64.4 GB**，選 **Use entire disk** → Done → Next。
3. Storage configuration：**不要勾 Encrypt my data**。
4. Review and install：確認分割（biosboot 1.05 MB、boot 2.15 GB ext4、btrfs 62.3 GB 含 `/` 與 `/home`）、勾選 `I understand that all existing data will be erased` → **Erase data and install**；看到 Software installation 百分比推進代表正在安裝（115 在 5120 MB 下正常跑完）。

### 首次開機：GNOME Initial Setup

115 實測（Fedora 43 Workstation Live 安裝完成重開機從硬碟進入 GNOME Initial Setup；畫面為英文，以下用畫面原字）：

1. Welcome：按 **Next**（English 已選）。
2. Typing：**English (US)** 已勾選 → Next。

![GNOME Initial Setup：Typing，English (US) 已選](/img/linux-01-setup-typing.png)

3. Privacy：把 **Location Services** 與 **Automatic Problem Reporting** 兩個開關都切到關（灰色）→ Next。

![GNOME Initial Setup：Privacy，兩個開關都關閉](/img/linux-02-setup-privacy.png)

4. Time Zone：在 `Search cities` 輸入 `taipei`，清單中選 **Taipei, Taiwan**（不是 `Taipei / Songshan Domestic Airport, Taiwan`）→ 確認地圖泡泡顯示 `CST (UTC+08)` → Next。

![GNOME Initial Setup：Time Zone 選 Taipei, Taiwan，CST (UTC+08)](/img/linux-03-setup-timezone.png)

5. Third-Party Repositories：不要按 Enable Third-Party Repositories → Next（115 未截圖）。
6. About You：Full Name 與 Username 都填 `labadmin` → Next（Initial Setup 強制要建立一個一般使用者才能登入桌面；`labadmin` 會自動加入 wheel 群組可用 sudo。題目管理帳號 `root` 另外用 `passwd root` 設定，見下）。

![GNOME Initial Setup：About You，Full Name 與 Username 都是 labadmin](/img/linux-04-setup-about-you.png)

7. Password：兩欄都輸入 `Skills@2026` → Next。

![GNOME Initial Setup：設定 labadmin 密碼（畫面遮罩顯示 11 個點）](/img/linux-05-setup-password.png)

8. Setup Complete：按 **Start Using Fedora Linux** → 進入桌面後 Welcome 視窗按 **Skip**。

![GNOME Initial Setup：All done，Start Using Fedora Linux](/img/linux-06-setup-complete.png)

### 設定主機名稱 `Fedora-01`（GNOME 設定，115 GUI 實測）

115 實際用圖形介面設定，重開機後仍生效；開啟終端機：按 `Super`（Windows 鍵）或點左上角 **Activities** → 輸入 `terminal` → 等搜尋結果出現後**點 Terminal 圖示**（115 重建時直接按 Enter 不會開啟；也可按 `Alt+F2` 輸入 `ptyxis`）。Fedora 43 預設終端機是 Ptyxis，**沒有 `gnome-terminal` 指令**。

1. 按 `Super` → 輸入 `settings` → 開 **Settings**。
2. 左側捲到下面點 **System** → 點 **About**。
3. 在 **Device Name** 一列（初始顯示 `fedora`）點右邊鉛筆圖示。
4. 清空輸入框，輸入 `Fedora-01`，按 Enter（或按右側勾勾）。標題列與終端機提示符號變成 `labadmin@Fedora-01:~$`。

![GNOME Settings → System → About：Device Name 改成 Fedora-01](/img/linux-07-device-name.png)

若想用指令設定（114 已測，115 等效用 GUI 完成）：

```bash
sudo hostnamectl set-hostname Fedora-01
```

設定 root 密碼（附表 A 管理使用者是 `root`，密碼欄 `-` → 依題目預設用 `Skills@2026`；Fedora 預設鎖定 root、不在 Graphical Settings → Users 清單，需用終端機）：

```bash
sudo passwd root
```

輸入兩次 `Skills@2026`，看到 `password updated successfully`。115 實測 `sudo passwd -S root` 顯示 `root P ...`（`P` 表示已設密碼），`labadmin` 與 root 也用 `Skills@2026` 登入驗證成功。確認目前使用者有 sudo 權限（wheel 群組）：

```bash
id
```

## 2. 網路設定：介面名稱 `Eth0`、IP `139.223.1.100/24`

::: warning 題目指定網路介面名稱為 `Eth0`
附表 A 的 Interface 欄寫 `Eth0`（大寫 E），Fedora 預設乙太網卡是 `enp0s3`。只改 NetworkManager 連線名稱不夠，要用 systemd `.link` 改裝置名稱，且 **`OriginalName=` 要寫核心原始名稱 `eth0`（小寫）**；114 年曾實測寫 `enp0s3` 無效，重開機仍叫 `enp0s3`。115 實測 `.link` 檔內容如下：
:::

先看目前的介面名稱（115 安裝完是 `enp0s3  UP`）：

```bash
ip -br link
```

```bash
nmcli device status
```

建立 systemd `.link` 檔把 `eth0` 改名為 `Eth0`：

```bash
sudo tee /etc/systemd/network/10-eth0.link > /dev/null <<'EOF'
[Match]
OriginalName=eth0

[Link]
Name=Eth0
EOF
```

```bash
cat /etc/systemd/network/10-eth0.link
```

重建 initramfs（115 執行約 1 分鐘，完成後回到提示符號）：

```bash
sudo dracut -f
```

```bash
sudo reboot
```

![115 建立 /etc/systemd/network/10-eth0.link 並確認 root 密碼狀態](/img/linux-10-eth0-link.png)

重開機後確認裝置名稱（115 在慢速巢狀環境開機到 GDM 約 2.5–3 分鐘，請耐心等）：

```bash
ip -br link
```

115 重開後輸出 `Eth0  UP  00:00:27:25:8a:75 <BROADCAST,MULTICAST,UP,LOWER_UP>`，確認改名成功且開機後持續。

::: danger 115 踩到的坑：先設好 GNOME IPv4 再改名，開機後 IP 與 DNS 會消失
115 先透過 GNOME Settings 建立 `Wired connection 1`（手動 IPv4），之後才把 `enp0s3` 改名為 `Eth0`。重新開機後 NetworkManager 仍把舊設定檔綁在舊介面名 `enp0s3`，出現通知 `Connection failed / Activation of network connection failed`，`ip -br addr` 只剩 `Eth0` 的 IPv6 link-local，IPv4、路由與 DNS 全不見，`nmcli con mod <uuid> connection.interface-name Eth0` 也報 `invalid or not allowed setting 'connection'`。實際解法是刪掉舊連線、重新以 `ifname Eth0` 建立（已含 IPv4/Gateway/DNS），或一開始就先改名重開機，再做下面的 GNOME 設定。
:::

::: details 指令做法（選用）：重建綁在 Eth0 的靜態連線
115 因上述情況用這個指令做法重建；先看舊連線 UUID：

```bash
nmcli -t -f name,uuid connection show --active
```

刪除舊連線（UUID 換成自己畫面中的）：

```bash
sudo nmcli connection delete 305db654-5385-3332-acea-e5ceaf31ee5b
```

建立綁在 `Eth0` 的靜態連線（114 已實測，115 也用此指令重建成功）：

```bash
sudo nmcli connection add type ethernet ifname Eth0 con-name Eth0 ipv4.method manual ipv4.addresses 139.223.1.100/24 ipv4.gateway 139.223.1.1 ipv4.dns 139.223.1.1
```

```bash
sudo nmcli connection up Eth0
```
:::

### 2.1 用 GNOME Settings → Network → IPv4 → Manual 設定 IP

115 實際在圖形介面設定位址與閘道：

1. 開 **Settings** → 左側 **Network**。
2. 在 **Wired** 那列點右邊齒輪圖示，開啟 `Wired` 設定視窗。
3. 點 **IPv4** 分頁。
4. IPv4 Method 由 `Automatic (DHCP)` 改選 **Manual**。
5. Addresses 列填：Address `139.223.1.100`、Netmask `255.255.255.0`、Gateway `139.223.1.1`。
6. DNS：**115 兩次實測（2026-12-23、2026-12-24 重建）同一頁的 Automatic 開關點擊後都沒有反應、DNS 欄位保持灰色不可輸入**。因此 115 不做 GUI DNS，直接按 **Apply**，再用下方「指令做法（選用）：115 補設 DNS 的指令」以 `nmcli` 設定 DNS `139.223.1.1` 與 `ipv4.ignore-auto-dns yes`；位址、遮罩、閘道確定是由 GUI 填入並按 Apply 生效（若你的畫面開關可關閉，也可直接在 GUI 輸入 `139.223.1.1`）。
7. 按 **Apply**；回到 Network 頁，Wired 顯示 **Connected - 1,000 Mb/s**。

![GNOME Settings → Network：Wired 顯示 Connected - 1,000 Mb/s（115 按下 Apply 後）](/img/linux-09-network-connected.png)

![GNOME Settings → Network → Wired → IPv4：Manual、139.223.1.100 / 255.255.255.0 / 139.223.1.1](/img/linux-08-ipv4-manual.png)

::: warning 附表 A 沒有明列 Fedora-xx 的 Gateway 與 DNS
附表 A 只給 Fedora-xx 的 Interface `Eth0`、IP `139.223.xx.100/24`；本指南用 Host-xx WAN 位址 `139.223.1.1` 當 Gateway 與 DNS 是合理推論（同一 WAN 網段，DNS 由 Host-01 提供）。若考場 Host DNS 只聽 LAN，備援 DNS 是 `172.16.1.254`。115 實測 DNS `139.223.1.1` 可解析 `www.tyai.com.tw`。
:::

::: details 指令做法（選用）：115 補設 DNS 的指令
若已用 GUI 建好連線但 DNS 沒設到，查連線 UUID：

```bash
nmcli -t -f name,uuid connection show --active
```

設定 DNS `139.223.1.1` 並忽略 DHCP 提供的 DNS（115 實測）：

```bash
sudo nmcli connection modify 305db654-5385-3332-acea-e5ceaf31ee5b ipv4.dns 139.223.1.1 ipv4.ignore-auto-dns yes
```

```bash
sudo nmcli connection up 305db654-5385-3332-acea-e5ceaf31ee5b
```
:::

### 2.2 重開機後以文字輸出驗證（115 實測）

重新開機後（評分會重開機），在終端機依序檢查；以下為 115 實際輸出整理在截圖：

```bash
hostname
```

```bash
ip -br link
```

```bash
ip -br addr
```

```bash
ip route
```

```bash
resolvectl dns
```

```bash
ping -c 2 139.223.1.1
```

```bash
ping -c 2 172.16.1.254
```

```bash
getent hosts www.tyai.com.tw
```

![115 重開機後終端機驗證：hostname Fedora-01、Eth0 139.223.1.100/24、default via 139.223.1.1、DNS 139.223.1.1、兩個 ping 0% loss、getent 得到 172.16.1.254 www.tyai.com.tw](/img/linux-11-network-verified.png)

2026-12-24 以新磁碟重建 Fedora-01（SATA 勾使用主機 I/O 快取）並依本節「先改名、重開機、再用 GNOME 設 IPv4、最後 `nmcli` 設 DNS」的順序重做後，重開機重跑同一組指令結果相同（截圖 `linux-21-rebuild-network.png`、`linux-22-rebuild-ping.png`）；健康檢查 `findmnt /` 顯示 `rw`、`sudo dmesg | grep -ci 'I/O error'` 為 `0`（截圖 `linux-23-health.png`）。

![115 重建後重開機：hostname Fedora-01、Eth0 UP 139.223.1.100/24、default via 139.223.1.1、resolvectl dns Link 2 (Eth0) 139.223.1.1](/img/linux-21-rebuild-network.png)

![115 重建後：ping 139.223.1.1 與 172.16.1.254 皆 0% loss、getent hosts www.tyai.com.tw 回 172.16.1.254 www.tyai.com.tw](/img/linux-22-rebuild-ping.png)

![115 重建後健康檢查：findmnt / 為 btrfs rw、sudo dmesg | grep -ci 'I/O error' 為 0](/img/linux-23-health.png)

115 重開機後實測結果：

- `hostname`：`Fedora-01`
- `ip -br link`：`lo` 與 `Eth0  UP  00:00:27:25:8a:75`
- `ip -br addr`：`Eth0  UP  139.223.1.100/24 ...`
- `ip route`：`default via 139.223.1.1 dev Eth0 proto static metric 20100` 及 `139.223.1.0/24 dev Eth0`
- `resolvectl dns`：`Link 2 (Eth0): 139.223.1.1`
- `ping -c 2 139.223.1.1`：2 received, 0% packet loss
- `ping -c 2 172.16.1.254`：2 received, 0% packet loss
- `getent hosts www.tyai.com.tw`：`172.16.1.254 www.tyai.com.tw`

### 2.3 Firefox 驗證 `https://www.tyai.com.tw`

115 實測（在還未把 Host-01 根 CA 加入信任之前，憑證警告是正常的）：

1. 開 Firefox，確認可以連網後在網址列輸入 `https://www.tyai.com.tw/` 按 Enter。
2. 先出現 **Warning: Potential Security Risk Ahead**（因為 `www.tyai.com.tw` 的憑證是 Host-01 的 `TYAI-Root-CA` 企業根 CA 簽發，Fedora 尚未信任該根 CA）。

![Firefox 開 https://www.tyai.com.tw：Warning: Potential Security Risk Ahead（憑證尚未信任）](/img/linux-12-cert-warning.png)

3. 點 **Advanced...**，下方顯示 `Error code: SEC_ERROR_UNKNOWN_ISSUER`（115 實際畫面），確認 issuer 未知後按 **Accept the Risk and Continue**。

![Firefox 進階憑證資訊：SEC_ERROR_UNKNOWN_ISSUER，按 Accept the Risk and Continue](/img/linux-13-cert-details.png)

4. 網頁載入成功，顯示藍字 `崗位號碼：01`、`選手姓名：王小明`；網址列顯示 `Not Secure`（尚未信任 CA 的提示，等後續章節把 Host CA 加入信任並重開 Firefox 後就會消失）。

![Firefox 載入 https://www.tyai.com.tw 成功（115）：顯示崗位號碼 01 / 選手姓名 王小明](/img/linux-14-firefox-loaded.png)

::: tip 115 終端機交叉檢查
115 也用 `curl -k -I --max-time 10 https://www.tyai.com.tw/` 看到 `HTTP/2 200`（`-k` 略過尚未信任的憑證）；不加 `-k` 時要等第 4.8 節匯入根 CA 後才會通過。
:::

::: warning 第 4–6 節的 115 實測狀態
RD01–RD100 帳號建立（第 3 節）已在 2026-12-24 以重建的真 VDI 完整重測成功（含 `su - RD50` 登入）。第 4 節 `internal.tyai.com.tw`：115 已完成 certsrv 網頁下載 CA、申請含 SAN 的憑證、放置憑證與私鑰、建立 `/var/www/linux`、`htpasswd`、Apache 設定與防火牆；**Firefox 根 CA 匯入、站台 403／憑證檢視器截圖與 Host-01／WK-01 最終驗證尚未完成（VM125 宿主存檔延遲造成凍結，見第 7 節）**。第 5 節遠端桌面與第 6 節服務開機檢查仍沿用 114 年內容，尚未在 115 重做。
:::

## 3. 建立 RD01–RD100（群組 RDGroup、shell /bin/bash）

> **115 狀態：已重做（2026-12-23 舊 VDI；2026-12-24 以新 60 GB VDI 重建 Fedora-01 後完整重測成功，含 `su - RD50` 登入）。** 先實際打開 GNOME 設定 → 使用者（Users）嘗試新增帳號，記錄 GUI 能與不能做的事，再用終端機建立 RDGroup 與 RD01–RD100。2026-12-24 新系統（搭配 VirtualBox「使用主機 I/O 快取」，見第 1 節）依下面指令重新建立全部帳號：`getent group RDGroup` 為 `RDGroup:x:1001:`、`getent passwd RD01`／`RD100` 欄位正確、主要群組 gid 計數 `100`、`id RD50` 主要群組 `RDGroup`，`su - RD50` 輸入 `RD2026@` 後提示字元成為 `RD50@Fedora-01:~$`，`whoami` 回 `RD50`。舊 VDI 的 RD50 登入失敗已由新磁碟重建解決。

### 3.1 先看 GNOME 設定 → 使用者能做什麼

115 實際開啟的路徑：桌面右上角系統選單 → 齒輪 **Settings** → 左上搜尋 **Users** → 點 **Users** → 右上 **Unlock…**（輸入 `labadmin` 密碼 `Skills@2026`）→ **Add User**。

![115 GNOME 設定 → 使用者：解鎖後顯示 labadmin，可按 Add User](/img/linux-18-users-settings.png)

![115 Add User 對話框：可選 Account Type、Full Name、Username，密碼可選首次登入設定或現在設定](/img/linux-19-add-user-dialog.png)

GUI 可以做的事：新增使用者帳號、填 Full Name 與 Username、選 Account Type（Administrator 或 Standard，115 預設是 Administrator）、設定密碼（User sets password on first login 或 Set password now）、變更密碼、刪除帳號、自動登入與語言。

GUI **不能**做的事（無法滿足附表 B，所以本章帳號最後用終端機建立）：

| 附表 B 要求 | GNOME 設定 → 使用者 |
| --- | --- |
| 使用者名稱 `RD01`～`RD100`（大寫） | 對話框明寫 **Usernames can only include lower case letters, numbers, hyphens and underscores.**，不能輸入大寫 `RD01` |
| 群組 `RDGroup` | 沒有新增群組、指定主要群組或附加群組的欄位 |
| Login Shell `/bin/bash` | 沒有 shell 選項（只能靠 `useradd -s` 指定） |
| 一次建立 100 個帳號 | 只能一個一個按 Add User |

### 3.2 用終端機建立群組與 100 個帳號

先建立群組 `RDGroup`：

```bash
sudo groupadd RDGroup
```

先單獨驗證一次 sudo 密碼（避免迴圈第一個 sudo 卡在密碼提示把後面內容吃錯，114 年曾實測踩到）：

```bash
sudo -v
```

建立 100 個帳號（迴圈整個是一個指令；`-m` 建家目錄、`-g RDGroup` 設主要群組、`-s /bin/bash` 指定登入 shell，密碼 `RD2026@` 與附表 B 相同）：

```bash
for i in $(seq 1 100); do
  n=$(printf "%02d" $i)
  sudo useradd -m -g RDGroup -s /bin/bash "RD$n"
  echo "RD$n:RD2026@" | sudo chpasswd
done
```

::: warning 迴圈要在 sudo 密碼已輸入後才貼
若 sudo 快取過期或第一次 sudo 在迴圈中才要密碼，第一個 `sudo` 會停下來等密碼，後面行可能被當成密碼或指令輸入而失敗。先 `sudo -v` 再執行迴圈。
:::

### 3.3 驗證

驗證群組存在：

```bash
getent group RDGroup
```

驗證單一帳號欄位（第 4 欄 gid 為 RDGroup、第 6 欄家目錄、第 7 欄 shell）：

```bash
getent passwd RD01
```

```bash
getent passwd RD100
```

以主要群組 gid 計數（`useradd -g` 設的是 primary group；預期輸出 `100`）：

```bash
getent passwd | awk -F: '$4=='"$(getent group RDGroup | cut -d: -f3)"' {print $1}' | wc -l
```

用 `id RD50` 確認主要群組為 `RDGroup`，並以 `su - RD50` 測試密碼登入（輸入 `RD2026@`；成功後提示字元變成 `RD50@Fedora-01`，再輸入 `exit` 返回）：

```bash
id RD50
```

```bash
su - RD50
```

115 重建新 VDI 後實際執行的驗證輸出（Fedora-01 終端機截圖 `linux-20`、`linux-24`）：

```text
RDGroup:x:1001:
RD01:x:1001:1001::/home/RD01:/bin/bash
RD100:x:1100:1001::/home/RD100:/bin/bash
100
uid=1050(RD50) gid=1001(RDGroup) groups=1001(RDGroup)
```

`su - RD50` 實際登入（輸入 `RD2026@`）：

```text
RD50@Fedora-01:~$ whoami
RD50
```

- `getent group RDGroup` → `RDGroup:x:1001:`（GID 1001）。
- `getent passwd RD01` → `RD01:x:1001:1001::/home/RD01:/bin/bash`；`getent passwd RD100` → `RD100:x:1100:1001::/home/RD100:/bin/bash`（GID 1001、家目錄 `/home/RD100`、shell `/bin/bash`）。
- 主要群組 gid 計數 → `100`；`id RD50` → `uid=1050(RD50) gid=1001(RDGroup) groups=1001(RDGroup)`。
- `su - RD50` 成功進入 `RD50@Fedora-01:~$`，`whoami` 回 `RD50`，`exit` 返回 `labadmin`。舊 VDI 的 `su - RD50` 失敗發生在 btrfs I/O error 之後（見離線章 details），新 VDI 重建後沒有再出現，未進一步追查舊 `/etc/passwd`／`/etc/shadow` 損壞原因。
- 115 第一次在舊 VDI 建立第 83–100 個帳號前 Host-01 曾凍結重開，補跑後計數 100；2026-12-24 新 VDI 一次執行指南迴圈即建立 RDGroup 與 RD01–RD100。

![115 Fedora-01 驗證：RDGroup:x:1001:、RD01／RD100 欄位、計數 100、id RD50](/img/linux-20-rd-users.png)

![115 Fedora-01：su - RD50 成功，提示字元 RD50@Fedora-01，whoami 回 RD50](/img/linux-24-rd50-su.png)

## 4. HTTPS 站台 `internal.tyai.com.tw`

> **115 狀態：2026-12-25 完成本節主要設定與驗證。** 已在 Fedora-01 離線安裝 httpd／mod_ssl、用 certsrv 網頁取得 TYAI-Root-CA 簽發的 `internal.tyai.com.tw` 憑證、建立 `/var/www/linux` 站台、Basic Auth 與 `Require ip 172.16.1.220`。Fedora-01 與 Host-01 實測皆回 **HTTP 403**（來源 IP 不是 WK-01 的 172.16.1.220），憑證 Issuer 為 `TYAI-Root-CA`、SAN 為 `DNS:internal.tyai.com.tw`，Firefox 與 Edge 開啟站台都沒有憑證警告。WK-01 已於 115-12-25 建立並實測：WK-01（172.16.1.220）開 `https://internal.tyai.com.tw` 跳出登入提示，`root`／`Skills@2026` 回 **200** 並顯示 `/var/www/linux` 頁面（`internal.tyai.com.tw`／`Fedora · Fedora-01`）、錯密碼與不帶帳密皆回 **401**，無憑證警告（見 [WK 章](/guide/wk)）。

### 4.1 離線安裝套件

考場沒有對外網路時，照 [RPM 套件（二）離線](/guide/linux-rpm-offline) 把 `rpm-repo.iso` 掛到 `/mnt/rpms` 後安裝 `httpd`、`mod_ssl`、`httpd-tools`：

```bash
sudo dnf install -y --disablerepo='*' --repofrompath=offline,/mnt/rpms --setopt=offline.gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-43-x86_64 httpd mod_ssl mod_http2 fedora-logos-httpd apr-util mailcap httpd-tools openssl gnome-remote-desktop policycoreutils-python-utils
```

只設開機啟動，先不要 start（憑證還沒備好）：

```bash
sudo systemctl enable httpd
```

防火牆放行 HTTPS：

```bash
sudo firewall-cmd --permanent --add-service=https
```

```bash
sudo firewall-cmd --reload
```

### 4.2 建立網站內容 `/var/www/linux`

```bash
sudo mkdir -p /var/www/linux
```

```bash
sudo tee /var/www/linux/index.html > /dev/null <<'EOF'
<!DOCTYPE html>
<html lang="zh-Hant">
<head><meta charset="utf-8"><title>internal.tyai.com.tw</title></head>
<body style="font-family:sans-serif;text-align:center;margin-top:12%">
  <h1>internal.tyai.com.tw</h1>
  <p>Fedora · Fedora-01</p>
</body>
</html>
EOF
```

### 4.3 向 Host-01 的 CA 申請憑證（115 實測：certsrv 網頁註冊）

115 改用 Host-01 的 `http://172.16.1.254/certsrv` 網頁註冊，在 Firefox 完成 CA 下載與憑證申請（原本 114 年的 `C:\certs` 共用資料夾＋`certreq` 方式收在下方 details）。私鑰與 CSR 仍在 Fedora-01 用 `openssl` 產生，私鑰不離開 Fedora。

1. 在 Fedora-01 產生私鑰與 CSR（SAN 只要 `internal.tyai.com.tw`）：
```bash
sudo openssl req -new -newkey rsa:2048 -nodes -keyout /etc/pki/tls/private/internal.key -out /tmp/internal.csr -subj "/C=TW/O=TYAI/CN=internal.tyai.com.tw" -addext "subjectAltName=DNS:internal.tyai.com.tw"
```

2. 在 Fedora-01 的 Firefox 開 `http://172.16.1.254/certsrv`。**115 實測 Host-01 的 certsrv 會跳出瀏覽器登入視窗（不是匿名）**：輸入 `Administrator`／`Skills@2026`，Firefox 詢問是否儲存密碼時按 **Not now**。

3. 下載 CA 憑證：首頁點「下載 CA 憑證、憑證鏈結或 CRL」→ CA 憑證選「目前 [TYAI-Root-CA]」→ 編碼方法點 **Base 64** → 點「下載 CA 憑證」→ Firefox 下載 `certnew.cer`（115 在 `~/Downloads/certnew.cer`）。

![115 certsrv 下載 CA 憑證頁：CA 選目前 [TYAI-Root-CA]、編碼選 Base 64](/img/linux-25-certsrv-ca.png)

4. 把 CSR 貼進 certsrv：**115 實測注意檔案開啟方式**。在「檔案」（Files）按 Ctrl+L 輸入 `/tmp/internal.csr` 再按 Enter，只會選取該檔案；再按 Enter 會用預設的憑證要求匯入器開啟（顯示 internal.tyai.com.tw 的 Certificate request 與 Import 視窗，**不是**文字編輯器），按 Close 關閉。要取得 CSR 文字：在「檔案」選取 `internal.csr` → 按右鍵（或 Shift+F10）→「Open With…」→ 選「Text Editor」→「Open」（繁中介面約為「以其他應用程式開啟…」→「文字編輯器」）。在 Text Editor 按 Ctrl+A 全選、Ctrl+C 複製（要含 `-----BEGIN CERTIFICATE REQUEST-----` 與 `-----END CERTIFICATE REQUEST-----` 兩行）；115 實測可成功貼到新文件，剪貼簿內容完整。回 Firefox 的 certsrv 首頁點「要求憑證」→「進階憑證要求」→ 在「Base-64 編碼的憑證要求」欄位按 Ctrl+V 貼上 CSR →「憑證範本」下拉選 **Web 伺服器**（115 預設是「系統管理員」）→ 捲到底按「提交」。

![115 在「檔案」選取 internal.csr 後按 Enter，預設開啟的是憑證要求匯入視窗，不是文字編輯器](/img/linux-39-files-default-open.png)

![115 改用右鍵 Open With… → Text Editor 開啟 /tmp/internal.csr，內容含 BEGIN/END CERTIFICATE REQUEST 兩行](/img/linux-40-text-editor-csr.png)

![115 在 Text Editor 按 Ctrl+A、Ctrl+C 後貼到新文件，CSR 文字完整（確認剪貼簿可用）](/img/linux-41-csr-copy-paste.png)

![115 進階憑證要求：貼上 CSR、憑證範本選 Web 伺服器](/img/linux-27-certsrv-request.png)

5. **115 實測的坑**：第一次送出後 Firefox 顯示 `http://172.16.1.254/certsrv/certfnsh.asp` 連線逾時；按 Try Again 後 Firefox 跳出「Resend」確認，按 **Resend** 重送才出現「憑證已發出」。若第一次其實已簽發，可能產生重複要求，之後可按首頁「檢視擱置的憑證要求狀態」確認。

6. 發證頁「憑證已發出」選 **Base 64 編碼** → 點「下載憑證」→ Firefox 下載 `certnew(1).cer`（因先前的 CA 下載檔已叫 `certnew.cer`）。

![115 certsrv 憑證已發出頁（Base 64 編碼）](/img/linux-26-certsrv-issued.png)

7. 回 Fedora-01 放入正式路徑並信任系統 CA（115 下載的兩個 `.cer` 都是 Base 64/PEM 文字）：

```bash
sudo cp /home/labadmin/Downloads/certnew.cer /etc/pki/tls/certs/ca.crt
```

```bash
sudo cp /home/labadmin/Downloads/certnew.cer /etc/pki/ca-trust/source/anchors/tyai-root-ca.crt
```

```bash
sudo update-ca-trust
```

```bash
sudo cp '/home/labadmin/Downloads/certnew(1).cer' /etc/pki/tls/certs/internal.crt
```

```bash
sudo chmod 600 /etc/pki/tls/private/internal.key
```

```bash
sudo restorecon -Rv /etc/pki/tls
```

確認是 PEM 與憑證資訊（主體、簽發者、SAN）：

```bash
sudo file /etc/pki/tls/certs/internal.crt /etc/pki/tls/certs/ca.crt
```

```bash
sudo openssl x509 -in /etc/pki/tls/certs/internal.crt -noout -subject -issuer -ext subjectAltName
```

預期：Issuer 含 `TYAI-Root-CA`、Subject 含 `CN=internal.tyai.com.tw`、SAN 只有 `DNS:internal.tyai.com.tw`（115 實際產生的 CSR 只放這個名稱）。`SSLCertificateFile: file '/etc/pki/tls/certs/internal.crt' does not exist or is empty` 表示這一步的 `cp` 沒成功或檔名錯（115 第一次執行時踩過）。

::: details 114 方式：Host-01 共用資料夾 `C:\certs` ＋ certreq
先把 Fedora-01 關機，在 Host-01 PowerShell 建立共用資料夾：

```powershell
New-Item -ItemType Directory -Path C:\certs -Force
```

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" sharedfolder add "Fedora-01" --name certs --hostpath "C:\certs"
```

開機後在 Fedora 掛載並把 CSR 複製進去：

```bash
sudo mkdir -p /mnt/certs
```

```bash
sudo mount -t vboxsf certs /mnt/certs
```

```bash
sudo cp /tmp/internal.csr /mnt/certs/internal.csr
```

在 Host-01 用 CA 簽發並匯出：

```powershell
certreq -submit -config "Host-01\TYAI-Root-CA" -attrib "CertificateTemplate:WebServer" C:\certs\internal.csr C:\certs\internal.cer
```

```powershell
$ca = Get-ChildItem Cert:\LocalMachine\Root | Where-Object { $_.Subject -like "*TYAI-Root-CA*" } | Select-Object -First 1
```

```powershell
Export-Certificate -Cert $ca -FilePath C:\certs\ca.cer -Force
```

再把 `/mnt/certs/internal.cer`、`/mnt/certs/ca.cer` 複製到正式路徑即可；115 選用上面的 certsrv 網頁方式，這個方式未在 115 重測。
:::

::: warning 方式二：自簽憑證僅供除錯
正式評分要用 Host CA 簽發的憑證（第 6 項要求「檢查網頁憑證資訊正確」）。下列自簽指令只在你還沒有 CA 時暫時除錯用：

```bash
sudo openssl req -x509 -nodes -days 825 -newkey rsa:2048 -keyout /etc/pki/tls/private/internal.key -out /etc/pki/tls/certs/internal.crt -subj "/C=TW/O=TYAI/CN=internal.tyai.com.tw" -addext "subjectAltName=DNS:internal.tyai.com.tw"
```

自簽時虛擬主機裡的 `SSLCertificateChainFile` 要註解掉。
:::

### 4.4 建立基本驗證帳號 `root`

題目：僅能由 WK-xx 使用 **root 帳戶**登入瀏覽。用 Apache Basic Auth，帳號 `root`、密碼用題目預設 `Skills@2026`：

```bash
sudo htpasswd -b -c /etc/httpd/.htpasswd root 'Skills@2026'
```

確認檔案存在（會看到 `root:$apr1$...` 的雜湊，不是明文）：

```bash
sudo cat /etc/httpd/.htpasswd
```

::: tip 為什麼用 `-b`
`htpasswd -c ... root` 不加 `-b` 會停下來問兩次密碼，照提示輸入 `Skills@2026` 兩次也可以；`-b` 只是把密碼寫在同一行。兩種寫法產生的 `.htpasswd` 效果一樣（115 實測輸出 `Adding password for user root`）。
:::

### 4.5 虛擬主機設定（驗證＋來源 IP 限制）

建立 `/etc/httpd/conf.d/internal.conf`：使用整份檔案 here-doc：

```bash
sudo tee /etc/httpd/conf.d/internal.conf > /dev/null <<'EOF'
<VirtualHost *:443>
    ServerName internal.tyai.com.tw
    DocumentRoot /var/www/linux

    SSLEngine on
    SSLCertificateFile      /etc/pki/tls/certs/internal.crt
    SSLCertificateKeyFile   /etc/pki/tls/private/internal.key
    SSLCertificateChainFile /etc/pki/tls/certs/ca.crt

    <Directory /var/www/linux>
        AuthType Basic
        AuthName "Restricted"
        AuthUserFile /etc/httpd/.htpasswd
        <RequireAll>
            Require user root
            Require ip 172.16.1.220
        </RequireAll>
    </Directory>
</VirtualHost>
EOF
```

兩個授權條件務必寫在同一個 `RequireAll` 區塊內；拆成兩個 `<Directory /var/www/linux>` 區塊時，Apache 預設 `AuthMerging` 為 `Off`，後者會覆蓋前者而讓帳密驗證失效（114 年實測）。115 另外實際執行 `/var/www/linux` 的 SELinux 標籤設定（預設規則已涵蓋，但寫出來較穩）：

```bash
sudo semanage fcontext -a -t httpd_sys_content_t '/var/www/linux(/.*)?'
```

```bash
sudo restorecon -Rv /var/www/linux
```

`Require ip 172.16.1.220` 是 WK-01 的 DHCP 保留位址；其他電腦（含 Fedora-01 自己、Host-01、NB-01）連線會被擋成 403。`SSLCertificateChainFile` 在 Apache 2.4.8 後標為過時，但 114 年實測這樣可正常連線；用戶端信任的是根 CA，這個檔實際是否被套用未另外確認。

### 4.6 檢查設定、啟動、驗證

::: warning 實測：第一次 `httpd -t` 會失敗，先啟動一次才是 Syntax OK
`mod_ssl` 預設 `/etc/httpd/conf.d/ssl.conf` 會讀 `/etc/pki/tls/certs/localhost.crt`，該檔是 `httpd-init.service` 在 **httpd 第一次啟動**時才產生。所以還沒啟動過 `httpd -t` 會輸出：

```text
AH00526: Syntax error on line 101 of /etc/httpd/conf.d/ssl.conf:
SSLCertificateFile: file '/etc/pki/tls/certs/localhost.crt' does not exist or is empty
```

直接執行 `sudo systemctl enable --now httpd`，服務會變 active、`localhost.crt` 隨之產生；之後 `sudo httpd -t` 印 `Syntax OK`（前面可能多一行 `AH00558: Could not reliably determine the server's fully qualified domain name`，可忽略）。

**115 實測另一個 `httpd -t`／`systemctl restart httpd` 失敗訊息**：

```text
AH00526: Syntax error on line 6 of /etc/httpd/conf.d/internal.conf:
SSLCertificateFile: file '/etc/pki/tls/certs/internal.crt' does not exist or is empty
```

表示前面 `sudo cp .../certnew(1).cer /etc/pki/tls/certs/internal.crt` 尚未成功（或檔名沒對到）；先 `ls -l /etc/pki/tls/certs/internal.crt /etc/pki/tls/private/internal.key` 確認檔案存在再 restart。115 實驗室 Host-01 的 NAS 儲存延遲曾在 `systemctl restart httpd` 時造成整台 Fedora 凍結（kernel `soft lockup ... swapper`），屬實驗室搬運環境問題，考場實體機不會有；遇到時等主機恢復後先跑 `sudo httpd -t`，通常服務已啟動。
:::

```bash
sudo systemctl enable --now httpd
```

```bash
sudo httpd -t
```

之後每次改設定都要 restart：

```bash
sudo systemctl restart httpd
```

確認監聽 80 與 443：

```bash
sudo ss -lntp | grep -E ':80|:443'
```

115 實測（2026-12-24）：`sudo httpd -t` 輸出 `Syntax OK`（上方出現的 `kernel:watchdog: BUG: soft lockup ... swapper` 是實驗室巢狀 VM 的儲存延遲，考場實體機不會有；截圖 `linux-28`）。`systemctl status httpd` 顯示 `Active: active (running)`（115 為 `since Thu 2026-12-24 13:42:21 CST`；截圖 `linux-29`）。

![115 sudo httpd -t 顯示 Syntax OK（上方 watchdog 訊息為實驗室巢狀 VM 儲存延遲）](/img/linux-28-httpd-syntax-ok.png)

![115 systemctl status httpd 為 active (running)，curl -vk https://internal.tyai.com.tw/ 回 HTTP/1.1 403 Forbidden](/img/linux-29-httpd-active-curl.png)

### 4.7 驗證（依來源 IP 結果不同）

| 從哪裡連 | 來源 IP | 預期結果 |
| --- | --- | --- |
| WK-01 `curl.exe -u root:Skills@2026 https://internal.tyai.com.tw/` | 172.16.1.220 | `200`（顯示網頁） |
| WK-01 不帶帳密 | 172.16.1.220 | `401` |
| WK-01 帶錯密碼 | 172.16.1.220 | `401` |
| Host-01（`139.223.1.1` 或 `172.16.1.254`） | 非 .220 | `403`（設計如此，TLS 驗證仍通過） |
| Fedora-01 本機（`139.223.1.100`） | 139.223.1.100 | `403` |
| NB-01（`139.223.1.200`） | 139.223.1.200 | `403`（「其他電腦無法瀏覽」） |

在 WK-01 上（Windows PowerShell 5.1 的 `curl` 是 `Invoke-WebRequest` 別名，要用 `curl.exe`；**不要加 `-k`**）：

```powershell
curl.exe -u root:Skills@2026 https://internal.tyai.com.tw/ -o NUL -w "%{http_code}\n"
```

```powershell
curl.exe https://internal.tyai.com.tw/ -o NUL -w "%{http_code}\n"
```

在 Host-01 上測（應為 403，且憑證驗證通過）：

```powershell
curl.exe https://internal.tyai.com.tw/ -o NUL -w "%{http_code}\n"
```

::: warning 115 實測結果（2026-12-24）
- **Fedora-01 本機 403**：`curl -vk https://internal.tyai.com.tw/` 顯示 `issuer=DC=tw, DC=com, DC=tyai, CN=TYAI-Root-CA`、`subject=C=TW, O=TYAI, CN=internal.tyai.com.tw`、`X509v3 Subject Alternative Name: DNS:internal.tyai.com.tw`，HTTP 回應 `< HTTP/1.1 403 Forbidden`。也可用 `openssl s_client -connect internal.tyai.com.tw:443 -servername internal.tyai.com.tw </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -ext subjectAltName` 一次印出（截圖 `linux-30`）。
- **憑證信任修正**：Fedora-01 第一次不加 `-k` 的 curl 出現 `SSL certificate problem: self-signed certificate in certificate chain`，檢查發現 `/etc/pki/ca-trust/source/anchors/` 是空的；補做 4.8 的 `sudo cp ... anchors/tyai-root-ca.crt`＋`sudo update-ca-trust` 後，`curl` 內網站台回 `http=403`、`www` 回 `www=200`（截圖 `linux-31`）。
- **403 頁面內容**：Fedora 43 內建 `/etc/httpd/conf.d/welcome.conf` 會把 403 錯誤文件換成藍底「Fedora Webserver Test Page」，所以 Firefox／Edge 畫面看到的是該測試頁；HTTP 狀態仍是 403（可由 curl 或 Page Info 確認），不是站台沒設好。
- **Host-01 403**：Edge 開 `https://internal.tyai.com.tw/` 無憑證警告、顯示 Fedora Webserver Test Page（截圖 `linux-37`）；命令提示字元 `curl.exe -k -I https://internal.tyai.com.tw/` 回 `HTTP/1.1 403 Forbidden`（`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`、`Content-Length: 8484`；截圖 `linux-38`）。
- **WK-01（115 實測）**：WK-01 與 Fedora-01 同時開機下，WK-01 Edge 開 `https://internal.tyai.com.tw` 無憑證警告、跳出 `Sign in to access this site`；`root`／`Skills@2026` 顯示 `/var/www/linux` 頁面（`internal.tyai.com.tw`／`Fedora · Fedora-01`），Edge 自動首頁 `https://www.tyai.com.tw` 顯示藍色 H3 頁面。WK-01 命令提示字元 `curl.exe -s -I`：錯密碼 `root:WrongPass` 回 `HTTP/1.1 401 Unauthorized`、`root:Skills@2026` 回 `HTTP/1.1 200 OK`、無帳密回 `HTTP/1.1 401 Unauthorized`、`https://www.tyai.com.tw/` 回 `HTTP/1.1 200 OK`（截圖見 [WK 章](/guide/wk) `wk-23`～`wk-26`）。**NB-01 的 403 仍為未實測**。
- **115 補充**：`require ip 172.16.1.220` 會讓 Fedora-01 自己與 Host-01 都在授權檢查就被擋成 403；這是預期結果，不可為了讓本機看到網頁而放寬來源限制。
:::

![115 Fedora-01：openssl s_client 顯示 Issuer TYAI-Root-CA、SAN DNS:internal.tyai.com.tw，curl 回 403](/img/linux-30-cert-403.png)

![115 修正系統 CA 後：anchors 有 tyai-root-ca.crt，curl 內網回 http=403、www 回 www=200](/img/linux-31-system-trust.png)

### 4.8 讓 Fedora-01 與 Firefox 信任根 CA（瀏覽 www 與 internal 站台用）

系統信任（curl 用；4.3 已把 certsrv 下載的 `certnew.cer` 放入 anchors）。115 實測必須確認 anchors 目錄真的有一個檔案，否則是空的（第一次複製未成功）：

```bash
sudo cp /etc/pki/tls/certs/ca.crt /etc/pki/ca-trust/source/anchors/tyai-root-ca.crt
```

```bash
sudo update-ca-trust
```

驗證系統信任（不加 `-k`；115 實測）：`curl -s -o /dev/null -w "http=%{http_code}\n" https://internal.tyai.com.tw/` 回 `http=403`、`curl -s -o /dev/null -w "www=%{http_code}\n" https://www.tyai.com.tw/` 回 `www=200`（截圖 `linux-31`）。`update-ca-trust` 沒有輸出、結束碼 0；若印 `Permission denied` 是忘記 `sudo`。

**Firefox 的憑證信任（115 實測）**：Fedora 43 的 Firefox 會讀取系統信任儲存庫，所以完成上面 `update-ca-trust` 後，開始功能表開 Firefox → 合併選單 → Settings → Privacy & Security → 搜尋 `certificates` → **View Certificates…** → **Authorities** 分頁，清單中就找得到 `TYAI-Root-CA`，Security Device 欄顯示 **System Trust**（截圖 `linux-32`）。此時再按 **Import…** 選 `certnew.cer` 會跳出「This certificate is already installed as a certificate authority.」。若是在沒有系統信任的環境，照以下步驟匯入並勾選信任：

1. Firefox 右上角選單 → **Settings** → 左側 **Privacy & Security**。
2. 在 Find in Settings 搜尋 `certificates` → 點 **View Certificates…** → 切到 **Authorities** 分頁 → 點 **Import…**。
3. 選 `~/Downloads/certnew.cer`（或 `/etc/pki/tls/certs/ca.crt`）→ 勾選 **Trust this CA to identify websites** → OK。

115 實測開 `https://internal.tyai.com.tw/`：網址列有鎖頭、沒有憑證警告；畫面是藍底 **Fedora Webserver Test Page**，不是舊稿寫的「403 Forbidden」字樣，因為 Fedora 的 `welcome.conf` 把 403 錯誤文件換成該測試頁（HTTP 狀態仍為 403）。按 **Ctrl+I** 開 Page Info → **Security** 分頁顯示 `Verified by: CN=TYAI-Root-CA,DC=tyai,DC=com,DC=tw`；按 **View Certificate** 會開新分頁 `about:certificate`，顯示 Subject（`C=TW, O=TYAI, CN=internal.tyai.com.tw`）、Issuer（`DC=tw, DC=com, DC=tyai, CN=TYAI-Root-CA`）與 Subject Alt Names 的 `DNS Name: internal.tyai.com.tw`。註：115 版 Firefox 點網址列鎖頭先開的是 Protections 面板，不是舊版「連線安全 → 更多資訊」，所以實際改用 Ctrl+I 的 Page Info 路徑。

![115 Firefox Authorities 分頁：TYAI-Root-CA 的 Security Device 為 System Trust](/img/linux-32-firefox-ca-trust.png)

![115 Firefox 開 https://internal.tyai.com.tw/：有鎖頭、無憑證警告，顯示 Fedora Webserver Test Page（HTTP 403 的錯誤文件）](/img/linux-33-firefox-internal.png)

![115 Firefox Page Info → Security：Verified by CN=TYAI-Root-CA,DC=tyai,DC=com,DC=tw](/img/linux-34-firefox-cert-issuer.png)

![115 Firefox View Certificate（about:certificate）：Subject 與 Issuer 為 internal.tyai.com.tw／TYAI-Root-CA](/img/linux-35-firefox-cert-subject.png)

![115 Firefox 憑證詳細資料：Subject Alt Names 為 DNS Name internal.tyai.com.tw（有效期限 2026-12-24 至 2028-12-23）](/img/linux-36-firefox-cert-san.png)

![115 Host-01 Edge 開 https://internal.tyai.com.tw/：無憑證警告但顯示 Fedora Webserver Test Page（來源非 WK-01，HTTP 403）](/img/linux-37-host-edge.png)

![115 Host-01 命令提示字元 curl.exe -k -I https://internal.tyai.com.tw/ 回 HTTP/1.1 403 Forbidden](/img/linux-38-host-curl.png)

## 5. 遠端桌面（GNOME 內建 RDP，預設 3389 埠）

> **115 狀態：已完成（2026-12-25）。** 本節以 GNOME Settings → System → Remote Desktop → Remote Login 啟用系統 RDP（Hostname `Fedora-01`、Port `3389`），Login Details 設 `labadmin`／`Skills@2026`；在 Fedora-01 終端機執行 `sudo systemctl restart gnome-remote-desktop` 讓服務載入新帳密後，Host-01 的「遠端桌面連線」（mstsc）連 `139.223.1.100` 成功，進入 GNOME 登入畫面，分別以 `labadmin`／`Skills@2026` 與 `RD01`／`RD2026@` 登入桌面並以 `whoami` 驗證（截圖 `linux-45`–`linux-50`）。**NB-01 本身未實測**：沒有實體 NB，本節以同屬 WAN 網段的 **Host-01 代替 NB-01** 進行跨機實測。
>
> **115 先前 0x4 的真正原因**：在 GUI 改完 Remote Login 的 Login Details 後，`gnome-remote-desktop` 服務還在使用舊設定（沒有重新載入 `credentials.ini`），`journalctl -u gnome-remote-desktop` 顯示 `[RDP] Credentials are not set, denying client`，Windows 端就立刻出現「發生內部錯誤 0x4」。重啟 `gnome-remote-desktop`（或重開機）讓服務載入帳密後就能連上；後續另有自簽憑證警告與 Continue With Insecure Connection? 提示，見 5.2。舊的 0x4 待測筆記已移除。

題目：能提供 NB-xx 以遠端桌面連線操控 Fedora-xx，加密方式與連接埠不拘。本指南用 Fedora 43 Workstation 內建的 GNOME Remote Desktop，使用預設 3389 埠（最省事，不用改防火牆埠）；114 年實測用 5555 埠也可，改 `set-port` 即可。

### 5.1 用 GNOME Settings → System → Remote Desktop 啟用（115 GUI 實測）

1. 開啟 **Settings** → 左側 **System** → 點 **Remote Desktop**（也可在 Settings 搜尋 `remote` 後選 System 分類）。
2. 上方有 **Desktop Sharing** 與 **Remote Login** 兩個分頁：`Desktop Sharing` 分享目前登入的使用者桌面；`Remote Login` 是系統服務，可在登入畫面接受 RDP 連線。115 以 **Remote Login** 分頁進行。
3. 畫面顯示 **Some settings are locked** 列 → 按 **Unlock…** → 在 GNOME「Authentication Required」對話框輸入 `labadmin` 的密碼 `Skills@2026` → 按 **Authenticate**（或按 Enter 送出）。
4. 打開 **Remote Login** 開關，How to Connect 會顯示 Hostname `Fedora-01`、Port `3389`（截圖 `linux-42`）。
5. 在 **Login Details** 按 Username 右側鉛筆 → 輸入 `labadmin` → Enter；再按 Password 右側鉛筆 → 輸入 `Skills@2026` → Enter，Password 欄會變成圓點（截圖 `linux-43`）。設定途中若又出現 **Some settings are locked**，要先再按 Unlock… 解鎖並重新編輯。
6. **重啟 `gnome-remote-desktop` 服務讓新帳密生效（關鍵步驟）**：在 Fedora-01 開終端機執行 `sudo systemctl restart gnome-remote-desktop`（輸入 `labadmin` 密碼 `Skills@2026`），或直接重開機。查 `systemctl status gnome-remote-desktop --no-pager | head -5` 應為 `active (running)`；查 `sudo grdctl --system status` 應看到 `Status: enabled`、`Port: 3389`、`TLS certificate/key` 指向 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/certificates/rdp-tls.*`、`Username: (hidden)`、`Password: (hidden)`。115 實測：GUI 設定完若沒有重啟服務，服務日誌會寫 `[RDP] Credentials are not set, denying client`，mstsc 立即 0x4；重啟後才正常。

![115 GNOME Settings → System → Remote Desktop → Remote Login 開啟後顯示 Hostname Fedora-01、Port 3389](/img/linux-42-rdp-remote-login.png)

![115 Remote Login 的 Login Details 設定 Username labadmin、Password 已輸入（圓點）](/img/linux-43-rdp-login-details.png)

### 5.2 從 Windows（Host-01 代替 NB-01）以 mstsc 連線（115 實測）

1. Host-01 按 Start 搜尋 `mstsc` 開「遠端桌面連線」，電腦(C)填 `139.223.1.100` → 連線(N)。
2. Windows 安全性「輸入您的認證」：若預設顯示網域帳號 `TYAI\Administrator`，按 **其他選擇** → **使用其他帳戶** → 使用者名稱 `labadmin`、密碼 `Skills@2026`（視窗下方顯示網域 `TYAI`，115 實測可正常連入）→ 確定。
3. 跳出「**無法辨識遠端電腦的身分，您還要連線嗎？**」：來自遠端電腦憑證的名稱是 `GNOME`，是 GNOME Remote Desktop 自動產生的自簽憑證（不受信任），不是考場要求的問題。按 **是(Y)** 繼續（可先勾「不要再問我是否要連線到這部電腦(D)」，之後不再重複詢問）。
4. GNOME 端跳出「**Continue With Insecure Connection?**」提示（RDSTLS 提示），按 **Continue**。
5. 出現 Fedora 的 GNOME 登入畫面（GDM），上方連線列顯示 `139.223.1.100`；使用者清單可看到 `labadmin` 與 `RD01`–`RD100`（清單可滾輪捲動）。
6. 點 `labadmin` → 輸入密碼 `Skills@2026` → Enter（截圖 `linux-47`）。
   - 若出現「**Session Already Running**」：表示 `labadmin` 已有本機圖形工作階段（有人在 Fedora 主機前登入桌面）。按 **Cancel** 回去先在本機登出，或按 **Force Stop** 強制結束本機工作階段（未存的程式與資料會遺失）。115 實測遇到此提示，按 Force Stop 後才能以同一個 `labadmin` 遠端登入；若停在 GDM 登入畫面或以 `RD01` 等帳號登入，則不會遇到。
   - 首次以某帳號遠端登入時，桌面出現前可能跳 1–2 個 polkit「**Authentication Required**」（update metadata／update information about software）對話框，按 **Cancel**；若出現「Welcome to Fedora Linux 43 (Workstation Edition)」按 **Skip**。115 的 RD01 與 labadmin 首次遠端登入都出現過。
7. 登入後進入 GNOME 桌面；開終端機可見提示字元 `labadmin@Fedora-01:~$`，`whoami` 回 `labadmin`（截圖 `linux-50`）。

![115 Host-01 mstsc 連 139.223.1.100 跳出的自簽憑證警告（憑證名稱 GNOME），按 是(Y) 繼續](/img/linux-45-mstsc-cert-warning.png)

![115 mstsc 連入後顯示 Fedora GNOME 登入畫面（GDM），清單有 labadmin 與 RD01–RD100](/img/linux-46-rdp-gdm-login.png)

![115 mstsc 選 labadmin 後的密碼輸入畫面](/img/linux-47-rdp-labadmin-prompt.png)

![115 從 mstsc 以 labadmin 登入桌面，終端機 whoami 回 labadmin](/img/linux-50-rdp-labadmin-desktop.png)

### 5.3 遠端登入 RD 帳號（RD01／RD2026@）

1. 在 GDM 使用者清單點 `RD01`（清單很長，可用滑鼠滾輪上下捲動）。
2. 輸入密碼 `RD2026@` → Enter（截圖 `linux-48`）。
3. 首次登入依 5.2 第 6 點按掉 polkit Cancel 與 Welcome 的 Skip；進入桌面後終端機提示字元為 `RD01@Fedora-01:~$`，`whoami` 回 `RD01`（截圖 `linux-49`）。
4. 實測 `RD01` 可正常透過 RDP 登入並操作桌面；其餘 RD02–RD100 未逐一登入（帳號建立已於第 3 節驗證）。

![115 mstsc 選 RD01 後的密碼輸入畫面](/img/linux-48-rdp-rd01-prompt.png)

![115 以 RD01／RD2026@ 透過 RDP 登入桌面，whoami 回 RD01](/img/linux-49-rdp-rd01-desktop.png)

### 5.4 指令做法（選用）：grdctl 與檢查指令（115 實測）

::: details 指令做法：開啟系統 RDP、設定帳密與檢查
在 Fedora-01 終端機執行（每行一個指令）：

```bash
sudo grdctl --system rdp enable
```

```bash
sudo grdctl --system rdp set-credentials labadmin 'Skills@2026'
```

```bash
sudo systemctl restart gnome-remote-desktop
```

```bash
systemctl status gnome-remote-desktop --no-pager | head -5
```

```bash
sudo grdctl --system status
```

```bash
sudo ss -lntp | grep 3389
```

```bash
sudo firewall-cmd --list-all
```

115 實測：`sudo ss -lntp | grep 3389` 顯示 `gnome-remote-daemon` 聽 `*:3389`；`sudo firewall-cmd --list-all` 的 FedoraWorkstation 區域已列出 `ports: 1025-65535/udp 1025-65535/tcp`（含 3389，因此不用加防火牆規則）；`sudo grdctl --system status` 顯示 `Status: enabled`、`Port: 3389`、TLS 憑證 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/certificates/rdp-tls.crt`（`subject=CN=GNOME`、自簽、效期至 2028-12-23）與 `Username: (hidden)`、`Password: (hidden)`。`grdctl` 會印 `Init TPM credentials failed because No TPM device found, using GKeyFile as fallback.`，是虛擬機沒有 TPM 的正常訊息。**改完 GUI 或 `grdctl` 的帳密後一定要重啟 `gnome-remote-desktop`，否則舊服務仍回 `Credentials are not set`。**
:::

::: details 方式 B：xrdp（選配，未實測 115）
若要改用 xrdp，需離線安裝 `xrdp xorgxrdp xrdp-selinux` 與 X11 桌面（以套件名稱安裝 `xfce4-session xfwm4 xfdesktop Thunar xfce4-panel xfce4-settings xfce4-terminal`，離線 repo 沒有 comps 群組不能用 `@xfce-desktop`），再 `systemctl enable --now xrdp`。預設聽 3389，不用改埠。Fedora 43 Workstation 只有 Wayland，xrdp 需要另外裝 X11 桌面；114 年只測過套件下載與安裝，未完整登入驗證。
:::

## 6. 重開機後檢查（評分會重開機）

> **115 狀態：已完成（2026-12-25）。** 115 以 `sudo reboot` 重開 Fedora-01 後，在 Host-01 與重新登入的 Fedora 桌面完成下列檢查：`hostname` 為 `Fedora-01`、`ip -br addr show Eth0` 為 `Eth0 UP 139.223.1.100/24`（另有 link-local IPv6）、`systemctl is-active httpd gnome-remote-desktop` 兩者皆 `active`、`systemctl is-enabled` 兩者皆 `enabled`、`ss -lnt` 顯示 `*:443` 與 `*:3389` 都在 LISTEN（截圖 `linux-53`）。Host-01 以 `curl.exe -k -I https://internal.tyai.com.tw/` 取得 `HTTP/1.1 403 Forbidden`、`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`（截圖 `linux-51`）；Host-01「遠端桌面連線」重新連 `139.223.1.100` 仍可進入 GNOME 登入畫面，並以 `RD01`／`RD2026@` 登入桌面（截圖 `linux-52`）。第 1–4 節與離線 RPM 亦已在 115 重建後驗證（見 2.2、第 3、4 節與離線章）；WK-01 的 200／401／錯密碼 401 已於 2026-12-25 與 Fedora-01 同時開機時實測完成（見第 4 節上段與 [WK 章](/guide/wk)）；NB-01 仍為未實測。

```bash
hostname
```

```bash
ip -br link
```

```bash
ip -br addr show Eth0
```

```bash
systemctl is-active httpd gnome-remote-desktop
```

```bash
systemctl is-enabled httpd gnome-remote-desktop
```

```bash
sudo ss -lntp | grep -E ':443|:3389'
```

```bash
getent passwd | awk -F: '$4=='"$(getent group RDGroup | cut -d: -f3)"' {print $1}' | wc -l
```

預期：主機名 `Fedora-01`、介面 `Eth0` 有 `139.223.1.100/24`、httpd 與 gnome-remote-desktop 都是 active 且 enabled、443 與 3389 在 LISTEN、RD 帳號 100 個。

![115 重開機後 Host-01 curl.exe -k -I https://internal.tyai.com.tw/ 回 HTTP/1.1 403 Forbidden（Fedora Apache 2.4.69）](/img/linux-51-reboot-host-curl-403.png)

![115 重開機後 Host-01 mstsc 重新連 139.223.1.100 仍可到達 Fedora GNOME 登入畫面](/img/linux-52-reboot-mstsc-login.png)

![115 重開機後 Fedora 終端機實測：Fedora-01、Eth0 139.223.1.100/24、httpd 與 gnome-remote-desktop active/enabled、443 與 3389 LISTEN](/img/linux-53-reboot-services.png)

## 7. 實測範圍摘要

**115 年本輪（2026-12-23 初次 GUI 實測；2026-12-24 重建 Fedora-01 後 GUI 實測；2026-12-25 遠端桌面與重開機後驗證）已完成**

- Fedora 43 Workstation Live 安裝：RAM 2048 MB 卡在 Storage configuration，改 4096 MB 仍卡在 Creating btrfs，改 5120 MB 後正常安裝完成（lab-only 巢狀慢碟現象）。
- 2026-12-24 RAM 續測：Proxmox VM 125 記憶體由 8 GB 調高到 12 GB（Host-01 先由 Windows 內乾淨關機才調整），Fedora-01 正常使用改 3072 MB；第一次嘗試在 8 GB 宿主機中給 Fedora 5120 MB 造成 Host-01 swap 到 NAS 凍結與 btrfs I/O error，是 lab RAM 不足（考場不受此限）。
- 2026-12-24 Fedora-01 檔案系統：開機後 `dmesg` 無新 I/O error（有 `bdev errs: wr 9, rd 0, flush 0`）、`findmnt /` 為 `rw`、`btrfs device stats /` 全 0、`btrfs scrub start -B /` 3.61 GiB 完成 `no errors found`（截圖 `linux-rpm-offline-09-scrub-clean.png`）。但嘗試修復 RPM 狀態時 `/dev/sda3` 發生 `write_all_supers:4034 errno=-5 IO failure (errors while submitting device barriers.)` 並 `forced readonly`（截圖 `linux-rpm-offline-11-btrfs-ro-again.png`），依流程停止、未重裝。
- **2026-12-24 Fedora-01 重建（使用主機 I/O 快取修正）**：VirtualBox 設定 → 儲存器 → 控制器 SATA 勾 **使用主機 I/O 快取**；右鍵移除舊 VDI，經媒體管理員（檔案 → 工具 → 媒體）對舊 `Fedora-01.vdi` 按移除 → 刪除，再建立新 60 GB 動態 VDI `D:\VMachine\Fedora-01\Fedora-01.vdi` 並附回 SATA 埠 0；共用資料夾 `rpms`（唯讀 `D:\rpm-repo`）保留；記憶體設 4096 MB 安裝，完成後改 3072 MB。重新安裝 Fedora 43（Use entire disk、不加密、Erase data and install）約 34 分鐘完成；卸除 IDE 的 Live ISO 光碟機後由硬碟開機，GNOME Initial Setup 完成（labadmin/Skills@2026 因實驗室自動輸出入異常未能登入，以 GRUB `init=/bin/bash` 重設 labadmin 與 root 並 `touch /.autorelabel` 後成功；見第 1 節提示），GNOME Settings → System → About → Device Name 設 `Fedora-01`，`hostname` 為 `Fedora-01`、`sudo passwd -S root` 顯示 `root P ...`。
- **2026-12-24 重建後基礎設定（依第 2 節順序）**：先建立 `/etc/systemd/network/10-eth0.link`（`OriginalName=eth0`、`Name=Eth0`）→ `sudo dracut -f` → `sudo reboot` → `ip -br link` 顯示 `Eth0 UP 00:00:27:25:8a:75`；GNOME Settings → Network → Wired 齒輪 → IPv4 Manual 填 `139.223.1.100`／`255.255.255.0`／`139.223.1.1` 按 Apply 顯示 `Connected - 1,000 Mb/s`（DNS Automatic 開關再次實測按了沒反應）；以 `nmcli connection modify 4f971788-aef7-3bb8-93c0-32bb066e8398 ipv4.dns 139.223.1.1 ipv4.ignore-auto-dns yes`、`nmcli connection up` 設定 DNS；再重開機驗證：`hostname` 為 `Fedora-01`、`ip -br addr` 為 `Eth0 UP 139.223.1.100/24`、`ip route` 有 `default via 139.223.1.1 dev Eth0`、`resolvectl dns` 顯示 `Link 2 (Eth0): 139.223.1.1`、ping `139.223.1.1` 與 `172.16.1.254` 皆 0% loss、`getent hosts www.tyai.com.tw` 回 `172.16.1.254 www.tyai.com.tw`；健康檢查 `findmnt /` 為 `btrfs rw,...`、`sudo dmesg | grep -ci 'I/O error'` 為 `0`（截圖 `linux-21-rebuild-network.png`、`linux-22-rebuild-ping.png`、`linux-23-health.png`）。
- GNOME Initial Setup：Typing English (US)、Privacy 兩開關關閉、Time Zone Taipei, Taiwan、Third-Party 不啟用、建立一般使用者 `labadmin`/`Skills@2026`、Setup Complete 進入桌面。
- 主機名稱：GNOME Settings → System → About → Device Name 改 `Fedora-01`，終端機 `hostname` 與重開機後仍為 `Fedora-01`。
- `root` 與 `labadmin` 密碼確認為 `Skills@2026`（`passwd -S` 皆 `P`；登入實測成功）。實驗室自動輸入 `@` 曾打成 `2`，已修正並註明於第 1 節提示。
- 網路：systemd `.link`（`OriginalName=eth0`、`Name=Eth0`）＋ `dracut -f` ＋重開機後 `ip -br link` 顯示 `Eth0 UP`；GNOME Settings → Network → IPv4 → Manual 設 `139.223.1.100/24`、Gateway `139.223.1.1`（115 因先建設定再改名導致舊設定綁 `enp0s3`，重建連線後正常）；DNS 以 `nmcli` 設 `139.223.1.1`。
- 重開機後文字驗證：`ip -br addr` 有 `139.223.1.100/24`、`ip route` default via `139.223.1.1`、`resolvectl dns` 為 `139.223.1.1`、`ping 139.223.1.1` 與 `ping 172.16.1.254` 皆 0% loss、`getent hosts www.tyai.com.tw` 回 `172.16.1.254 www.tyai.com.tw`。
- Firefox：`https://www.tyai.com.tw/` 先跳 `SEC_ERROR_UNKNOWN_ISSUER`（CA 尚未信任，正常），按 Accept the Risk and Continue 後顯示 `崗位號碼：01`、`選手姓名：王小明`；`curl -k -I` 亦取得 `HTTP/2 200`。
- VirtualBox 儲存檢查：Fedora-01 設定 → 儲存媒體，控制器 IDE 空、SATA 只有 `Fedora-01.vdi`，Live ISO 已未附掛。
- GNOME 設定 → 使用者（Users）實測：解鎖後可看 Add User 對話框（Account Type Administrator/Standard、Full Name、Username、Password 兩種方式）；對話框明示 Username 僅限小寫字母、數字、連字號與底線，且無群組/shell 欄位，因此不能直接建立附表 B 的大寫 `RD01`、`RDGroup`、`/bin/bash`（截圖 `linux-18`、`linux-19`）。
- RD 帳號（**2026-12-24 新 VDI 重建後完整重測**）：以終端機建立 `RDGroup`（GID 1001）與 `RD01`–`RD100`；`getent group RDGroup` 顯示 `RDGroup:x:1001:`、`getent passwd RD01` 顯示 `RD01:x:1001:1001::/home/RD01:/bin/bash`、`getent passwd RD100` 顯示 `RD100:x:1100:1001::/home/RD100:/bin/bash`、主要群組 gid 計數 100、`id RD50` 為 `uid=1050(RD50) gid=1001(RDGroup) groups=1001(RDGroup)`；`su - RD50` 以 `RD2026@` 登入成功，提示字元 `RD50@Fedora-01:~$`、`whoami` 回 `RD50`（截圖 `linux-20`、`linux-24`）。舊 VDI 的 RD50 登入失敗已由新磁碟重建解決。
- 離線 RPM（[離線章](/guide/linux-rpm-offline)）：Proxmox API 將 `rpm-repo.iso` 掛到 VM 125 的 SATA1（IDE1 熱插無效）；Host-01 檔案總管複製 G: 到 `D:\rpm-repo`；VirtualBox GUI 新增唯讀共用資料夾 `rpms` → `D:\rpm-repo`（路徑欄雙反斜線陷阱已記錄）；Fedora 掛載 `/mnt/rpms` 見 518 項；GNOME Wired 關閉後 `ip -br addr show Eth0` 只剩 UP 無 IP（`nmcli` 顯示 `Eth0 disconnected`）。`RPMREPO` ISO 的 repodata 長檔名被截短（Curl error 37；實驗室以 ISO 搬運 repo 的 artifact，考場用 USB 或 `-joliet-long` ISO 不會遇到），以 `/tmp/rpm-repo` 符號連結修正後可讀；安裝前 `rpm -q` 只有 `mod_ssl` 缺（httpd/httpd-tools 2.4.64、gnome-remote-desktop 49.1）。不加 `--allowerasing` 出現 pcre2/httpd 版本 conflicting requests（截圖 `linux-rpm-offline-12-dnf-conflict.png`）；2026-12-24 重建後加 `-y --allowerasing` 跑 40/40 完成 `Complete!`（截圖 `linux-rpm-offline-13-dnf-complete.png`），`httpd -v` 顯示 Apache/2.4.69、`command -v htpasswd` 為 `/usr/bin/htpasswd`、`rpm -q mod_ssl` 為 2.4.69、`rpm -qa | grep -E '^httpd|^mod_ssl' | sort` 無重複版本（截圖 `linux-rpm-offline-14-rpm-verified.png`），之後 GNOME 開啟 Wired，`Eth0` 恢復 `139.223.1.100/24`。舊 VDI 的 btrfs I/O error 與 RPM 新舊並存是實驗室 RAM/慢碟問題，已由新 VDI +「使用主機 I/O 快取」解決（詳見離線章 details）。

**115 第 4 節完成設定與驗證（2026-12-24）**：Firefox 登入 Host-01 certsrv（Administrator）下載 Base 64 CA 憑證 `certnew.cer`；Fedora 以 openssl 產生含 `DNS:internal.tyai.com.tw` SAN 的私鑰/CSR；在 Firefox certsrv 進階憑證要求貼上 CSR（115 實測以 Open With… → Text Editor 開檔複製）→ 畫面「要求憑證」→ 選模板 Web 伺服器、Base 64 下載 `certnew(1).cer`；`/var/www/linux/index.html`、`htpasswd` root、`/etc/httpd/conf.d/internal.conf`、防火牆 HTTPS、`sudo httpd -t` → `Syntax OK`（截圖 `linux-28`）、`systemctl status httpd` → `enabled` 且 `active (running)`（截圖 `linux-29`）。驗證：Fedora-01 `curl -vk https://internal.tyai.com.tw/` 回 `HTTP/1.1 403 Forbidden`，Issuer `TYAI-Root-CA`、Subject `CN=internal.tyai.com.tw`、SAN `DNS:internal.tyai.com.tw`（截圖 `linux-30`）；補齊 `/etc/pki/ca-trust/source/anchors/tyai-root-ca.crt` 並 `update-ca-trust` 後，不加 `-k` 的 curl 內網 403、www 200（截圖 `linux-31`）；Firefox Authorities 分頁看到 `TYAI-Root-CA`（System Trust）、Import 同檔提示已安裝為 CA（截圖 `linux-32`）；開內網無警告顯示 Fedora Webserver Test Page（即 403 錯誤文件，截圖 `linux-33`），Page Info → Security `Verified by CN=TYAI-Root-CA...`（`linux-34`），View Certificate 顯示 Subject/Issuer（`linux-35`）、SAN `DNS Name: internal.tyai.com.tw`（`linux-36`）；Host-01 Edge 無警告顯示同一測試頁（`linux-37`），`curl.exe -k -I https://internal.tyai.com.tw/` 回 `HTTP/1.1 403 Forbidden`（`linux-38`）。**4.3 檔案開啟方式經 115 實測更正**：在 Files 用 Ctrl+L 選 `/tmp/internal.csr` 按 Enter 會開憑證要求匯入視窗（不是文字編輯器，截圖 `linux-39`），需右鍵（或 Shift+F10）→ Open With… → Text Editor（截圖 `linux-40`）；Text Editor 的 Ctrl+A／Ctrl+C 可正常複製，貼到新文件內容完整（截圖 `linux-41`）。WK-01 的 200／401／錯密碼 401 已於 2026-12-25 補測完成（見第 4 節上段與 [WK 章](/guide/wk)）；NB-01 403 仍 **未實測**。

**115 第 5 節完成實測（2026-12-25）**：Settings → System → Remote Desktop → Remote Login 分頁，按 Unlock… 輸入 labadmin／Skills@2026 通過 polkit 後開啟 Remote Login，顯示 Hostname `Fedora-01`、Port `3389`（截圖 `linux-42`）；Login Details 以鉛筆設 Username `labadmin`、Password `Skills@2026`（截圖 `linux-43`）。初次設定後 Host-01 mstsc 出現 0x4；`journalctl -u gnome-remote-desktop` 看到 `[RDP] Credentials are not set, denying client`，以 `sudo systemctl restart gnome-remote-desktop` 重啟服務後恢復。Host-01 mstsc 連 `139.223.1.100`：自簽憑證警告（憑證名稱 GNOME）按 是(Y)（截圖 `linux-45`）→ Continue With Insecure Connection? 按 Continue → GNOME 登入畫面（截圖 `linux-46`）；以 `labadmin`／`Skills@2026` 登入（密碼畫面 `linux-47`；遇到 Session Already Running 按 Force Stop 結束本機工作階段；首次 polkit Cancel、Welcome Skip）後桌面終端機 `whoami` 回 `labadmin`（截圖 `linux-50`）；另以 `RD01`／`RD2026@` 遠端登入（密碼畫面 `linux-48`），`whoami` 回 `RD01`（截圖 `linux-49`）。**NB-01 本身未實測（Host-01 代替）**。

**115 第 6 節重開機後實測（2026-12-25）**：以 `sudo reboot` 重開 Fedora-01 後，Host-01 `curl.exe -k -I https://internal.tyai.com.tw/` 回 `HTTP/1.1 403 Forbidden`、`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`（截圖 `linux-51`）；Host-01 mstsc 重新連 `139.223.1.100` 仍到達 GNOME 登入畫面（截圖 `linux-52`），並以 RD01／RD2026@ 登入桌面。桌面終端機實測：`hostname` = `Fedora-01`；`ip -br addr show Eth0` = `Eth0 UP 139.223.1.100/24 fe80::.../64`；`systemctl is-active httpd gnome-remote-desktop` = `active`、`active`；`systemctl is-enabled httpd gnome-remote-desktop` = `enabled`、`enabled`；`ss -lnt` 顯示 `*:443` 與 `*:3389` LISTEN（截圖 `linux-53`）。

**115 尚未執行（未實測）**：NB-01 403、NB-01（實體筆電）本身的 RDP 連線（本節以 Host-01 代替完成跨機驗證）。WK-01 的 200／401／錯密碼 401 已於 2026-12-25 實測（見第 4 節上段與 [WK 章](/guide/wk)）。

**114 年已實測事項（環境相同，僅供參考）**：Fedora 43 安裝、Initial Setup、`Eth0` 改名（`OriginalName=eth0`）、`nmcli` 靜態 IP、Lab 帳號批次建立、離線 `mod_ssl` 安裝、`/certsrv` 或 certreq 簽發憑證、Apache HTTPS 與 `htpasswd` + `Require ip`（403／200／401）、GNOME RDP 5555、`chrony`（115 已不需要）。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 帳號 shell 是 `/bin/sh` | `useradd` 未加 `-s` | `sudo usermod -s /bin/bash RD01` |
| HTTPS 連不上 | 防火牆未開或 httpd 沒起來 | `firewall-cmd --add-service=https`、`systemctl restart httpd` |
| 出現憑證警告 | 自簽或 SAN 不符 | 用 Host CA 簽發並確認 SAN 與根 CA 已匯入 |
| 開 HTTPS 站台看到藍底 Fedora Webserver Test Page | Fedora 43 `welcome.conf` 把 403 錯誤文件換成測試頁；來源 IP 非 172.16.1.220 就是 403 | `curl -vk` 確認 `HTTP/1.1 403 Forbidden`，不要放寬 `Require ip` |
| 在「檔案」按 Ctrl+L 開 internal.csr 變成憑證要求匯入視窗 | `.csr` 預設關聯不是文字編輯器 | 右鍵（或 Shift+F10）→ Open With… → Text Editor |
| 本機 curl 自己的站台 403 | `Require ip` 只允許 WK 的 172.16.1.220 | 設計如此，從 WK 測 |
| `httpd -t` 報 `localhost.crt does not exist` | `httpd-init` 尚未在第一次啟動建立 | 先 `systemctl enable --now httpd`，再 `httpd -t` |
| 重開機後介面還是 `enp0s3` | `.link` 的 `OriginalName` 寫了 `enp0s3` | 改 `OriginalName=eth0`、`dracut -f`、重開機 |
| `mstsc` 錯誤 `0x4`、日誌 `Credentials are not set` | 改了 Login Details 帳密後 `gnome-remote-desktop` 服務未重啟，仍用舊設定（115 初次設定遇到） | `sudo systemctl restart gnome-remote-desktop`（或重開機）後再連 |
| `mstsc` 出現「無法辨識遠端電腦的身分」、憑證名稱 `GNOME` | GNOME Remote Desktop 49 自動產生的自簽 TLS 憑證，不受 Windows 信任 | 按 是(Y) 繼續（可勾「不要再問我是否要連線到這部電腦」） |
| `mstsc` 連上後顯示 `Continue With Insecure Connection?` | GNOME RDP 以 TLS/RDSTLS 連線的提示 | 按 Continue |
| GDM 登入 `labadmin` 時出現 `Session Already Running` | 同一個 `labadmin` 已有本機圖形工作階段（或尚未登出） | 在本機登出，或按 Force Stop 強制結束本機工作階段（會關閉未存程式）；也可改以 RD01 等帳號登入 |
| 首次以 RD01 遠端登入桌面時跳 `Authentication Required`（update metadata／software）與 Welcome | 新帳號第一次登入的 polkit 軟體更新與 GNOME 初次歡迎畫面 | polkit 按 Cancel（1–2 次）；Welcome 視窗按 Skip |
| `update-ca-trust` Permission denied | 沒加 `sudo` | `sudo update-ca-trust` |
| 無法解析 `www.tyai.com.tw` | Fedora DNS 未指向 Host | `nmcli connection modify Eth0 ipv4.dns 139.223.1.1` 後 `nmcli connection up Eth0` |
| 無法連 `www.tyai.com.tw`（172.16.1.254） | Host 沒開 IPv4 路由或防火牆擋 | 見 [系統基礎](/guide/system-basics) 第 4 節 |
