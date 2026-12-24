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

::: tip 115 實驗室輸入小插曲（非關卡內容）
本實驗室用 VNC 自動化輸入時，`@` 字元曾被打成 `2`，導致第一次寫入的密碼少 `@`；後來在終端機以 `echo -e '...\x40...' | sudo chpasswd` 重設 `labadmin` 與 `root` 為正確的 `Skills@2026`，並用 `su`／登入畫面實測成功。真人用鍵盤輸入不會遇到此問題，本指南步驟仍寫正確密碼 `Skills@2026`。

2026-12-24 重建 Fedora-01 時，Initial Setup 以自動化輸入設定 `labadmin`／`Skills@2026` 後，登入與 `sudo` 都不被接受（兩次欄位位數相同且 Next 可通過，原因未定，屬實驗室自動化異常）。本實驗室以 GRUB 開機選單按 `e`，在 `linux` 開頭行尾加 `init=/bin/bash` 後 Ctrl-X 開機，執行 `mount -o remount,rw /`、`passwd labadmin`、`passwd root` 重設為 `Skills@2026`，再 `touch /.autorelabel`、`exec /sbin/init` 重開機，之後 `labadmin` 與 `root` 都能用 `Skills@2026` 登入。真人實體鍵盤輸入不會遇到此密碼失效；此段只是實驗室自動化救援紀錄（lab-only）。
:::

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

::: warning 下列第 4–6 節尚未在 115 重做
RD01–RD100 帳號建立（第 3 節）已在 2026-12-24 以重建的新 VDI 完整重測成功（含 `su - RD50` 登入）。HTTPS `internal.tyai.com.tw` 站台、根 CA 匯入與 GNOME 遠端桌面等步驟（第 4–6 節）仍是 114 年的實測內容與指令，**115 本輪尚未重建／未實測**，之後的章節會回來重做並更新截圖。第 1–3 節的主機名稱、root 密碼、Eth0、IPv4、DNS、Firefox、安裝與 RD 帳號已在 115 實測。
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

> **115 狀態：未重做。** 115 尚未離線安裝 httpd、向 Host-01 CA 申請 internal 憑證、建立 `/var/www/linux` 站台或設定 `update-ca-trust`；以下沿用 114 實測步驟。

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

### 4.3 向 Host-01 的 CA 申請憑證

目標：Fedora-01 自己產生私鑰與 CSR（私鑰不離開 Fedora），把 CSR 交給 Host-01 的企業根 CA 簽發，帶回簽好的憑證與根 CA。

#### 在 Host-01 建立共用資料夾 `C:\certs`

```powershell
New-Item -ItemType Directory -Path C:\certs -Force
```

先把 Fedora-01 關機，再把 `C:\certs` 掛成 VirtualBox 共用資料夾（114 年實測這片 Fedora 43 已內建 `virtualbox-guest-additions`，`vboxsf` 可用；若你的光碟沒有則改用 [離線章](/guide/linux-rpm-offline) 的方式或 USB）：

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" sharedfolder add "Fedora-01" --name certs --hostpath "C:\certs"
```

開機後在 Fedora 建立掛載點並掛載（可寫）：

```bash
sudo mkdir -p /mnt/certs
```

```bash
sudo mount -t vboxsf certs /mnt/certs
```

確認寫入：

```bash
sudo touch /mnt/certs/test && ls -l /mnt/certs
```

#### 在 Fedora-01 產生私鑰與 CSR（含 SAN）

```bash
sudo openssl req -new -newkey rsa:2048 -nodes -keyout /etc/pki/tls/private/internal.key -out /tmp/internal.csr -subj "/C=TW/ST=Kaohsiung/O=TYAI/CN=internal.tyai.com.tw" -addext "subjectAltName=DNS:internal.tyai.com.tw,DNS:Fedora-01.tyai.com.tw"
```

把 CSR 複製到共用資料夾（供 Host 讀取）：

```bash
sudo cp /tmp/internal.csr /mnt/certs/internal.csr
```

確認檔案存在 Host 的 `C:\certs\internal.csr`（Host PowerShell）：

```powershell
Get-Item C:\certs\internal.csr
```

#### 在 Host-01 用 CA 簽發並匯出根憑證

```powershell
certreq -submit -config "Host-01\TYAI-Root-CA" -attrib "CertificateTemplate:WebServer" C:\certs\internal.csr C:\certs\internal.cer
```

匯出根 CA：

```powershell
$ca = Get-ChildItem Cert:\LocalMachine\Root | Where-Object { $_.Subject -like "*TYAI-Root-CA*" } | Select-Object -First 1
```

```powershell
Export-Certificate -Cert $ca -FilePath C:\certs\ca.cer -Force
```

確認兩個檔都在：

```powershell
Get-ChildItem C:\certs
```

#### 回到 Fedora-01 放入正式路徑

```bash
sudo cp /mnt/certs/internal.cer /etc/pki/tls/certs/internal.crt
```

```bash
sudo cp /mnt/certs/ca.cer /etc/pki/tls/certs/ca.crt
```

確認是 PEM（顯示 `PEM certificate`）：

```bash
sudo file /etc/pki/tls/certs/internal.crt /etc/pki/tls/certs/ca.crt
```

若顯示 `data` 才是 DER，需要轉成 PEM（Host 的 `certreq` 輸出與 `Export-Certificate` 通常已是 PEM/Base64；若是 DER 用下面指令轉）：

```bash
sudo openssl x509 -inform der -in /etc/pki/tls/certs/internal.crt -out /tmp/internal.pem && sudo mv /tmp/internal.pem /etc/pki/tls/certs/internal.crt
```

確認憑證資訊（主體、SAN、簽發者）：

```bash
sudo openssl x509 -in /etc/pki/tls/certs/internal.crt -noout -subject -issuer -ext subjectAltName
```

```bash
sudo chmod 600 /etc/pki/tls/private/internal.key
```

```bash
sudo restorecon -Rv /etc/pki/tls
```

預期：Subject `CN=internal.tyai.com.tw`、Issuer 含 `TYAI-Root-CA`、SAN 有 `internal.tyai.com.tw`（與 `Fedora-01.tyai.com.tw`）。

::: warning 方式二：自簽憑證僅供除錯
正式評分要用 Host CA 簽發的憑證（第 6 項要求「檢查網頁憑證資訊正確」）。下列自簽指令只在你還沒有 CA 時暫時除錯用：

```bash
sudo openssl req -x509 -nodes -days 825 -newkey rsa:2048 -keyout /etc/pki/tls/private/internal.key -out /etc/pki/tls/certs/internal.crt -subj "/C=TW/ST=Kaohsiung/O=TYAI/CN=internal.tyai.com.tw" -addext "subjectAltName=DNS:internal.tyai.com.tw"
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
`htpasswd -c ... root` 會停下來問兩次密碼，在遠端主控台或慢速環境容易輸入錯位；`-b` 可以一行完成，適合練習與自動化。實體考場也可用互動式輸入，效果相同。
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

兩個授權條件務必寫在同一個 `RequireAll` 區塊內；拆成兩個 `<Directory /var/www/linux>` 區塊時，Apache 預設 `AuthMerging` 為 `Off`，後者會覆蓋前者而讓帳密驗證失效（114 年實測）。

`Require ip 172.16.1.220` 是 WK-01 的 DHCP 保留位址；其他電腦（含 Fedora-01 自己、Host-01、NB-01）連線會被擋成 403。`SSLCertificateChainFile` 在 Apache 2.4.8 後標為過時，但 114 年實測這樣可正常連線；用戶端信任的是根 CA，這個檔實際是否被套用未另外確認。

### 4.6 檢查設定、啟動、驗證

::: warning 實測：第一次 `httpd -t` 會失敗，先啟動一次才是 Syntax OK
`mod_ssl` 預設 `/etc/httpd/conf.d/ssl.conf` 會讀 `/etc/pki/tls/certs/localhost.crt`，該檔是 `httpd-init.service` 在 **httpd 第一次啟動**時才產生。所以還沒啟動過 `httpd -t` 會輸出：

```text
AH00526: Syntax error on line 101 of /etc/httpd/conf.d/ssl.conf:
SSLCertificateFile: file '/etc/pki/tls/certs/localhost.crt' does not exist or is empty
```

直接執行 `sudo systemctl enable --now httpd`，服務會變 active、`localhost.crt` 隨之產生；之後 `sudo httpd -t` 印 `Syntax OK`（前面可能多一行 `AH00558: Could not reliably determine the server's fully qualified domain name`，可忽略）。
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

::: warning 115 本輪的跨機測試方式
實驗室一次只能開一台 VirtualBox 客體（總 RAM 8 GB），所以「WK-01 → 200」需等 WK-01 開機時測試；若本輪無法同時開啟，會以 Host-01、Fedora-01 本機實測 403／401／200 的 IP 限制與帳密邏輯，並在章末標明哪些跨機項目未實測。必要時可暫時把 `Require ip` 改成 Fedora 自己的 IP 驗證帳密邏輯，測完改回 `.220`。
:::

### 4.8 讓 Fedora-01 信任根 CA（瀏覽 www 站台用）

```bash
sudo cp /etc/pki/tls/certs/ca.crt /etc/pki/ca-trust/source/anchors/tyai-root-ca.crt
```

```bash
sudo update-ca-trust
```

驗證（不加 `-k`，應回 200，且 Host 路由／防火牆已通）：

```bash
curl https://www.tyai.com.tw/ -o /dev/null -w "%{http_code}\n"
```

114 年實測：`update-ca-trust` 沒有輸出、結束碼 0；尚未信任前 `curl` 會失敗（curl 錯誤碼 60），信任後成功。若 `update-ca-trust` 印 `Permission denied`，是沒有用 `sudo`，加 `sudo` 重跑。

## 5. 遠端桌面（GNOME 內建 RDP，預設 3389 埠）

> **115 狀態：未重做。** 115 尚未執行 `grdctl`、設定 3389 或測試 `mstsc`／NB-01。

題目：能提供 NB-xx 以遠端桌面連線操控 Fedora-xx，加密方式與連接埠不拘。本指南用 Fedora 43 Workstation 內建的 GNOME Remote Desktop，使用預設 3389 埠（最省事，不用改防火牆埠）；114 年實測用 5555 埠也可，改 `set-port` 即可。

::: warning 本節的實驗室替代機說明
沒有實體 NB-01、也無法同時開 Fedora 與 WK/NB 兩台客體；本輪以 **Host-01（Windows，位於同一個 WAN 網段）的 `mstsc` 當作 NB-01 的替代機**測試 RDP 連到 Fedora-01，並在章末明確標示。「NB-01 本身連入」列為未實測，除非本輪有建立 NB 客體。
:::

啟用系統 RDP 並設為開機啟動：

```bash
sudo grdctl --system rdp enable
```

設定 GNOME 遠端桌面 TLS 金鑰與憑證（使用 Host CA 簽發的那張，不用自簽）：

```bash
sudo mkdir -p /etc/gnome-remote-desktop
```

```bash
sudo cp /etc/pki/tls/certs/internal.crt /etc/gnome-remote-desktop/rdp-tls.crt
```

```bash
sudo cp /etc/pki/tls/private/internal.key /etc/gnome-remote-desktop/rdp-tls.key
```

把擁有者改成服務帳號：

```bash
sudo chown gnome-remote-desktop: /etc/gnome-remote-desktop/rdp-tls.*
```

私鑰只留擁有者可讀寫：

```bash
sudo chmod 600 /etc/gnome-remote-desktop/rdp-tls.key
```

指定 TLS 金鑰與憑證：

```bash
sudo grdctl --system rdp set-tls-key /etc/gnome-remote-desktop/rdp-tls.key
```

```bash
sudo grdctl --system rdp set-tls-cert /etc/gnome-remote-desktop/rdp-tls.crt
```

設定 NLA 連線帳密（本指南用安裝時建立的管理員 `labadmin`／`Skills@2026`；連上後可在 GDM 登入畫面用 RD 帳號或 labadmin 登入桌面）：

```bash
sudo grdctl --system rdp set-credentials labadmin 'Skills@2026'
```

::: tip 實測小細節（114 年）
`grdctl` 每個指令會印 `Init TPM credentials failed because No TPM device found, using GKeyFile as fallback.`，虛擬機沒有 TPM 的正常訊息，可忽略。`grdctl` 一定要加 `sudo`，否則會跳 polkit 視窗。
:::

設定完成後要重新啟動服務，新的帳密與 TLS 設定才會生效：

```bash
sudo systemctl restart gnome-remote-desktop
```

```bash
sudo systemctl enable --now gnome-remote-desktop
```

確認 3389 在聽與服務狀態：

```bash
sudo ss -lntp | grep 3389
```

```bash
systemctl status gnome-remote-desktop --no-pager | head -5
```

防火牆放行 RDP（FedoraWorkstation 區域預設已開 1025–65535，這行不一定需要，加了無害）：

```bash
sudo firewall-cmd --permanent --add-port=3389/tcp
```

```bash
sudo firewall-cmd --reload
```

::: details 方式 B：xrdp（選配，未實測 115）
若要改用 xrdp，需離線安裝 `xrdp xorgxrdp xrdp-selinux` 與 X11 桌面（以套件名稱安裝 `xfce4-session xfwm4 xfdesktop Thunar xfce4-panel xfce4-settings xfce4-terminal`，離線 repo 沒有 comps 群組不能用 `@xfce-desktop`），再 `systemctl enable --now xrdp`。預設聽 3389，不用改埠。Fedora 43 Workstation 只有 Wayland，xrdp 需要另外裝 X11 桌面；114 年只測過套件下載與安裝，未完整登入驗證。
:::

::: tip 連線時可能出現的提示（114 年實測）
從 Windows `mstsc` 連入時，帳密視窗輸入 `.\labadmin`（或 `Fedora-01\labadmin`）與 `Skills@2026`。連上後 GNOME 可能跳「Continue With Insecure Connection?」（RDSTLS 提示），按 Continue 後看到 GDM 登入畫面，就能登入 RD01 或 labadmin 操控桌面。以 IP 連線時憑證名稱不符會跳一次警告（憑證名稱是 `internal.tyai.com.tw`／`Fedora-01.tyai.com.tw`）；以名稱 `internal.tyai.com.tw` 連線（DNS 要解得到）通常沒有名稱警告。
:::

## 6. 重開機後檢查（評分會重開機）

> **115 狀態：部分重做。** 第 1–2 節的主機名稱、`Eth0`、IP、路由、DNS、ping 與 `getent` 已在 115 重開機後實測（截圖見 2.2）；第 3 節 RD 帳號已在 2026-12-24 重建的新 VDI 完整重測（含 `su - RD50` 登入、`whoami`；截圖 `linux-20`、`linux-24`）；離線 RPM 也已在重建後完成安裝與 `httpd -v`／`htpasswd` 驗證（見 [離線章](/guide/linux-rpm-offline) 第 6 節）。本節 `httpd`、`gnome-remote-desktop` 服務與開機自動啟動檢查在 115 **尚未重做**（`/var/www/linux`、HTTPS 站台、RDP 於第 4–5 節亦尚未重做）。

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
systemctl is-enabled httpd gnome-remote-desktop
```

```bash
sudo ss -lntp | grep -E ':443|:3389'
```

```bash
getent passwd | awk -F: '$4=='"$(getent group RDGroup | cut -d: -f3)"' {print $1}' | wc -l
```

預期：主機名 `Fedora-01`、介面 `Eth0` 有 `139.223.1.100/24`、httpd 與 gnome-remote-desktop enabled、443 與 3389 在聽、RD 帳號 100 個。

## 7. 實測範圍摘要

**115 年本輪（2026-12-23 初次 GUI 實測；2026-12-24 重建 Fedora-01 後 GUI 實測）已完成**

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

**115 尚未執行（未實測）**：`/var/www/linux`、`https://internal.tyai.com.tw` 與基本驗證／來源 IP 限制、Host CA 匯入 `update-ca-trust`、GNOME RDP 3389 與 NB-01 `mstsc`、以及第 6 節服務開機自動啟動檢查（第 1–3 節與離線 RPM 已在重建後重開機驗證）。

**114 年已實測事項（環境相同，僅供參考）**：Fedora 43 安裝、Initial Setup、`Eth0` 改名（`OriginalName=eth0`）、`nmcli` 靜態 IP、Lab 帳號批次建立、離線 `mod_ssl` 安裝、`/certsrv` 或 certreq 簽發憑證、Apache HTTPS 與 `htpasswd` + `Require ip`（403／200／401）、GNOME RDP 5555、`chrony`（115 已不需要）。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 帳號 shell 是 `/bin/sh` | `useradd` 未加 `-s` | `sudo usermod -s /bin/bash RD01` |
| HTTPS 連不上 | 防火牆未開或 httpd 沒起來 | `firewall-cmd --add-service=https`、`systemctl restart httpd` |
| 出現憑證警告 | 自簽或 SAN 不符 | 用 Host CA 簽發並確認 SAN 與根 CA 已匯入 |
| 本機 curl 自己的站台 403 | `Require ip` 只允許 WK 的 172.16.1.220 | 設計如此，從 WK 測 |
| `httpd -t` 報 `localhost.crt does not exist` | `httpd-init` 尚未在第一次啟動建立 | 先 `systemctl enable --now httpd`，再 `httpd -t` |
| 重開機後介面還是 `enp0s3` | `.link` 的 `OriginalName` 寫了 `enp0s3` | 改 `OriginalName=eth0`、`dracut -f`、重開機 |
| `mstsc` 錯誤 `0x4`、日誌 `Credentials are not set` | 改了帳密後服務未重啟 | `sudo systemctl restart gnome-remote-desktop` |
| `update-ca-trust` Permission denied | 沒加 `sudo` | `sudo update-ca-trust` |
| 無法解析 `www.tyai.com.tw` | Fedora DNS 未指向 Host | `nmcli connection modify Eth0 ipv4.dns 139.223.1.1` 後 `nmcli connection up Eth0` |
| 無法連 `www.tyai.com.tw`（172.16.1.254） | Host 沒開 IPv4 路由或防火牆擋 | 見 [系統基礎](/guide/system-basics) 第 4 節 |
