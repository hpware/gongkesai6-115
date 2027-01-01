# Fedora-01（Linux）

::: info 本章對應
- 第 4 項：VirtualBox 虛擬機 `Fedora-01`、磁碟 **60 GB**，建置於 `D:\VMachine\Fedora-01`
- 第 5 項：管理帳號 `root`、使用者 `RD01`–`RD100`（群組 `RDGroup`、密碼 `RD2026@`、shell `/bin/bash`），網路介面名稱 `Eth0` 與 IP `139.223.1.100/24`
- 第 6 項：HTTPS 站台 `https://internal.tyai.com.tw`（實體路徑 `/var/www/linux`），啟用基本驗證且僅限 WK-01 存取，憑證由 Host CA 簽發
- 第 8 項：提供 NB-01 透過遠端桌面連線操控（本指南採用 GNOME 內建遠端桌面，預設 3389 埠；題目不限制連接埠與加密方式）
:::

本章以 01 號示範。主機名稱用兩位崗位號碼，IP 第三段不補零（例如 `Fedora-07`、`139.223.7.100`、`Require ip 172.16.7.220`）。帳號與網站名稱不變。

## 1. 建立虛擬機與安裝 Fedora 43

依 [VirtualBox 章](/guide/virtualbox) 第 2 節建立 `Fedora-01`，安裝前核對下表。

| 設定 | 值 |
| --- | --- |
| 名稱 | `Fedora-01` |
| 類型／版本 | Linux / Fedora (64-bit) |
| 記憶體 | 115 實測安裝時 **4096 MB**，裝好後 **3072 MB**，請依主機可用記憶體調整 |
| 硬碟 | 60 GB（VDI 動態配置，`D:\VMachine\Fedora-01\Fedora-01.vdi`） |
| 儲存控制器 | SATA → 勾選 **使用主機 I/O 快取**（見 [VirtualBox 章](/guide/virtualbox) 第 2 節） |
| 網路介面卡 1 | **橋接介面卡**，綁定連接 WAN（`139.223.1.0/24`）的實體網卡 |
| 顯示 | VBoxVGA、視訊記憶體 128 MB |

在 Host-01 確認要橋接的實體網卡。選 IPv4 為 `139.223.1.1` 的 WAN，別選到 `172.16.1.254` 的 Host-Only。

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" list bridgedifs | Select-String "Name:|IPAddress:|Status:"
```

記憶體不足或磁碟較慢時，安裝可能停在 `Creating btrfs on /dev/sda3`。先在 Host-01 工作管理員查看可用記憶體與磁碟活動。若檔案系統變成唯讀，請停止安裝，依[離線章](/guide/linux-rpm-offline) 第 7 節檢查。

![VirtualBox 的 Fedora-01 系統設定：安裝後基礎記憶體為 3072 MB](/img/linux-15-virtualbox-ram.png)

### Fedora 43 Workstation 安裝畫面

Fedora Workstation Live 43 的安裝精靈共有四個步驟：Welcome → Installation method → Storage configuration → Review and install。

::: danger 倒數結束前按 ↑，選第一項啟動 Fedora
在 GRUB 選單按 `↑` 選第一項 `Start Fedora-Workstation-Live`，再按 Enter。也可按 `e` 刪除 `rd.live.check` 後按 Ctrl+X（此法未測）。

Fedora Live ISO 開機進入 GRUB 選單時，**預設停在第二項 `Test this media & start Fedora-Workstation-Live`**。若直接等倒數或按 Enter 會執行媒體檢查，114 年在 VirtualBox 以 `host:E:` 掛載實測會檢查失敗並中止開機（顯示 `Supported ISO: no`、`Media check failed`）。
- **補救方式**：115 實測若不慎進入媒體檢查，在檢查畫面按 `Esc` 中止仍可進入 Live 桌面，或重新開機後於倒數前按 `↑`。
:::

::: tip 建議全程使用全螢幕（114 年實測，115 補測見下方）
- 巢狀環境中 GNOME 反應較慢，點擊按鈕後常需等待 15–60 秒畫面才有變化，請耐心等候切勿連點。若按鈕或勾選框被 VirtualBox 視窗底部遮住，請切換至全螢幕（檢視 → 全螢幕模式；會先跳出 VirtualBox 說明視窗，按 Enter 確認），或先關閉 Windows 右側通知中心。
- 切換全螢幕後 VirtualBox 右上角可能出現「滑鼠整合／自動擷取鍵盤」通知面板並遮住 GNOME Initial Setup 的 **Next** 按鈕，請按面板右上角 X 關閉。

:::

![Fedora 43 安裝程式 Review and install（115）：Use entire disk 與分割清單；右側為 Host-01 的 Windows 通知中心](/img/linux-17-install-review.png)

用 `Fedora-Workstation-Live-43-1.6.x86_64.iso` 安裝（115 實測）。若已看到安裝精靈的 **Welcome** 頁面，直接做步驟 1。若停在 Live 桌面，按 `Super`，搜尋 `install`，開啟 Fedora 安裝程式。

1. Welcome：語言選 English (United States)、鍵盤選 us → 按 Next。
2. Installation method：點選 Change destination，在 Select destination 視窗選取內接磁碟 **ATA VBOX HARDDISK (sda) 64.4 GB** 後按 **Select**，回到頁面選擇 **Use entire disk** → Next。
   - **在同一台虛擬機重裝時**，若前一次安裝失敗，這裡會預選「Share disk with other operating systems」。務必改選 **Use entire disk**。
3. Storage configuration：**不要勾選 Encrypt my data**。
   - 磁碟較慢時 Anaconda 可能停在 Storage configuration 較久；先看 Host 磁碟是否持續寫入，再判斷安裝是否停住。
4. Review and install：核對磁碟分割（biosboot 1.05 MB、boot 2.15 GB ext4、btrfs 62.3 GB 含 `/` 與 `/home`），勾選 `I understand that all existing data will be erased`（若未顯示請切換全螢幕，見上方提示）→ 按 **Erase data and install**。畫面上 Software installation 的百分比持續推進即代表正常安裝中。
   - 2026-12-28 重測時，非全螢幕視窗未顯示勾選框，直接按 **Erase data and install** 仍可正常安裝。

::: warning Finalization 停在「Configuring installed system」時，先確認安裝結果
在慢速巢狀 VM 中，安裝程式可能停在這個畫面。2026-12-28 重測時，系統其實已裝好。按 `Ctrl+Alt+T` 開啟終端機，執行下列指令確認。

```bash
sudo journalctl -b --no-pager | grep 'Installation successfully finished'
```

**看到 `Installation successfully finished` 後**，即可執行下列指令關機。

```bash
sudo poweroff
```

推測是安裝程式的網頁介面逾時。Red Hat Bugzilla 2406677「WebUI: Connection has timed out.」有類似回報，尚未確認是否為同一問題。
:::

::: warning 安裝完成後，先退出 ISO 再從硬碟開機
安裝完成頁只有 `Exit to live desktop`，沒有重開機按鈕。安裝完畢後若沒有卸除光碟機的 ISO，重新開機可能會再度進入 Live 環境（所有設定重開後都會消失）。請先關機，至 **VirtualBox → 設定 → 儲存體** 分頁選取 IDE 光碟機，按右側 **移除** 圖示卸除 ISO，或將開機順序改為硬碟優先。

- **115 實測結果**：檢查 **Fedora-01 → 設定 → 儲存體** 時，控制器 IDE 底下已清空、控制器 SATA 僅有 `Fedora-01.vdi`，Live ISO 已不在光碟機內（見下圖），因此不需額外移除。
- **2026-12-28 重測**：安裝程式停在 Finalization（見上方說明），改由終端機 `sudo poweroff` 關機，重開前檢查 IDE 仍掛著主機磁碟機「E:」；依上述方式卸除 ISO 後由 SATA 硬碟開機成功。
:::

![VirtualBox 的 Fedora-01 儲存體設定（115）：SATA 只有 Fedora-01.vdi，IDE 無裝置](/img/linux-16-virtualbox-storage.png)

### 首次開機：GNOME Initial Setup

安裝完成並從硬碟重新開機後，會進入英文介面的 GNOME Initial Setup（以下依 115 實測畫面原文標示）：

1. Welcome：確認已選取 English，按 **Next**。
2. Typing：確認 **English (US)** 已勾選 → 按 Next。

![GNOME Initial Setup：Typing，English (US) 已選](/img/linux-01-setup-typing.png)

3. Privacy：將 **Location Services** 與 **Automatic Problem Reporting** 兩個開關都關閉（切為灰色）→ 按 Next。

![GNOME Initial Setup：Privacy，兩個開關都關閉](/img/linux-02-setup-privacy.png)

4. Time Zone：在 `Search cities` 輸入 `taipei`，於清單選取 **Taipei, Taiwan**（不要誤選 `Taipei / Songshan Domestic Airport, Taiwan`），確認地圖氣泡顯示 `CST (UTC+08)` → 按 Next。

![GNOME Initial Setup：Time Zone 選 Taipei, Taiwan，CST (UTC+08)](/img/linux-03-setup-timezone.png)

5. Third-Party Repositories：不要點選 Enable Third-Party Repositories，直接按 Next（115 未截圖）。
6. About You：Full Name 與 Username 都填 `labadmin` → 按 Next（Initial Setup 強制建立一個一般使用者才能登入桌面，`labadmin` 會自動加入 wheel 群組具備 sudo 權限；題目規定的管理帳號 `root` 稍後再以 `passwd root` 設定）。

![GNOME Initial Setup：About You，Full Name 與 Username 都是 labadmin](/img/linux-04-setup-about-you.png)

7. Password：兩欄皆輸入 `Skills@2026` → 按 Next。

![GNOME Initial Setup：設定 labadmin 密碼（畫面遮罩顯示 11 個點）](/img/linux-05-setup-password.png)

8. Setup Complete：按 **Start Using Fedora Linux**；進入桌面後若跳出 Welcome 視窗，按 **Skip** 即可。

![GNOME Initial Setup：All done，Start Using Fedora Linux](/img/linux-06-setup-complete.png)

### 設定主機名稱 `Fedora-01`（GNOME 設定，115 GUI 實測）

115 以圖形介面設定，重開機後名稱仍保留。

1. 按 `Super` → 輸入 `settings` → 開啟 **Settings**。
2. 在左側選單捲到底部，點選 **System** → **About**。
3. 在 **Device Name** 一列（初始值為 `fedora`）點選右側鉛筆圖示。
4. 清空原本文字，輸入 `Fedora-01` 後按 Enter（或點選右側勾號）。完成後標題列與終端機提示符號會更新為 `labadmin@Fedora-01:~$`。

![GNOME Settings → System → About：Device Name 改成 Fedora-01](/img/linux-07-device-name.png)

**開啟終端機**

按 `Super`（Windows 鍵）或點選左上角 **Activities** → 輸入 `terminal` → 等搜尋結果出現後**點選 Terminal 圖示**（115 實測直接按 Enter 不會啟動，也可按 `Alt+F2` 輸入 `ptyxis`）。注意 Fedora 43 預設終端機為 Ptyxis，**沒有 `gnome-terminal` 指令**。

若想用指令設定（114 已實測，115 改以 GUI 完成）：

```bash
sudo hostnamectl set-hostname Fedora-01
```

**設定 root 密碼**

附表 A 的管理帳號為 `root`，密碼欄為 `-`，依題目規定使用預設密碼 `Skills@2026`。Fedora 預設鎖定 root，圖形介面的 Users 清單也找不到這個帳號。請在終端機執行下列指令。

```bash
sudo passwd root
```

1. 第一次使用 `sudo` 時，看到 `[sudo] password for labadmin:`，輸入 `labadmin` 的密碼 `Skills@2026`，按 Enter。
2. 在 `New password:` 和 `Retype new password:` 各輸入一次 `Skills@2026`。看到 `password updated successfully` 即完成。

- **115 實測結果**：`sudo passwd -S root` 顯示 `root P ...`（`P` 代表已設定密碼），且 `labadmin` 與 root 均以 `Skills@2026` 登入驗證成功（2026-12-28 重測再次確認，且 `id` 顯示 `10(wheel)`）。

接著確認目前使用者屬於 wheel 群組、具備 sudo 權限：

```bash
id
```

## 2. 網路設定：介面名稱 `Eth0`、IP `139.223.1.100/24`

::: warning 題目指定網路介面名稱為 `Eth0`
附表 A 指定裝置名稱為 `Eth0`（大寫 E）。先用 systemd `.link` 檔改名並重開機，再設定 IPv4。只改 NetworkManager 連線名稱並不夠。

**`OriginalName=` 要填核心原始名稱 `eth0`（小寫）**。114 年實測填入 Fedora 預設顯示的 `enp0s3`，重開機後仍是 `enp0s3`。下列寫法已在 115 實測。
:::

先檢視目前的介面名稱（115 剛裝完時為 `enp0s3  UP`）：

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

重新開機後確認裝置名稱（115 在慢速巢狀環境下開機到 GDM 約需 2.5–3 分鐘，請耐心等候）：

```bash
ip -br link
```

- **115 實測結果**：重開機後輸出 `Eth0  UP  08:00:27:25:8a:75 <BROADCAST,MULTICAST,UP,LOWER_UP>`，確認改名生效且重開後持續保留。

::: danger 先改名並重開機，再設定 IPv4
若先在 GNOME Settings 建立手動 IPv4 連線 `Wired connection 1`，才把 `enp0s3` 改成 `Eth0`，NetworkManager 仍會把舊設定綁在 `enp0s3`。重開後 IPv4、路由和 DNS 都會消失。請依下方說明核對後刪除舊連線，再用 `ifname Eth0` 重建。
:::

::: details 指令做法（選用）：重建綁在 Eth0 的靜態連線
115 實測時出現 `Connection failed / Activation of network connection failed`，`ip -br addr` 只列出 `Eth0` 的 IPv6 link-local。直接執行 `nmcli con mod <uuid> connection.interface-name Eth0` 也會顯示 `invalid or not allowed setting 'connection'`。

列出所有設定檔，包括未啟用的連線。找出舊的有線連線，將下方兩處 `<UUID>` 連同角括號換成該列的 UUID。

```bash
nmcli -f NAME,UUID,TYPE,DEVICE connection show
```

```bash
nmcli connection show uuid <UUID>
```

檢查 `connection.interface-name`。只有確認這是綁在 `enp0s3` 的舊有線設定檔時，才執行：

```bash
sudo nmcli connection delete uuid <UUID>
```

建立綁定 `Eth0` 的靜態連線（114 與 115 皆實測成功）：

```bash
sudo nmcli connection add type ethernet ifname Eth0 con-name Eth0 ipv4.method manual ipv4.addresses 139.223.1.100/24 ipv4.gateway 139.223.1.1 ipv4.dns 139.223.1.1
```

```bash
sudo nmcli connection up Eth0
```
:::

### 2.1 用 GNOME Settings → Network → IPv4 → Manual 設定 IP

透過圖形介面設定靜態 IP 與閘道：

1. 開啟 **Settings** → 左側點選 **Network**。
2. 在 **Wired** 一列按右側齒輪，開啟 `Wired` 設定視窗。
   - 若顯示 **Disabled - 1,000 Mb/s**，先打開 Wired 右側開關，再按齒輪。WAN 沒有 DHCP，設定 Manual 前會停在 `Connecting - 1,000 Mb/s`（2026-12-28 重測時桌面曾顯示 `Connection failed`，套用後為 `Connected - 1,000 Mb/s`）。
3. 切換到 **IPv4** 分頁。
4. 將 IPv4 Method 由 `Automatic (DHCP)` 改選為 **Manual**。
5. 在 Addresses 列填入：Address `139.223.1.100`、Netmask `255.255.255.0`、Gateway `139.223.1.1`。
6. 試著關閉 DNS 的 Automatic 開關。
   - **可輸入**時，填入 `139.223.1.1`。
   - **欄位仍是灰色**時，先做第 7 步，再展開下方「指令做法（選用）：115 補設 DNS 的指令」，用 `nmcli` 設定 DNS `139.223.1.1` 和 `ipv4.ignore-auto-dns yes`。115 兩次實測（2026-12-23、2026-12-24 重建）都遇到開關無反應。
7. 按 **Apply**；回到 Network 頁面確認 Wired 顯示 **Connected - 1,000 Mb/s**。

![GNOME Settings → Network：Wired 顯示 Connected - 1,000 Mb/s（115 按下 Apply 後）](/img/linux-09-network-connected.png)

![GNOME Settings → Network → Wired → IPv4：Manual、139.223.1.100 / 255.255.255.0 / 139.223.1.1](/img/linux-08-ipv4-manual.png)

::: warning 附表 A 沒有明列 Fedora-xx 的 Gateway 與 DNS
附表 A 僅列出 Fedora-xx 的 Interface `Eth0` 與 IP `139.223.xx.100/24`。本指南依同一 WAN 網段架構，合理推論以 Host-xx 的 WAN 位址 `139.223.1.1` 作為 Gateway 與 DNS（由 Host-01 提供 DNS）；若考場 Host DNS 只監聽 LAN，備援 DNS 可改填 `172.16.1.254`。115 實測使用 `139.223.1.1` 可正常解析 `www.tyai.com.tw`。
:::

::: details 指令做法（選用）：115 補設 DNS 的指令
若已由 GUI 建好連線但無法在介面輸入 DNS，先查詢連線 UUID：

```bash
nmcli -f NAME,UUID,DEVICE connection show --active
```

找到 `DEVICE` 為 `Eth0` 的那一列。將下列兩處 `<UUID>` 連同角括號換成該列的 UUID，補設 DNS 為 `139.223.1.1` 並忽略自動配發的 DNS：

```bash
sudo nmcli connection modify uuid <UUID> ipv4.dns 139.223.1.1 ipv4.ignore-auto-dns yes
```

```bash
sudo nmcli connection up uuid <UUID>
```
:::

### 2.2 重開機後以文字輸出驗證（115 實測）

評分時會重開機。重新啟動後，在終端機依序執行下列指令，對照下方的 115 實測結果。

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

::: details 115 實測：重開機後的網路與磁碟檢查
先改名、重開機、再用 GNOME 設 IPv4，最後用 `nmcli` 設 DNS。再次重開機後網路設定仍保留，`findmnt /` 顯示 `rw`，`sudo dmesg | grep -ci 'I/O error'` 為 `0`。

![115 重開機：hostname Fedora-01、Eth0 UP 139.223.1.100/24、default via 139.223.1.1、resolvectl dns Link 2 (Eth0) 139.223.1.1](/img/linux-21-rebuild-network.png)

![115：ping 139.223.1.1 與 172.16.1.254 皆 0% loss、getent hosts www.tyai.com.tw 回 172.16.1.254 www.tyai.com.tw](/img/linux-22-rebuild-ping.png)

![115 健康檢查：findmnt / 為 btrfs rw、sudo dmesg | grep -ci 'I/O error' 為 0](/img/linux-23-health.png)
:::

115 重開機後實測結果：

- `hostname`：`Fedora-01`
- `ip -br link`：`lo` 與 `Eth0  UP  08:00:27:25:8a:75`
- `ip -br addr`：`Eth0  UP  139.223.1.100/24 ...`
- `ip route`：`default via 139.223.1.1 dev Eth0 proto static metric 20100` 及 `139.223.1.0/24 dev Eth0`
- `resolvectl dns`：`Link 2 (Eth0): 139.223.1.1`
- `ping -c 2 139.223.1.1`：2 received, 0% packet loss
- `ping -c 2 172.16.1.254`：2 received, 0% packet loss
- `getent hosts www.tyai.com.tw`：`172.16.1.254 www.tyai.com.tw`

### 2.3 Firefox 驗證 `https://www.tyai.com.tw`

在尚未把 Host-01 根 CA 加入信任之前，瀏覽器跳出憑證警告屬於正常現象（115 實測流程）：

1. 開啟 Firefox，在網址列輸入 `https://www.tyai.com.tw/` 按 Enter。
   - **2026-12-28 重測**：首次啟動 Firefox 會先顯示三個歡迎步驟（Import from previous browser → **Skip this step**、Personalize your Firefox → **Skip this step**、Sync your data → **Start browsing**），全部略過後才能輸入網址；上方若出現「Firefox automatically sends some data to Mozilla」提示列，可按右側 × 關閉。
2. 畫面先顯示 **Warning: Potential Security Risk Ahead**（因 `www.tyai.com.tw` 憑證由 Host-01 的 `TYAI-Root-CA` 企業根 CA 簽發，Fedora 尚未信任該根 CA）。

![Firefox 開 https://www.tyai.com.tw：Warning: Potential Security Risk Ahead（憑證尚未信任）](/img/linux-12-cert-warning.png)

3. 點選 **Advanced...**，下方會顯示 `Error code: SEC_ERROR_UNKNOWN_ISSUER`（115 實際畫面）；確認原因為簽發者未知後，點選 **Accept the Risk and Continue**。
   - **2026-12-28 重測**：1024×768 畫面下展開 Advanced 後需向下捲動才看得到 `Error code: SEC_ERROR_UNKNOWN_ISSUER` 與 **Accept the Risk and Continue** 按鈕。

![Firefox 進階憑證資訊：SEC_ERROR_UNKNOWN_ISSUER，按 Accept the Risk and Continue](/img/linux-13-cert-details.png)

4. 網頁成功載入，顯示藍字 `崗位號碼：01` 與 `選手姓名：王小明`；網址列暫時顯示 `Not Secure`（待第 4.8 節將 Host CA 加入信任並重開 Firefox 後即會消失）。

![Firefox 載入 https://www.tyai.com.tw 成功（115）：顯示崗位號碼 01 / 選手姓名 王小明](/img/linux-14-firefox-loaded.png)

::: tip 115 終端機交叉檢查
115 同步以 `curl -k -I --max-time 10 https://www.tyai.com.tw/` 確認回傳 `HTTP/2 200`（`-k` 用來略過尚未信任的憑證；不加 `-k` 則需待第 4.8 節匯入根 CA 後才會通過）。
:::

## 3. 建立 RD01–RD100（群組 RDGroup、shell /bin/bash）

先在 GNOME 的 Users 查看可設定的欄位，再用終端機建立 `RDGroup` 和 `RD01`–`RD100`。

### 3.1 先看 GNOME 設定 → 使用者能做什麼

1. 點選桌面右上角系統選單 → 齒輪 **Settings**。
2. 在左上角搜尋 **Users** → 點選 **Users**。
3. 按右上角 **Unlock…**，輸入 `labadmin` 的密碼 `Skills@2026`，再按 **Add User**。

![115 GNOME 設定 → 使用者：解鎖後顯示 labadmin，可按 Add User](/img/linux-18-users-settings.png)

![115 Add User 對話框：可選 Account Type、Full Name、Username，密碼可選首次登入設定或現在設定](/img/linux-19-add-user-dialog.png)

GUI 支援的功能：新增使用者、填寫 Full Name 與 Username、選擇 Account Type（Administrator 或 Standard，115 預設為 Administrator）、設定密碼方式（User sets password on first login 或 Set password now）、變更密碼、刪除帳號，以及設定自動登入與語言。

對照附表 B，圖形介面無法完成以下所有設定。請改用終端機建立帳號。

| 附表 B 要求 | GNOME 設定 → 使用者 |
| --- | --- |
| 使用者名稱 `RD01`～`RD100`（大寫） | 對話框下方提示 **Usernames can only include lower case letters, numbers, hyphens and underscores.**（2026-12-28 重測：欄位仍可輸入大寫 `RD01`；GUI 仍無群組與 shell 欄位，見下兩列） |
| 群組 `RDGroup` | 沒有建立群組，也沒有指定主要群組或附加群組的欄位 |
| Login Shell `/bin/bash` | 沒有 shell 設定欄位（只能以 `useradd -s` 指定） |
| 一次建立 100 個帳號 | 只能逐一手動按 Add User |

### 3.2 用終端機建立群組與 100 個帳號

先建立群組 `RDGroup`：

```bash
sudo groupadd RDGroup
```

::: warning 先執行 `sudo -v`，再貼上迴圈
若 sudo 快取已過期，或第一次執行 `sudo` 就在迴圈內，後續指令可能會被當成密碼（114 年實測）。請先單獨執行下列指令，完成密碼驗證。
:::

```bash
sudo -v
```

批次建立 100 個帳號（以下迴圈為一整段指令；`-m` 建立家目錄、`-g RDGroup` 指定主要群組、`-s /bin/bash` 設定登入 shell，密碼 `RD2026@` 依附表 B 規定）：

```bash
for i in $(seq 1 100); do
  n=$(printf "%02d" $i)
  sudo useradd -m -g RDGroup -s /bin/bash "RD$n"
  echo "RD$n:RD2026@" | sudo chpasswd
done
```

### 3.3 驗證

確認群組已建立：

```bash
getent group RDGroup
```

抽查單一帳號欄位（第 4 欄為主要群組 GID、第 6 欄為家目錄、第 7 欄為登入 shell）：

```bash
getent passwd RD01
```

```bash
getent passwd RD100
```

統計主要群組為 RDGroup 的帳號總數（`useradd -g` 設定的是 primary group，預期輸出 `100`）：

```bash
getent passwd | awk -F: '$4=='"$(getent group RDGroup | cut -d: -f3)"' {print $1}' | wc -l
```

以 `id RD50` 確認主要群組為 `RDGroup`，再用 `su - RD50` 實測密碼登入（輸入 `RD2026@`；登入成功後提示字元會變成 `RD50@Fedora-01`，測試完輸入 `exit` 返回）：

```bash
id RD50
```

```bash
su - RD50
```

115 實測輸出（見截圖 `linux-20`、`linux-24`）：

```text
RDGroup:x:1001:
RD01:x:1001:1001::/home/RD01:/bin/bash
RD100:x:1100:1001::/home/RD100:/bin/bash
100
uid=1050(RD50) gid=1001(RDGroup) groups=1001(RDGroup)
```

`su - RD50` 實測登入（輸入 `RD2026@`）：

```text
RD50@Fedora-01:~$ whoami
RD50
```

**實測結果核對**：
- `getent group RDGroup` → `RDGroup:x:1001:`（GID 1001）。
- `getent passwd RD01` → `RD01:x:1001:1001::/home/RD01:/bin/bash`；`getent passwd RD100` → `RD100:x:1100:1001::/home/RD100:/bin/bash`（GID 1001、家目錄 `/home/RD100`、shell `/bin/bash`）。
- 主要群組 gid 計數 → `100`；`id RD50` → `uid=1050(RD50) gid=1001(RDGroup) groups=1001(RDGroup)`。
- `su - RD50` 順利切換至 `RD50@Fedora-01:~$`，`whoami` 回傳 `RD50`，輸入 `exit` 返回 `labadmin`。

![115 Fedora-01 驗證：RDGroup:x:1001:、RD01／RD100 欄位、計數 100、id RD50](/img/linux-20-rd-users.png)

![115 Fedora-01：su - RD50 成功，提示字元 RD50@Fedora-01，whoami 回 RD50](/img/linux-24-rd50-su.png)

## 4. HTTPS 站台 `internal.tyai.com.tw`

在 Fedora-01 離線安裝 httpd／mod_ssl，向 Host-01 申請憑證，再為 `/var/www/linux` 設定 Basic Auth 和 `Require ip 172.16.1.220`。只有 WK-01 能以正確帳密瀏覽。115 於 2026-12-25 完成主要設定與驗證，結果見第 4.7 節。

### 4.1 離線安裝套件

115 實測 Fedora 43 Workstation Live 已內建 `httpd`、`httpd-tools` 和 `gnome-remote-desktop`。先確認是否已安裝 `mod_ssl`：

```bash
rpm -q mod_ssl
```

若列出 `mod_ssl` 版本，略過安裝指令。若顯示 `package mod_ssl is not installed`，依 [RPM 套件（二）離線](/guide/linux-rpm-offline) 第 1–6 節安裝並驗證，已做過的步驟可跳過。下方是離線章第 5 節在掛載套件庫後執行的指令，安裝一次即可。

115 實測的套件庫有相依衝突，需加上 `--allowerasing`。實測時另加了 `-y`，下方指令省略 `-y`，讓你先檢查交易摘要。若將移除桌面、網路、遠端桌面或其他必要套件，請輸入 `n` 停止。確認交易內容與 Fedora 金鑰無誤後，才在各自的提示輸入 `y`。

```bash
sudo dnf install --allowerasing --repofrompath=offline,/mnt/rpms --repo=offline --setopt=offline.gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-43-x86_64 mod_ssl
```

繼續設定 `httpd` 前，確認 **Wired** 已重新開啟，`Eth0` 已恢復 `139.223.1.100/24`。

憑證尚未備妥，先設定開機自動啟動，暫時不要啟動服務。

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

先建立站台目錄，再寫入首頁。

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

115 改採 Host-01 的 `http://172.16.1.254/certsrv` 網頁註冊，直接在 Firefox 完成 CA 下載與憑證申請（114 年的 `C:\certs` 共用資料夾搭配 `certreq` 做法收錄於下方折疊區塊）。私鑰與 CSR 仍在 Fedora-01 以 `openssl` 產生，私鑰不需離開本機。

1. 在 Fedora-01 產生私鑰與 CSR（SAN 僅需 `internal.tyai.com.tw`）：
```bash
sudo openssl req -new -newkey rsa:2048 -nodes -keyout /etc/pki/tls/private/internal.key -out /tmp/internal.csr -subj "/C=TW/O=TYAI/CN=internal.tyai.com.tw" -addext "subjectAltName=DNS:internal.tyai.com.tw"
```

2. 在 Fedora-01 開啟 Firefox 連至 `http://172.16.1.254/certsrv`。
   - **115 實測提醒**：Host-01 的 certsrv 會跳出瀏覽器登入視窗（非匿名），請輸入 `Administrator`／`Skills@2026`，Firefox 詢問是否儲存密碼時按 **Not now**。

3. 下載 CA 憑證：於首頁點選「下載 CA 憑證、憑證鏈結或 CRL」→ CA 憑證選取「目前 [TYAI-Root-CA]」→ 編碼方法選擇 **Base 64** → 點選「下載 CA 憑證」。Firefox 會將檔案下載為 `certnew.cer`（115 預設路徑為 `~/Downloads/certnew.cer`）。

![115 certsrv 下載 CA 憑證頁：CA 選目前 [TYAI-Root-CA]、編碼選 Base 64](/img/linux-25-certsrv-ca.png)

4. **用 Text Editor 複製 CSR，貼到 certsrv。**
   - 在「檔案」（Files）按 `Ctrl+L`，輸入 `/tmp/` 後按 Enter。若誤開憑證要求匯入視窗，按 **Close** 關閉。
   - 在「檔案」選取 `internal.csr` → 按右鍵（或 Shift+F10）→「Open With…」→ 選取「Text Editor」→「Open」（繁體中文介面約為「以其他應用程式開啟…」→「文字編輯器」）。Open With… 對話框（Choose an app to open internal.csr）清單需向下捲動才看得到 Text Editor。
   - 在 Text Editor 按 Ctrl+A 全選、Ctrl+C 複製（務必包含 `-----BEGIN CERTIFICATE REQUEST-----` 與 `-----END CERTIFICATE REQUEST-----` 兩行；115 實測貼至新文件確認剪貼簿內容完整）。
   - 切回 Firefox 的 certsrv 首頁，點選「要求憑證」→「進階憑證要求」→ 在「Base-64 編碼的憑證要求」欄位按 Ctrl+V 貼上 CSR。
   - 「憑證範本」下拉改選 **Web 伺服器**（預設值依 CA 已發布範本而定；115 停在「系統管理員」，2026-12-28 重測停在「使用者」）→ 捲到底部按「提交」。

![115 在「檔案」選取 internal.csr 後按 Enter，預設開啟的是憑證要求匯入視窗，不是文字編輯器](/img/linux-39-files-default-open.png)

![115 改用右鍵 Open With… → Text Editor 開啟 /tmp/internal.csr，內容含 BEGIN/END CERTIFICATE REQUEST 兩行](/img/linux-40-text-editor-csr.png)

![115 在 Text Editor 按 Ctrl+A、Ctrl+C 後貼到新文件，CSR 文字完整（確認剪貼簿可用）](/img/linux-41-csr-copy-paste.png)

![115 進階憑證要求：貼上 CSR、憑證範本選 Web 伺服器](/img/linux-27-certsrv-request.png)

5. **115 實測提醒**：第一次送出時，Firefox 曾顯示 `http://172.16.1.254/certsrv/certfnsh.asp` 連線逾時；點 Try Again 後跳出「Resend」確認，按 **Resend** 重送即出現「憑證已發出」。若前一次其實已簽發，可能產生重複要求，必要時可由首頁的「檢視擱置的憑證要求狀態」確認。

6. 在「憑證已發出」頁面選擇 **Base 64 編碼** → 點選「下載憑證」，Firefox 會將新檔案存成 `certnew(1).cer`（因先前已下載過同名的 CA 憑證 `certnew.cer`）。

![115 certsrv 憑證已發出頁（Base 64 編碼）](/img/linux-26-certsrv-issued.png)

7. 回到 Fedora-01 終端機，將憑證放進正式路徑並加入系統 CA 信任（115 下載的兩個 `.cer` 皆為 Base 64/PEM 文字格式）：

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

預期結果：Issuer 包含 `TYAI-Root-CA`、Subject 包含 `CN=internal.tyai.com.tw`、SAN 僅有 `DNS:internal.tyai.com.tw`（115 產生的 CSR 只放這個名稱）。若後續出現 `SSLCertificateFile: file '/etc/pki/tls/certs/internal.crt' does not exist or is empty`，代表上一步 `cp` 未成功或檔名不符（115 初次執行曾遇到此問題）。

::: details 選用的 114 方式（115 未重測）：Host-01 共用資料夾 `C:\certs` ＋ certreq
若改用此方式，完成第 4.3 節步驟 1 產生 CSR 後，先在 Fedora-01 執行下列指令，以免關機後遺失 `/tmp` 內的檔案：

```bash
sudo cp /tmp/internal.csr /var/tmp/internal.csr
```

確認複製成功後關閉 Fedora-01，在 Host-01 的 PowerShell 建立共用資料夾：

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
sudo cp /var/tmp/internal.csr /mnt/certs/internal.csr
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

回到 Fedora-01，將匯出的 DER 根憑證轉為 PEM：

```bash
sudo openssl x509 -inform DER -in /mnt/certs/ca.cer -out /etc/pki/tls/certs/ca.crt
```

檢查網站憑證的格式：

```bash
sudo file /mnt/certs/internal.cer
```

若為 PEM（以 `-----BEGIN CERTIFICATE-----` 開頭），直接複製：

```bash
sudo cp /mnt/certs/internal.cer /etc/pki/tls/certs/internal.crt
```

若為 DER，改用下列指令轉換：

```bash
sudo openssl x509 -inform DER -in /mnt/certs/internal.cer -out /etc/pki/tls/certs/internal.crt
```

回到第 4.3 節步驟 7，從 `sudo chmod 600` 開始設定私鑰權限、還原 SELinux 標籤並核對憑證，再依第 4.8 節匯入根憑證。
:::

::: warning 方式二：自簽憑證僅供除錯
正式評分要用 Host CA 簽發的憑證（第 6 項要求「檢查網頁憑證資訊正確」）。下列自簽指令只在你還沒有 CA 時暫時除錯用：

```bash
sudo openssl req -x509 -nodes -days 825 -newkey rsa:2048 -keyout /etc/pki/tls/private/internal.key -out /etc/pki/tls/certs/internal.crt -subj "/C=TW/O=TYAI/CN=internal.tyai.com.tw" -addext "subjectAltName=DNS:internal.tyai.com.tw"
```

自簽時虛擬主機裡的 `SSLCertificateChainFile` 要註解掉。
:::

### 4.4 建立基本驗證帳號 `root`

題目規定僅能由 WK-xx 使用 **root 帳戶**登入瀏覽。這裡使用 Apache Basic Auth，帳號設為 `root`、密碼沿用題目預設 `Skills@2026`：

```bash
sudo htpasswd -b -c /etc/httpd/.htpasswd root 'Skills@2026'
```

確認檔案已建立（內容應為 `root:$apr1$...` 雜湊值，而非明文）：

```bash
sudo cat /etc/httpd/.htpasswd
```

::: tip 為什麼用 `-b`
`htpasswd -c ... root` 不加 `-b` 會互動詢問兩次密碼，手動輸入兩次 `Skills@2026` 也可以；加上 `-b` 只是方便寫成單行，兩種寫法產生的 `.htpasswd` 效果完全相同（115 實測輸出 `Adding password for user root`）。
:::

### 4.5 虛擬主機設定（驗證＋來源 IP 限制）

將下列內容整段貼到終端機，建立 `/etc/httpd/conf.d/internal.conf`。

::: warning 兩個授權條件要放在同一個 `RequireAll` 區塊
若拆成兩個 `<Directory /var/www/linux>` 區塊，Apache 預設的 `AuthMerging` 為 `Off`，後者會覆蓋前者，導致帳密驗證失效（114 年實測）。
:::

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

套用 `/var/www/linux` 的 SELinux 標籤（預設規則已涵蓋此路徑，115 實測時另行套用）。

```bash
sudo semanage fcontext -a -t httpd_sys_content_t '/var/www/linux(/.*)?'
```

```bash
sudo restorecon -Rv /var/www/linux
```

`Require ip 172.16.1.220` 對應 WK-01 的 DHCP 保留位址，其他主機（包含 Fedora-01 本機、Host-01 與 NB-01）連線都會回傳 403。另外，`SSLCertificateChainFile` 在 Apache 2.4.8 後標示為過時，但 114 年實測仍可正常連線；由於用戶端信任的是根 CA，此檔實際是否被採用未另行驗證。

### 4.6 檢查設定、啟動、驗證

::: warning 首次啟動 httpd 後，再執行 `httpd -t`
`mod_ssl` 預設的 `/etc/httpd/conf.d/ssl.conf` 會讀取 `/etc/pki/tls/certs/localhost.crt`，而此檔是由 `httpd-init.service` 在 **httpd 首次啟動**時才自動產生。因此尚未啟動前直接執行 `httpd -t` 會跳出錯誤：

```text
AH00526: Syntax error on line 101 of /etc/httpd/conf.d/ssl.conf:
SSLCertificateFile: file '/etc/pki/tls/certs/localhost.crt' does not exist or is empty
```

請先執行 `sudo systemctl enable --now httpd` 讓服務啟動並產生 `localhost.crt`；接著再跑 `sudo httpd -t` 就會顯示 `Syntax OK`（前面若出現 `AH00558: Could not reliably determine the server's fully qualified domain name`，可忽略不影響功能）。

**115 實測常見的另一個 `httpd -t`／`systemctl restart httpd` 錯誤**：

```text
AH00526: Syntax error on line 6 of /etc/httpd/conf.d/internal.conf:
SSLCertificateFile: file '/etc/pki/tls/certs/internal.crt' does not exist or is empty
```

這表示前述的 `sudo cp .../certnew(1).cer /etc/pki/tls/certs/internal.crt` 沒有複製成功或檔名打錯；請先執行 `ls -l /etc/pki/tls/certs/internal.crt /etc/pki/tls/private/internal.key` 確認檔案無誤再重啟。

若重啟 `httpd` 時畫面暫停並出現 `soft lockup ... swapper`，請等系統恢復後執行 `sudo httpd -t`，再核對服務狀態。
:::

```bash
sudo systemctl enable --now httpd
```

```bash
sudo httpd -t
```

之後每次修改設定，都要重新啟動服務。

```bash
sudo systemctl restart httpd
```

確認監聽 80 與 443：

```bash
sudo ss -lntp | grep -E ':80|:443'
```

115 實測 `sudo httpd -t` 輸出 `Syntax OK`，`systemctl status httpd` 顯示 `Active: active (running)`。

![115 sudo httpd -t 顯示 Syntax OK](/img/linux-28-httpd-syntax-ok.png)

![115 systemctl status httpd 為 active (running)，curl -vk https://internal.tyai.com.tw/ 回 HTTP/1.1 403 Forbidden](/img/linux-29-httpd-active-curl.png)

### 4.7 驗證（依來源 IP 結果不同）

若 WK-01、NB-01 尚未加入網域或尚未信任根憑證，先測 Host-01 和 Fedora-01，再繼續第 4.8 節及第 5.1–5.5 節的 Fedora 設定。WK 的網站測試留到 [WK 章](/guide/wk) 第 8 節。NB 的網站測試和第 5.5 節步驟 6 的遠端連線測試留到[筆電章](/guide/notebook) 第 5、6 節。

測試 WK-01 時，請讓 WK-01 與 Fedora-01 同時開機。

| 從哪裡連 | 來源 IP | 預期結果 |
| --- | --- | --- |
| WK-01 `curl.exe -u root:Skills@2026 https://internal.tyai.com.tw/` | 172.16.1.220 | `200`（顯示網頁） |
| WK-01 不帶帳密 | 172.16.1.220 | `401` |
| WK-01 帶錯密碼 | 172.16.1.220 | `401` |
| Host-01（`139.223.1.1` 或 `172.16.1.254`） | 非 .220 | `403`（設計如此，TLS 驗證仍通過） |
| Fedora-01 本機（`139.223.1.100`） | 139.223.1.100 | `403` |
| NB-01（`139.223.1.200`） | 139.223.1.200 | `403`（「其他電腦無法瀏覽」；115 已在 NB-01 實測，不跳登入視窗） |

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

::: warning 看到 Fedora Webserver Test Page 時，先核對狀態碼
Fedora 43 的 `/etc/httpd/conf.d/welcome.conf` 會把 403 錯誤頁導向藍底的「Fedora Webserver Test Page」。用 curl 或 Page Info 確認 HTTP 狀態。`require ip 172.16.1.220` 會拒絕 Fedora-01 本機與 Host-01，**不要為了在本機看到網頁而放寬來源 IP 限制**。
:::

::: details Fedora-01 與 Host-01 實測（2026-12-24，另附 2026-12-28 重測結果）
- **Fedora-01 本機 403**：執行 `curl -vk https://internal.tyai.com.tw/` 顯示 `issuer=DC=tw, DC=com, DC=tyai, CN=TYAI-Root-CA`、`subject=C=TW, O=TYAI, CN=internal.tyai.com.tw`、`X509v3 Subject Alternative Name: DNS:internal.tyai.com.tw`，並回傳 `< HTTP/1.1 403 Forbidden`。也可以用 `openssl s_client -connect internal.tyai.com.tw:443 -servername internal.tyai.com.tw </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -ext subjectAltName` 一次檢視完整憑證資訊（截圖 `linux-30`）。
- **憑證信任修正**：初次不加 `-k` 執行 curl 時出現 `SSL certificate problem: self-signed certificate in certificate chain`，檢查發現 `/etc/pki/ca-trust/source/anchors/` 為空。補跑 4.8 的 `sudo cp ... anchors/tyai-root-ca.crt` 與 `sudo update-ca-trust` 後，`curl` 內網站台回傳 `http=403`、`www` 回傳 `www=200`（截圖 `linux-31`）。
- **Host-01 403**：以 Edge 開啟 `https://internal.tyai.com.tw/` 無憑證警告並顯示 Fedora Webserver Test Page（截圖 `linux-37`）；命令提示字元執行 `curl.exe -k -I https://internal.tyai.com.tw/` 回傳 `HTTP/1.1 403 Forbidden`（`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`、`Content-Length: 8484`；截圖 `linux-38`）。2026-12-28 重測：Host-01 第一次不加 `-k` 執行 `curl.exe https://internal.tyai.com.tw/ -o NUL -w "%{http_code}\n"` 曾出現 `curl: (52) Empty reply from server`（000），重試後即回 403（憑證驗證通過）。
:::

::: details WK-01 與 NB-01 實測（2026-12-25）
- **WK-01（115 實測）**：在 WK-01 與 Fedora-01 同時開機下，WK-01 以 Edge 開啟 `https://internal.tyai.com.tw` 無憑證警告並跳出 `Sign in to access this site`，輸入 `root`／`Skills@2026` 顯示 `/var/www/linux` 頁面（`internal.tyai.com.tw`／`Fedora · Fedora-01`）；Edge 預設首頁 `https://www.tyai.com.tw` 也正常顯示藍色 H3 頁面。在 WK-01 命令提示字元執行 `curl.exe -s -I` 測試結果：錯密碼 `root:WrongPass` 回 `HTTP/1.1 401 Unauthorized`、`root:Skills@2026` 回 `HTTP/1.1 200 OK`、無帳密回 `HTTP/1.1 401 Unauthorized`、`https://www.tyai.com.tw/` 回 `HTTP/1.1 200 OK`（截圖見 [WK 章](/guide/wk) `wk-23`～`wk-26`）。
- **NB-01（115 實測）**：NB-01 以 Edge 開啟 `https://internal.tyai.com.tw` 不跳登入視窗、無憑證警告，顯示 Fedora Webserver Test Page，憑證 Issued by `TYAI-Root-CA`；`curl.exe -s --head` 回 `HTTP/1.1 403 Forbidden`（見 [NB 章](/guide/notebook) 第 5 節 `nb-44`、`nb-45`）。
:::

![115 Fedora-01：openssl s_client 顯示 Issuer TYAI-Root-CA、SAN DNS:internal.tyai.com.tw，curl 回 403](/img/linux-30-cert-403.png)

![115 修正系統 CA 後：anchors 有 tyai-root-ca.crt，curl 內網回 http=403、www 回 www=200](/img/linux-31-system-trust.png)

### 4.8 讓 Fedora-01 與 Firefox 信任根 CA（瀏覽 www 與 internal 站台用）

先確認 anchors 目錄中有第 4.3 節從 certsrv 下載的 `certnew.cer` 所對應的根憑證。若漏了複製，目錄會是空的，curl 與系統程式就無法信任這張憑證。

```bash
sudo cp /etc/pki/tls/certs/ca.crt /etc/pki/ca-trust/source/anchors/tyai-root-ca.crt
```

```bash
sudo update-ca-trust
```

驗證系統信任（不加 `-k`；115 實測）：執行 `curl -s -o /dev/null -w "http=%{http_code}\n" https://internal.tyai.com.tw/` 應回傳 `http=403`，執行 `curl -s -o /dev/null -w "www=%{http_code}\n" https://www.tyai.com.tw/` 應回傳 `www=200`（見截圖 `linux-31`）。注意 `update-ca-trust` 執行成功不會印出文字且結束碼為 0；若看到 `Permission denied`，代表漏打 `sudo`。

**在 Firefox 確認根憑證**（115 實測，2026-12-28 重測）

1. 若執行 `update-ca-trust` 前已開啟 Firefox，先完全關閉再重開。重測時，重開後才看得到新的根 CA。
2. 開啟 Firefox → 選單 → Settings → Privacy & Security → 搜尋 `certificates` → **View Certificates…** → **Authorities**。
3. 找到 `TYAI-Root-CA`，確認 Security Device 欄顯示 **System Trust**（截圖 `linux-32`）。Fedora 43 的 Firefox 會讀取系統信任儲存庫。此時若按 **Import…** 再匯入 `certnew.cer`，會提示「This certificate is already installed as a certificate authority.」。

**若未自動同步系統信任**，請手動匯入。

1. 開啟 Firefox 右上角選單 → **Settings** → 左側點選 **Privacy & Security**。
2. 在 Find in Settings 輸入 `certificates` → 點選 **View Certificates…** → 切到 **Authorities** 分頁 → 點選 **Import…**。
3. 選擇 `~/Downloads/certnew.cer`（或 `/etc/pki/tls/certs/ca.crt`）→ 勾選 **Trust this CA to identify websites** → 按 OK。

**檢查站台憑證**（115 實測）

1. 在 Firefox 開啟 `https://internal.tyai.com.tw/` 時，網址列顯示鎖頭且沒有憑證警告；畫面呈現藍底 **Fedora Webserver Test Page**（ Fedora 的 `welcome.conf` 將 403 錯誤頁導向該測試頁，HTTP 狀態仍為 403）。
2. 按 **Ctrl+I** 開啟 Page Info → **Security** 分頁，可見 `Verified by: CN=TYAI-Root-CA,DC=tyai,DC=com,DC=tw`。
3. 按 **View Certificate** 開啟 `about:certificate` 新分頁，可核對 Subject（`C=TW, O=TYAI, CN=internal.tyai.com.tw`）、Issuer（`DC=tw, DC=com, DC=tyai, CN=TYAI-Root-CA`）與 Subject Alt Names（`DNS Name: internal.tyai.com.tw`）。

115 版 Firefox 直接點網址列鎖頭會先開 Protections 面板，而非舊版「連線安全 → 更多資訊」，因此改按 Ctrl+I 開啟 Page Info 檢視最方便。

![115 Firefox Authorities 分頁：TYAI-Root-CA 的 Security Device 為 System Trust](/img/linux-32-firefox-ca-trust.png)

![115 Firefox 開 https://internal.tyai.com.tw/：有鎖頭、無憑證警告，顯示 Fedora Webserver Test Page（HTTP 403 的錯誤文件）](/img/linux-33-firefox-internal.png)

![115 Firefox Page Info → Security：Verified by CN=TYAI-Root-CA,DC=tyai,DC=com,DC=tw](/img/linux-34-firefox-cert-issuer.png)

![115 Firefox View Certificate（about:certificate）：Subject 與 Issuer 為 internal.tyai.com.tw／TYAI-Root-CA](/img/linux-35-firefox-cert-subject.png)

![115 Firefox 憑證詳細資料：Subject Alt Names 為 DNS Name internal.tyai.com.tw（有效期限為核發日 2 年後；圖為 2026-12-24 至 2028-12-23 實測，2026-12-28 重播為 2026-12-28 至 2028-12-27）](/img/linux-36-firefox-cert-san.png)

![115 Host-01 Edge 開 https://internal.tyai.com.tw/：無憑證警告但顯示 Fedora Webserver Test Page（來源非 WK-01，HTTP 403）](/img/linux-37-host-edge.png)

![115 Host-01 命令提示字元 curl.exe -k -I https://internal.tyai.com.tw/ 回 HTTP/1.1 403 Forbidden](/img/linux-38-host-curl.png)

## 5. 遠端桌面（GNOME 內建 RDP，預設 3389 埠）

題目要求能由 NB-xx 以遠端桌面連線操控 Fedora-xx，不限制加密方式與連接埠。本指南直接採用 Fedora 43 Workstation 內建的 GNOME Remote Desktop 與預設 3389 埠（不需額外調整防火牆埠）；114 年實測改用 5555 埠同樣可行，只需透過 `set-port` 修改。

先用 Host-01 測試連線，再依第 5.5 節換憑證，從 NB-01 以 DNS 名稱連線。第 5.2 節的自簽憑證警告是換憑證前的畫面。

### 5.1 用 GNOME Settings → System → Remote Desktop 啟用（115 GUI 實測）

1. 開啟 **Settings** → 左側點選 **System** → **Remote Desktop**（也可直接在 Settings 搜尋 `remote` 後選取 System 分類）。
2. 切到 **Remote Login** 分頁。`Remote Login` 是系統服務，開機到登入畫面即可接受 RDP 連線。`Desktop Sharing` 用於分享已登入的使用者桌面。
3. 看到 **Some settings are locked** 橫幅時，按 **Unlock…** → 在 GNOME「Authentication Required」視窗輸入 `labadmin` 的密碼 `Skills@2026` → 按 **Authenticate**（或按 Enter）。
4. 開啟 **Remote Login** 開關，下方 How to Connect 會顯示 Hostname `Fedora-01` 與 Port `3389`（截圖 `linux-42`）。
5. 在 **Login Details** 點選 Username 右側鉛筆 → 輸入 `labadmin` → 按 Enter；再點選 Password 右側鉛筆 → 輸入 `Skills@2026` → 按 Enter，Password 欄會以圓點顯示（截圖 `linux-43`）。若途中系統自動鎖定而再次出現 **Some settings are locked**，請先按 Unlock… 解鎖再繼續編輯。
6. **重啟 `gnome-remote-desktop` 服務讓新帳密生效**：開啟 Fedora-01 終端機執行 `sudo systemctl restart gnome-remote-desktop`（輸入 `labadmin` 密碼 `Skills@2026`），或直接重新開機。
   - `systemctl status gnome-remote-desktop --no-pager | head -5` 應為 `active (running)`。
   - `sudo grdctl --system status` 應顯示 `Status: enabled`、`Port: 3389`、`TLS certificate/key` 指向 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/certificates/rdp-tls.*`，以及 `Username: (hidden)`、`Password: (hidden)`。
   - **若 mstsc 顯示「發生內部錯誤 0x4」**，請確認已重啟服務。115 實測在圖形介面修改帳密後，服務不會自動重新載入 `credentials.ini`，`journalctl -u gnome-remote-desktop` 會記錄 `[RDP] Credentials are not set, denying client`。

![115 GNOME Settings → System → Remote Desktop → Remote Login 開啟後顯示 Hostname Fedora-01、Port 3389](/img/linux-42-rdp-remote-login.png)

![115 Remote Login 的 Login Details 設定 Username labadmin、Password 已輸入（圓點）](/img/linux-43-rdp-login-details.png)

### 5.2 從 Windows（Host-01 代替 NB-01）以 mstsc 連線（115 實測）

1. 在 Host-01 開啟開始功能表搜尋 `mstsc`，啟動「遠端桌面連線」，於電腦(C) 輸入 `139.223.1.100` → 按連線(N)。
2. 出現 Windows 安全性「輸入您的認證」時，若預設停在網域帳號 `TYAI\Administrator`，請點選 **其他選擇** → **使用其他帳戶**，輸入使用者名稱 `labadmin` 與密碼 `Skills@2026`（視窗下方仍顯示網域 `TYAI`，115 實測可正常連線）→ 按確定。
   - **2026-12-28 重測**：Host-01 為中文輸入法，點擊使用者名稱欄位後需先按 `Shift` 切換為英數，否則輸入會停在中文組字而無法登入。
3. 跳出「**無法辨識遠端電腦的身分，您還要連線嗎？**」視窗，憑證名稱為 `GNOME`——這是 GNOME Remote Desktop 自動產生的自簽憑證，不受 Windows 信任，並非考場錯誤。按 **是(Y)** 繼續（可勾選「不要再問我是否要連線到這部電腦(D)」）。
   - 若已依 5.5 換成企業根 CA 簽發且 SAN 為 `internal.tyai.com.tw` 的憑證，用 DNS 名稱連線就不會出現這個警告；仍用 IP 連線則會改跳「名稱不符」警告，憑證簽發者顯示 `TYAI-Root-CA`（見 [NB 章](/guide/notebook) 第 6 節）。
4. GNOME 端會接著顯示「**Continue With Insecure Connection?**」（RDSTLS 提示），點選 **Continue**。
5. 成功進入 Fedora 的 GNOME 登入畫面（GDM），上方連線列顯示 `139.223.1.100`，使用者清單列出 `labadmin` 與 `RD01`–`RD100`（可用滑鼠滾輪捲動）。
6. 點選 `labadmin` → 輸入密碼 `Skills@2026` → 按 Enter（截圖 `linux-47`）。
   - 若出現「**Session Already Running**」，表示 `labadmin` 目前已有本機圖形工作階段尚未登出。你可以按 **Cancel** 回本機登出，或按 **Force Stop** 強制結束本機工作階段（注意未存檔資料會遺失）。115 實測遇到時選擇 Force Stop 後才得以同一個 `labadmin` 遠端登入；若本機停在 GDM 畫面或改用 `RD01` 等其他帳號登入，則不會看到此提示。
   - **115 實測**：第一次以 `labadmin` 遠端登入曾顯示 `Login Attempt Timed Out`（`Login took too long, please try again`），重試才進入 `Session Already Running`；按 **Force Stop** 後 mstsc 顯示「您的遠端桌面服務工作階段已經結束」並中斷，之後以 `labadmin` 重連出現「發生內部錯誤」。遇到此狀況可直接改用 `RD01` 遠端登入（見 5.3）或先由本機登出 `labadmin`。
   - 首次遠端登入時，若跳出 1–2 個 polkit「**Authentication Required**」（update metadata／update information about software）對話框，按 **Cancel**；若出現「Welcome to Fedora Linux 43 (Workstation Edition)」，按 **Skip**（115 的 RD01 與 labadmin 首次登入皆遇過）。
7. 進入 GNOME 桌面後開啟終端機，確認提示字元為 `labadmin@Fedora-01:~$`，執行 `whoami` 回傳 `labadmin`（截圖 `linux-50`）。

![115 Host-01 mstsc 連 139.223.1.100 跳出的自簽憑證警告（憑證名稱 GNOME），按 是(Y) 繼續](/img/linux-45-mstsc-cert-warning.png)

![115 mstsc 連入後顯示 Fedora GNOME 登入畫面（GDM），清單有 labadmin 與 RD01–RD100](/img/linux-46-rdp-gdm-login.png)

![115 mstsc 選 labadmin 後的密碼輸入畫面](/img/linux-47-rdp-labadmin-prompt.png)

![115 從 mstsc 以 labadmin 登入桌面，終端機 whoami 回 labadmin](/img/linux-50-rdp-labadmin-desktop.png)

### 5.3 遠端登入 RD 帳號（RD01／RD2026@）

若已進入 `labadmin` 桌面，先從 GNOME 右上角系統選單登出，再依第 5.2 節步驟 1–5 重新連線。Windows 認證仍填 `labadmin`，到 GDM 才選 `RD01`。

1. 在 GDM 使用者清單點選 `RD01`（帳號眾多，可使用滑鼠滾輪上下捲動尋找）。
2. 輸入密碼 `RD2026@` → 按 Enter（截圖 `linux-48`）。
3. 首次登入時依 5.2 第 6 點關閉 polkit 視窗（按 Cancel）與 Welcome 畫面（按 Skip）。進入桌面後開啟終端機，確認提示字元為 `RD01@Fedora-01:~$`，執行 `whoami` 回傳 `RD01`（截圖 `linux-49`）。
4. 實測確認 `RD01` 可正常透過 RDP 登入並操作桌面；其餘 RD02–RD100 未逐一遠端登入（帳號建立與屬性皆已於第 3 節驗證）。

![115 mstsc 選 RD01 後的密碼輸入畫面](/img/linux-48-rdp-rd01-prompt.png)

![115 以 RD01／RD2026@ 透過 RDP 登入桌面，whoami 回 RD01](/img/linux-49-rdp-rd01-desktop.png)

### 5.4 指令做法（選用）：grdctl 與檢查指令（115 實測）

::: details 指令做法：開啟系統 RDP、設定帳密與檢查
若仍在 `RD01` 的遠端桌面，請先登出，再回到 VirtualBox，以 `labadmin` 登入 Fedora-01 本機並開啟終端機。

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

**115 實測結果**：
- `sudo ss -lntp | grep 3389` 顯示 `gnome-remote-daemon` 正監聽 `*:3389`。
- `sudo firewall-cmd --list-all` 的 FedoraWorkstation 區域預設已放行 `ports: 1025-65535/udp 1025-65535/tcp`（涵蓋 3389），因此不需額外新增防火牆規則。
- `sudo grdctl --system status` 顯示 `Status: enabled`、`Port: 3389`、TLS 憑證為 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/certificates/rdp-tls.crt`（`subject=CN=GNOME`、自簽、效期至 2028-12-23），以及 `Username: (hidden)`、`Password: (hidden)`。**這是換憑證前的狀態**；2026-12-25 已依 5.5 改成 `/etc/pki/tls/certs/internal.crt`／`internal.key`，指紋由 `71:be:…:c8:f6` 變成 `ae:74:…:7a:7f`。
- 執行 `grdctl` 時印出 `Init TPM credentials failed because No TPM device found, using GKeyFile as fallback.`，這是虛擬機未配置 TPM 的正常訊息。**修改 GUI 或 `grdctl` 帳密後務必重啟 `gnome-remote-desktop`，否則舊服務仍會回報 `Credentials are not set`。**
:::

::: details 方式 B：xrdp（選配，未實測 115）
若要改用 xrdp，需離線安裝 `xrdp xorgxrdp xrdp-selinux` 與 X11 桌面（以套件名稱安裝 `xfce4-session xfwm4 xfdesktop Thunar xfce4-panel xfce4-settings xfce4-terminal`，離線 repo 沒有 comps 群組不能用 `@xfce-desktop`），再 `systemctl enable --now xrdp`。預設聽 3389，不用改埠。Fedora 43 Workstation 只有 Wayland，xrdp 需要另外裝 X11 桌面；114 年只測過套件下載與安裝，未完整登入驗證。
:::

### 5.5 把遠端桌面 TLS 憑證換成企業根 CA 簽發的 `internal.crt`（115 已在 Fedora-01 與 NB-01 實測）

測完 `RD01` 後，請從 GNOME 登出遠端桌面，回到 VirtualBox 的 Fedora-01，以 `labadmin` 登入本機並開啟終端機，再執行下列 `sudo` 指令及重啟服務。

**為什麼要換**：GNOME 遠端桌面第一次啟用時會自動產生自簽憑證（`CN=GNOME`），Windows 連線會跳「無法辨識遠端電腦的身分」。試題第 6 項要求企業根 CA 也要負責**遠端服務憑證**（第 8 項則只要求 NB-xx 可遠端桌面操控 Fedora-xx，加密方式不拘）。115 的做法是直接沿用第 4.3 節由 `TYAI-Root-CA` 簽發、SAN 為 `DNS:internal.tyai.com.tw` 的 `internal.crt` 與 `internal.key`（與 `internal` 網站同一張），換掉 `rdp-tls.crt/.key`。

**步驟 1：** 確認 `internal.crt` 的簽發者、SAN 與 Extended Key Usage（115 實測：Issuer `DC=tw, DC=com, DC=tyai, CN=TYAI-Root-CA`、Subject `C=TW, O=TYAI, CN=internal.tyai.com.tw`、`Not After: Dec 23 02:31:51 2028 GMT`（2026-12-28 重測為 `Dec 27 00:23:11 2028 GMT`，效期依簽發日而異）；`-text` 可見 `X509v3 Subject Alternative Name: DNS:internal.tyai.com.tw`、`X509v3 Extended Key Usage: TLS Web Server Authentication`，截圖 `nb-46`）。檔名與權限原為 `/etc/pki/tls/certs/internal.crt`（`root:root 0644`）、`/etc/pki/tls/private/internal.key`（`root 0600`）。

```bash
openssl x509 -in /etc/pki/tls/certs/internal.crt -noout -issuer -subject -enddate
```

```bash
openssl x509 -in /etc/pki/tls/certs/internal.crt -noout -text
```

**步驟 2：** 記錄更換前狀態：`sudo grdctl --system status` 顯示 `TLS certificate`／`TLS key` 指向 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/certificates/rdp-tls.crt`／`rdp-tls.key`，指紋 `71:be:…:c8:f6`（指紋依憑證而異；2026-12-28 重測自簽憑證為 `db:5d:7f:…`）。

```bash
sudo grdctl --system status
```

**步驟 3：** 以 `sudo grdctl --system rdp set-tls-cert` 與 `set-tls-key` 指定新憑證與私鑰。115 實測以 `sudo` 執行時**不會**跳出 GNOME 的 polkit **Authentication Required** 視窗（若不加 `sudo` 直接以 labadmin 執行 `grdctl --system ...`，實測會跳視窗要求 `labadmin` 密碼），兩個指令都只印出 `Init TPM credentials failed because No TPM device found, using GKeyFile as fallback.` 後正常回到提示字元。

```bash
sudo grdctl --system rdp set-tls-cert /etc/pki/tls/certs/internal.crt
```

```bash
sudo grdctl --system rdp set-tls-key /etc/pki/tls/private/internal.key
```

**步驟 4：** `internal.key` 原本是 `root:root 0600`，`gnome-remote-desktop` 服務使用者讀不到，要改成 `gnome-remote-desktop` 擁有（115 實測後 `ls -l` 顯示擁有者為 `gnome-remote-desktop gnome-remote-desktop`）。

```bash
sudo chown gnome-remote-desktop:gnome-remote-desktop /etc/pki/tls/private/internal.key
```

::: details 變更私鑰擁有者後，確認 HTTPS 與遠端桌面可同時使用（2026-12-27）
改成此擁有者後 `internal.key` 為 `gnome-remote-desktop:gnome-remote-desktop` 0600、SELinux 標籤 `unconfined_u:object_r:cert_t:s0`；`httpd` 重啟與重開機後皆為 `active`、`*:443` LISTEN、`ausearch -m avc -ts today` 無相符項目（no matches），本機以 `--cacert /etc/pki/tls/certs/ca.crt` 連 `https://internal.tyai.com.tw/` 得 403（非允許來源 IP 的預期結果），TLS 主體與簽發者正確，與 `gnome-remote-desktop`（`*:3389`）並存無衝突。
:::

**步驟 5：** 重啟服務讓新憑證生效，再確認 `*:3389` 仍在 LISTEN 且狀態顯示新路徑。

```bash
sudo systemctl restart gnome-remote-desktop
```

```bash
sudo ss -lntp | grep 3389
```

```bash
sudo grdctl --system status
```

::: details 重啟後的監聽狀態、憑證路徑與指紋（115 實測）
115 實測重啟後 `sudo ss -lntp | grep 3389` 顯示 `LISTEN 0 10 *:3389 *:* users:(("gnome-remote-de",pid=11258,fd=9))`（pid 每次重啟不同；截圖 `nb-47`），`sudo grdctl --system status` 顯示 `Status: enabled`、`Port: 3389`、`TLS certificate: /etc/pki/tls/certs/internal.crt`、`TLS key: /etc/pki/tls/private/internal.key`、`TLS fingerprint: ae:74:e6:39:55:eb:dd:5b:e4:ef:7f:42:71:92:b5:0b:f8:2c:cf:c7:0f:8:43:26:9b:a3:58:67:a3:7f:7a:7f`（指紋依憑證而異；2026-12-28 重測為 `d3:83:ed:83:0d:78:43:a9:a4:ec:52:c6:91:74:ae:d4:4e:56:97:28:66:c4:5a:42:4b:20:29:b0:67:ad:12:2c`）。
:::

**步驟 6（NB-01 連線驗證，115 實測）**

1. 在 NB-01（已由 GPO 信任根 CA）開啟「遠端桌面連線」，連至 `internal.tyai.com.tw:3389`。
2. Windows Security 輸入 GNOME Remote Login 的 NLA 帳密 `labadmin`／`Skills@2026` 後，**不再出現「無法辨識遠端電腦的身分」憑證警告**，直接進到 GNOME 的 **Continue With Insecure Connection?**（RDSTLS 提示，按 Continue）與 GDM。
3. 以 `RD01`／`RD2026@` 登入桌面，開終端機執行 `hostname` 回 `Fedora-01`。

若用 `mstsc /v:139.223.1.100:3389`，會出現 **Name mismatch** 警告（截圖 `nb-52`，要求 `139.223.1.100`、憑證名稱 `internal.tyai.com.tw`；Certificate errors：`The server name on the certificate is incorrect.`），View certificate 顯示 Issued by `TYAI-Root-CA`、有效期間 `12/24/2026 to 12/23/2028`，按 No 取消；正式以 DNS 名稱連線。完整 GUI 圖文步驟見 [NB 章](/guide/notebook) 第 6 節（截圖 `nb-48`–`nb-53`）。

::: details 指令做法（選用）：NB-01 端啟動與驗證
115 實測在 NB-01 的 `Win + R` 輸入：

```text
mstsc /v:internal.tyai.com.tw:3389
```

RDP 桌面終端機內執行：

```bash
hostname
```

回 `Fedora-01`。

:::

::: info 遠端登入時遇到黑畫面
- 以 `labadmin` 遠端登入時若本機已有 `labadmin` 圖形工作階段，GDM 會要求 **Force Stop**；115 在 NB-01 按 Force Stop 後遠端桌面停在黑畫面約 1 分鐘（原因未查明，推測與原工作階段收尾有關），改用 `RD01` 立即成功。
:::

::: details 115 實測：設定檔位置
`grdctl` 設定後原本 `/var/lib/gnome-remote-desktop/.local/share/gnome-remote-desktop/grd.conf` 已不在該路徑（實際設定存放位置未進一步追查，推測由 `grdctl`／D-Bus 管理）；服務重啟後仍正常監聽 3389 且以新憑證完成連線。
:::

## 6. 重開機後檢查（評分會重開機）

在 Fedora-01 執行 `sudo reboot`。重新登入後，在終端機依序核對以下項目。

::: tip 若 GDM 啟動時出現黑畫面
115 實測曾出現 watchdog soft lockup（CPU#0）。等待數分鐘後，按 `Ctrl+Alt+F2` 切到 tty2 文字主控台，以 `labadmin` 登入即可繼續檢查。
:::

**主機名稱為 `Fedora-01`**

```bash
hostname
```

**介面名稱為 `Eth0`，狀態為 UP**

```bash
ip -br link
```

**`Eth0` 的 IPv4 為 `139.223.1.100/24`**

```bash
ip -br addr show Eth0
```

**httpd 與 gnome-remote-desktop 都是 `active`**

```bash
systemctl is-active httpd gnome-remote-desktop
```

**兩個服務都是 `enabled`**

```bash
systemctl is-enabled httpd gnome-remote-desktop
```

**`*:443` 與 `*:3389` 都在 LISTEN**

```bash
sudo ss -lntp | grep -E ':443|:3389'
```

**RD 帳號共 `100` 個**

```bash
getent passwd | awk -F: '$4=='"$(getent group RDGroup | cut -d: -f3)"' {print $1}' | wc -l
```

**從 Host-01 複查（2026-12-25 實測）**

Host-01 以 `curl.exe -k -I https://internal.tyai.com.tw/` 取得 `HTTP/1.1 403 Forbidden`（`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`，截圖 `linux-51`）；Host-01「遠端桌面連線」重新連至 `139.223.1.100` 仍可進入 GNOME 登入畫面，並以 `RD01`／`RD2026@` 順利登入桌面（截圖 `linux-52`）。換憑證後若以 IP 連線，會先出現「名稱不符」警告，處理方式見下方重測紀錄。

::: details 2026-12-25 本機實測與 2026-12-28 重測結果
- **本機狀態**：`hostname` 為 `Fedora-01`、`ip -br addr show Eth0` 為 `Eth0 UP 139.223.1.100/24`（另含 link-local IPv6）、`systemctl is-active httpd gnome-remote-desktop` 皆為 `active`、`systemctl is-enabled` 皆為 `enabled`、`ss -lnt` 顯示 `*:443` 與 `*:3389` 均在 LISTEN（截圖 `linux-53`）。
- **2026-12-28 重測**：`hostname`、`ip -br link`、`ip -br addr show Eth0`、`systemctl is-active`（httpd／gnome-remote-desktop 皆 active）、`systemctl is-enabled`（皆 enabled）、`ss -lntp`（`*:443`、`*:3389` LISTEN）與 RD 帳號數（`100`）皆與 115 相同。
- 因已先完成 5.5，Host-01 以 IP `139.223.1.100` 重連會先跳「名稱不符」憑證警告（憑證名稱 `internal.tyai.com.tw`、簽發者 `TYAI-Root-CA`），按 **是(M)** → `Continue With Insecure Connection?` 按 **Continue** 後仍可進入 GDM；以「Not listed?」輸入 `RD01`／`RD2026@` 登入桌面，終端機提示字元為 `RD01@Fedora-01:~$`、`whoami` 回 `RD01`。Host-01 `curl.exe -k -I https://internal.tyai.com.tw/` 回 `HTTP/1.1 403 Forbidden`（`Server: Apache/2.4.69 (Fedora Linux) OpenSSL/3.5.1`、`Content-Length: 8484`）。
:::

![115 重開機後 Host-01 curl.exe -k -I https://internal.tyai.com.tw/ 回 HTTP/1.1 403 Forbidden（Fedora Apache 2.4.69）](/img/linux-51-reboot-host-curl-403.png)

![115 重開機後 Host-01 mstsc 重新連 139.223.1.100 仍可到達 Fedora GNOME 登入畫面](/img/linux-52-reboot-mstsc-login.png)

![115 重開機後 Fedora 終端機實測：Fedora-01、Eth0 139.223.1.100/24、httpd 與 gnome-remote-desktop active/enabled、443 與 3389 LISTEN](/img/linux-53-reboot-services.png)

## 7. 實測範圍摘要

115 實測結果如下。

- **安裝與網路**（第 1、2 節）：確認主機名稱、帳號密碼、`Eth0`、IPv4 與 DNS，重開機後設定仍保留。
- **RD 帳號**（第 3 節）：建立 100 個帳號，抽測 `su - RD50` 登入成功。
- **離線安裝**：將套件庫複製到 `D:\rpm-repo`，設為唯讀共用資料夾 `rpms`，在 Fedora 掛載至 `/mnt/rpms`。實測依[離線章](/guide/linux-rpm-offline) 第 5 節修正 `Curl error (37)` 後，成功安裝 `mod_ssl` 2.4.69。
- **HTTPS**（第 4 節）：WK-01 使用正確帳密回 200，未提供帳密或密碼錯誤回 401。Fedora-01、Host-01、NB-01 都回 403。
- **遠端桌面與重開機**（第 5、6 節）：換憑證後，NB-01 用 DNS 名稱連線沒有憑證警告。Fedora-01 重開後，Host-01 仍能連入並以 RD01 登入。

**114 年已實測事項（環境相同，僅供參考）**：Fedora 43 安裝、Initial Setup、`Eth0` 改名（`OriginalName=eth0`）、`nmcli` 靜態 IP、Lab 帳號批次建立、離線 `mod_ssl` 安裝、`/certsrv` 或 certreq 簽發憑證、Apache HTTPS 與 `htpasswd` + `Require ip`（403／200／401）、GNOME RDP 5555 與 `chrony`（115 已不需設定）。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 帳號 shell 是 `/bin/sh` | `useradd` 漏加 `-s` 參數 | 執行 `sudo usermod -s /bin/bash RD01` 修正 |
| HTTPS 連不上 | 防火牆未放行或 httpd 未啟動 | 依序執行 `sudo firewall-cmd --permanent --add-service=https`、`sudo firewall-cmd --reload`、`sudo systemctl enable --now httpd` |
| 出現憑證警告 | 使用自簽憑證或 SAN 名稱不符 | 改用 Host CA 簽發，並確認 SAN 與根 CA 皆已正確匯入 |
| 開 HTTPS 站台看到藍底 Fedora Webserver Test Page | Fedora 43 的 `welcome.conf` 將 403 錯誤頁導向測試頁；只要來源 IP 不是 172.16.1.220 就會回 403 | 用 `curl -vk` 確認 `HTTP/1.1 403 Forbidden`，切勿放寬 `Require ip` |
| 在「檔案」按 Ctrl+L 開 internal.csr 變成憑證要求匯入視窗 | `.csr` 預設關聯程式不是文字編輯器 | 對檔案按右鍵（或 Shift+F10）→ Open With… → Text Editor |
| 本機 curl 自己的站台回 403 | `Require ip` 僅允許 WK-01 的 172.16.1.220 | 屬正常設計，請改由 WK-01 測試 |
| `httpd -t` 報 `localhost.crt does not exist` | `httpd-init` 尚未於第一次啟動時建立檔案 | 先執行 `sudo systemctl enable --now httpd`，再執行 `sudo httpd -t` |
| 重開機後介面仍是 `enp0s3` | `.link` 檔的 `OriginalName` 誤填為 `enp0s3` | 改回 `OriginalName=eth0`，執行 `sudo dracut -f` 後重新開機 |
| `mstsc` 錯誤 `0x4`、日誌出現 `Credentials are not set` | 修改 Login Details 帳密後未重啟 `gnome-remote-desktop` 服務，仍套用舊設定（115 初次設定遇過） | 執行 `sudo systemctl restart gnome-remote-desktop`（或重新開機）後再連線 |
| `mstsc` 跳出「無法辨識遠端電腦的身分」、憑證名稱 `GNOME` | 尚未照 5.5 換憑證時，GNOME Remote Desktop 49 自動產生的自簽 TLS 憑證不受 Windows 信任；換成企業根 CA 的 `internal.crt` 後，以 DNS 名稱連線不再出現此警告 | 按 是(Y) 繼續（可勾選「不要再問我是否要連線到這部電腦」），或依 5.5 換憑證 |
| 換憑證後以 IP 連線仍跳憑證警告、Name mismatch | 憑證 SAN 只有 `DNS:internal.tyai.com.tw`，用 `139.223.1.100` 連線名稱不符 | 改用 `internal.tyai.com.tw:3389`；警告中的 View certificate 應顯示 Issued by `TYAI-Root-CA` |
| `mstsc` 連入後顯示 `Continue With Insecure Connection?` | GNOME RDP 以 TLS/RDSTLS 連線時的預設提示 | 點選 Continue 繼續 |
| GDM 登入 `labadmin` 時出現 `Session Already Running` | 同一個 `labadmin` 帳號已有本機圖形工作階段尚未登出 | 先回本機登出，或按 Force Stop 強制結束本機工作階段（未存程式會關閉）；也可改用 RD01 等帳號登入 |
| 首次以 RD01 遠端登入桌面時跳出 `Authentication Required`（update metadata／software）與 Welcome | 新帳號首次登入的 polkit 軟體更新權限提示與 GNOME 歡迎視窗 | polkit 視窗按 Cancel（1–2 次）；Welcome 視窗按 Skip |
| `update-ca-trust` 出現 Permission denied | 忘記加 `sudo` | 改執行 `sudo update-ca-trust` |
| 無法解析 `www.tyai.com.tw` | Fedora 的 DNS 未指向 Host-01 | 依第 2.1 節補設 DNS，選取裝置為 `Eth0` 的連線 |
| 無法連線 `www.tyai.com.tw`（172.16.1.254） | Host-01 未啟用 IPv4 路由或被防火牆擋下 | 詳見[系統基礎](/guide/system-basics) 步驟 5「用伺服器管理員安裝『路由』並開啟 IP 轉送」 |
