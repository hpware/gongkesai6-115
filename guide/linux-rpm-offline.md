# RPM 套件（二）離線：在考場安裝

::: info 本章對應
第 4、6、8 項的前置作業：考場沒有對外網路時，`dnf` 會因連不上映像站而失敗。本章示範如何將 [線上章](/guide/linux-rpm) 備好的套件庫交給 Fedora-01，並**完全離線**安裝 `mod_ssl` 等套件。

- **第 1–2 節**只用到 Host-01 與 VirtualBox 設定，可以先做。
- **第 3 節起**改在 Fedora-01 操作。請先依 [Fedora-01 章](/guide/linux) 第 1 節裝好 Fedora 43，並完成第 2 節的 `Eth0` 網路設定（介面名稱 `Eth0`、IP `139.223.1.100/24`），再回來繼續。
:::

> **115 實測**：使用 Host-01 檔案總管、VirtualBox 共用資料夾、GNOME 網路開關及 Fedora 終端機完成離線安裝。截圖以光碟機代替隨身碟，實體 USB 搬運未實測。

## 1. 把套件庫交給 Host-01

將隨身碟插入 Host-01，在檔案總管開啟「本機」。截圖中的 **CD 光碟機 (G:) RPMREPO** 是掛接後的範例，請依實際代號操作。

![115 Host-01 檔案總管：CD 光碟機 (G:) RPMREPO 的內容](/img/linux-rpm-offline-01-cd-g.png)

### 用檔案總管複製到 `D:\rpm-repo`

1. 開啟 `D:\`（磁碟區 VMachine），在空白處按右鍵 → 點選 **新增(W)** → **資料夾(F)**，命名為 `rpm-repo`。
2. 若隨身碟內是 `rpm-repo.iso`，對它按右鍵 → **掛接**，再開啟新增的光碟機。若帶的是 `rpm-repo` 資料夾，直接開啟該資料夾。
3. 看到多個 `.rpm` 檔與 `repodata` 資料夾後，按 `Ctrl+A` 全選、`Ctrl+C` 複製，到 `D:\rpm-repo` 按 `Ctrl+V` 貼上。完成後確認 `D:\rpm-repo\repodata\repomd.xml` 存在。截圖中的 518 項是舊套件庫的數量，請以自己的套件庫為準。

![115 複製完成：D:\rpm-repo 內有 518 個項目](/img/linux-rpm-offline-02-copied.png)

## 2. 在 VirtualBox GUI 建立唯讀共用資料夾 `rpms`

可在 Fedora-01 執行時設定共用資料夾，不必先關機：

1. 在 Host-01 的 VirtualBox 視窗，點選 **機器(M)** → **設定(S)**。
2. 左側點選 **共用資料夾**，再按右側綠色加號（加入共用）。
3. **資料夾路徑**填入 `D:\rpm-repo`，**資料夾名稱**填入 `rpms`（選好路徑後 VirtualBox 會自動填入 `rpm-repo`，請清空後改填 `rpms`），並勾選 **唯讀(R)**（考場只需讀取，避免 Fedora 誤改 Host 的檔案）。
4. 按 **確定** 回到設定視窗，確認清單已出現 `rpms` → `D:\rpm-repo` 且存取欄為「唯讀」，最後再按最外層的 **確定** 儲存設定。

![115 加入共用對話框：資料夾路徑 D:\rpm-repo、名稱 rpms、勾選唯讀](/img/linux-rpm-offline-03-share-dialog.png)

![115 設定視窗：共用資料夾清單顯示 rpms D:\rpm-repo 唯讀](/img/linux-rpm-offline-04-share-list.png)

::: warning 115 遇到的路徑欄陷阱
- **雙反斜線錯誤**：在資料夾路徑欄手動貼上或輸入時，若誤多出一個反斜線變成 `D:\\rpm-repo`，按確定會跳出 **VirtualBox - 錯誤：無法儲存設定**，詳細訊息為 `Shared folder path 'D:\\rpm-repo' is not absolute.`（`E_INVALIDARG (0x80070057)`）。建議直接從下拉選單點 **其它…** 選取資料夾，或刪掉多餘的反斜線，確認左側顯示資料夾圖示與單一 `D:\rpm-repo` 再按確定。從 **其它…** 開啟選取視窗時，請先切到 `D:\` 再點選 `rpm-repo` 資料夾；若已進入 `D:\rpm-repo` 直接按「選擇資料夾」會顯示「rpm-repo 路徑不存在」。
- **別漏按最外層「確定」**：實測曾因加入共用後漏按最外層「確定」而未存檔，直到重新加入並以 `VBoxManage showvminfo Fedora-01 --machinereadable` 確認清單有出現 shared folder 後，Fedora 端才順利掛載。
:::

## 3. 在 Fedora-01 掛載共用資料夾

::: tip 還沒裝 Fedora？
本節需要已安裝好的 Fedora-01，且已完成 [Fedora-01 章](/guide/linux) 第 2 節的 `Eth0` 網路設定（第 4 節與第 6 節會用 `Eth0` 確認關閉與恢復網路）。若尚未完成，請先回到該章設定。
:::

開啟 Fedora-01 終端機，依序執行：

```bash
sudo mkdir -p /mnt/rpms
```

```bash
sudo mount -t vboxsf rpms /mnt/rpms
```

確認 `/mnt/rpms` 下有 `.rpm` 檔與 `repodata/repomd.xml`：

```bash
ls /mnt/rpms/*.rpm | head
```

```bash
ls /mnt/rpms/repodata/repomd.xml
```

::: warning `mount: special device rpms does not exist`
出現這個訊息代表 VirtualBox 的共用資料夾設定尚未存檔（與 `lsmod | grep vboxsf` 是否載入或 `systemctl is-active vboxadd-service` 為 inactive 無關）。請回到 Host-01 的 VirtualBox 設定視窗，確認共用資料夾清單並按最外層的「確定」存檔後，再重跑 `mount -t vboxsf rpms /mnt/rpms` 即可成功。
:::

## 4. 關閉 GNOME 網路後再離線安裝

### 4.1 用 GNOME 右上角開關中斷網路

1. 點選 GNOME 桌面右上角系統列（電源/音量圖示），開啟快速設定。
2. 點選 **Wired** 按鈕將網路關閉（按鈕變灰、圖示顯示叉號）。
3. 在終端機確認網路已中斷：執行 `ip -br addr show Eth0` 應只剩 `UP`、沒有 IPv4 位址（此時 `nmcli networking` 仍顯示 enabled，但有線連線已停用；2026-12-24 實測 `nmcli -f DEVICE,STATE,CONNECTION device` 顯示 `Eth0 disconnected`、`lo connected (externally)`）。
4. 之後要恢復網路時，再開啟快速設定點選 **Wired**。
   - **實測結果**：若點選時展開 **Wired Connections** 子選單（內含 **Connect** 按鈕），請點選 Wired／Connect 讓按鈕恢復藍色後，以 `ip -br addr show Eth0` 確認即恢復 `139.223.1.100/24`。

![115 GNOME 快速設定：Wired 已關閉（灰色）](/img/linux-rpm-offline-05-network-off.png)

![115 關閉 Wired 後 ip -br addr show Eth0 只剩 UP、沒有 IP](/img/linux-rpm-offline-06-eth0-no-ip.png)

### 4.2 先檢查哪些套件已經在系統裡

```bash
rpm -q httpd mod_ssl httpd-tools gnome-remote-desktop
```

115 Fedora-01 實測輸出：

```text
httpd-2.4.64-3.fc43.x86_64
package mod_ssl is not installed
httpd-tools-2.4.64-3.fc43.x86_64
gnome-remote-desktop-49.1-1.fc43.x86_64
```

線上章下載清單中的其餘 6 個套件（`mod_http2`、`fedora-logos-httpd`、`apr-util`、`mailcap`、`openssl`、`policycoreutils-python-utils`）系統也已預裝：

```text
mod_http2-2.0.32-2.fc43.x86_64
fedora-logos-httpd-42.0.1-2.fc43.noarch
apr-util-1.6.3-24.fc43.x86_64
mailcap-2.1.54-9.fc43.noarch
openssl-3.5.1-2.fc43.x86_64
policycoreutils-python-utils-3.9-5.fc43.noarch
```

因此，115 真正需要離線安裝的是 **`mod_ssl`**（過程中會順帶把 httpd 等相依套件升級至套件庫版本）。由於 Workstation Live ISO 預裝的 `httpd-2.4.64-3.fc43` 與 `gnome-remote-desktop-49.1-1.fc43` 較 2026-12-12 的線上套件庫舊，所以安裝時會觸發升級。
- 截圖列出四個主要套件的查詢結果，其餘六個套件使用同一版 Live ISO 的實測資料，未逐一重查。

![115 安裝前 rpm -q httpd mod_ssl httpd-tools gnome-remote-desktop](/img/linux-rpm-offline-07-rpm-before.png)

## 5. 離線安裝 `mod_ssl`

確認第 3 節的套件庫已掛載到 `/mnt/rpms`。若遇到 `Curl error (37)`，請先依本節末的說明修正檔名。115 實測修正後使用的路徑為 `/tmp/rpm-repo`。

::: details 115 實測：未加 `--allowerasing` 時的相依衝突

115 實測輸出（`Failed to resolve the transaction:` 與 `conflicting requests`）：

```text
Problem: package pcre2-10.47-1.fc43.x86_64 from offline requires pcre2-syntax = 10.47-1.fc43, but none of the providers can be installed
- package httpd-core-2.4.69-1.fc43.x86_64 from offline requires libpcre2-8.so.0(PCRE2_10.47)(64bit), but none of the providers can be installed
- cannot install both pcre2-syntax-10.47-1.fc43.noarch from offline and pcre2-syntax-10.46-1.fc43.noarch from @System
- package mod_ssl-1:2.4.69-1.fc43.x86_64 from offline requires httpd-core = 2.4.69-1.fc43, but none of the providers can be installed
- installed package pcre2-utf16-10.46-1.fc43.x86_64 requires pcre2-syntax = 10.46-1.fc43, but none of the providers can be installed
- conflicting requests
```

![115：不加 --allowerasing 時 dnf 顯示 conflicting requests](/img/linux-rpm-offline-12-dnf-conflict.png)
:::

115 實測的套件庫有相依衝突，需加上 `--allowerasing`。實測時另加了 `-y`，下方指令省略 `-y`，讓你先檢查交易摘要。若將移除桌面、網路、遠端桌面或其他必要套件，請輸入 `n` 停止。確認交易內容與 Fedora 金鑰無誤後，才在各自的提示輸入 `y`。

```bash
sudo dnf install --allowerasing --repofrompath=offline,/mnt/rpms --repo=offline --setopt=offline.gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-43-x86_64 mod_ssl
```

115 實測的離線套件庫（`httpd-2.4.69`、`pcre2-10.47`）版本高於 Live ISO 預裝套件，交易摘要如下。實際項目依版本而異：

```text
Installing:  1 package
Upgrading:   7 packages
Replacing:   7 packages
Removing:   23 packages
Total size of inbound packages is 2 MiB. Need to download 2 MiB.
After this operation, 160 MiB will be freed (install 6 MiB, remove 166 MiB).
```

若出現 `Importing OpenPGP key 0x31645531`、`Is this ok [y/N]:`，直接按 Enter 會接受預設值 N，可能出現 `Transaction failed: Signature verification failed.`。請重新執行並確認金鑰來源後再同意匯入。

115 實測完成 40/40 步驟後顯示 `Complete!`：

![115：加 -y --allowerasing 的離線交易 40/40 Complete!](/img/linux-rpm-offline-13-dnf-complete.png)

::: details 若出現 Curl error (37)：repodata 長檔名被截短
直接以 `/mnt/rpms` 執行 `--repofrompath=offline,/mnt/rpms` 時，dnf 讀取 `repomd.xml`（3.0 KiB）會成功，但在讀取 primary metadata 時失敗：

```text
>>> Curl error (37): Could not read a file:// file for file:///mnt/rpms/repodata/2dd8a3da77cc76e7b3ed350e187d5d98487e7dbdb4082cde0e32350e24123.zst
```

**原因**：`repomd.xml` 參照的是長檔名 `repodata/2dd8...24123c7e-primary.xml.zst`，但 ISO 內的 `repodata` 檔案被截短為約 64 字元的 `2dd8...24123.zst`。可用 `ls -l /mnt/rpms/repodata` 核對。若能重新準備媒體，請依[線上章](/guide/linux-rpm) 第 2 節製作保留長檔名的 ISO 或直接複製資料夾。若改用下方暫存連結，重開機後須重新掛載並重建連結。

**處置方式**：在 Fedora 本機建立 `/tmp/rpm-repo`，以符號連結指向唯讀的 `/mnt/rpms`，並依 `repomd.xml` 的長檔名建立 repodata 連結（不必複製 663 MB 的 RPM）：

```bash
mkdir -p /tmp/rpm-repo/repodata
```

```bash
ln -s /mnt/rpms/*.rpm /tmp/rpm-repo/
```

```bash
cp /mnt/rpms/repodata/repomd.xml /tmp/rpm-repo/repodata/
```

```bash
cd /mnt/rpms/repodata && for f in *.zst *.bz2; do s=${f%.*}; ln -s /mnt/rpms/repodata/$f /tmp/rpm-repo/$(grep -o 'repodata/[^"]*' repomd.xml | grep $s); done
```

確認 `/tmp/rpm-repo/repodata` 內有 `repomd.xml` 和它參照的長檔名連結（115 實測有 6 個連結）。

修正後，把上面安裝指令的 `/mnt/rpms` 換成 `/tmp/rpm-repo` 再執行。
:::

## 6. 安裝後驗證與收尾

依序執行以下四行指令確認安裝結果：

```bash
rpm -q httpd mod_ssl httpd-tools openssl gnome-remote-desktop
```

```bash
/usr/sbin/httpd -v
```

```bash
command -v htpasswd
```

```bash
rpm -qa | grep -E '^httpd|^mod_ssl' | sort
```

115 實測輸出：

```text
httpd-2.4.69-1.fc43.x86_64
httpd-tools-2.4.69-1.fc43.x86_64
mod_ssl-2.4.69-1.fc43.x86_64
openssl-3.5.1-2.fc43.x86_64
gnome-remote-desktop-49.1-1.fc43.x86_64
Server version: Apache/2.4.69 (Fedora Linux)
Server built:   Oct  1 2026 00:00:00
/usr/bin/htpasswd
httpd-2.4.69-1.fc43.x86_64
httpd-core-2.4.69-1.fc43.x86_64
httpd-filesystem-2.4.69-1.fc43.noarch
httpd-tools-2.4.69-1.fc43.x86_64
mod_ssl-2.4.69-1.fc43.x86_64
```

**驗證重點**：
- `rpm -q mod_ssl` 為 `mod_ssl-2.4.69-1.fc43.x86_64`、`httpd -v` 顯示 Apache/2.4.69、`command -v htpasswd` 回傳 `/usr/bin/htpasswd`。
- `rpm -qa | grep -E '^httpd|^mod_ssl' | sort` 每個套件皆只有單一版本、沒有重複殘留。`openssl`（3.5.1-2.fc43）與 `gnome-remote-desktop`（49.1-1.fc43）不在這次 `mod_ssl` 的相依升級清單中，維持 Live ISO 原版本。
- 對照安裝前（關閉網路時）的 `rpm -q httpd mod_ssl httpd-tools gnome-remote-desktop` 輸出：`httpd-2.4.64-3.fc43.x86_64`、`package mod_ssl is not installed`、`httpd-tools-2.4.64-3.fc43.x86_64`、`gnome-remote-desktop-49.1-1.fc43.x86_64`（見截圖 `linux-rpm-offline-07-rpm-before.png`）。

![115：rpm -q、httpd -v、command -v htpasswd、rpm -qa 無重複版本](/img/linux-rpm-offline-14-rpm-verified.png)

::: details 若 btrfs 出現 I/O error 並轉為唯讀
請停止安裝，依第 7 節檢查磁碟。115 實測交易中斷後，`httpd` 與 `httpd-tools` 的 2.4.64 和 2.4.69 版本同時存在。即使 `btrfs scrub` 一度顯示 `no errors`，仍可能再發生 `write barrier I/O failure`。改用新的 60 GB 虛擬硬碟並勾選 **使用主機 I/O 快取** 重裝後，交易與驗證均成功。

![115：btrfs I/O error 後 remount 唯讀](/img/linux-rpm-offline-08-btrfs-ro.png)

![115：findmnt rw、btrfs device stats 全 0、scrub no errors](/img/linux-rpm-offline-09-scrub-clean.png)

![115：rpm -q 顯示 httpd／httpd-tools 新舊並存](/img/linux-rpm-offline-10-rpm-dup.png)

![115：RPM 修復前 /dev/sda3 write barrier I/O failure forced readonly](/img/linux-rpm-offline-11-btrfs-ro-again.png)
:::

收尾步驟：

1. 開啟 GNOME 右上角快速設定 → 重新點亮 **Wired**（115 實測按鈕變回藍色，`ip -br addr show Eth0` 恢復 `139.223.1.100/24`）。
2. 確認已完整複製套件庫，且沒有程式正在使用安裝媒體，再退出光碟映像檔或安全移除隨身碟。

## 7. 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 找不到套件庫 | 媒體代號不同或 ISO 尚未掛接 | 在檔案總管開啟「本機」，依實際代號找到套件庫。若只看到 ISO，先按右鍵選 **掛接** |
| VirtualBox 報錯 `Shared folder path ... is not absolute` | 路徑欄誤輸入 `D:\\rpm-repo` 雙反斜線，或設定未存檔 | 改回單一反斜線並按最外層「確定」；可用 `showvminfo` 確認 |
| `mount: /mnt/rpms: special device rpms does not exist` | 共用資料夾未成功存進虛擬機設定 | 回到 VirtualBox 設定重新加入共用並按「確定」存檔 |
| `Curl error (37): Could not read a file:// file` | ISO 內的 repodata 長檔名被截短 | 加 `-joliet-long` 重製 ISO 或改用 USB 複製；或依第 5 節在本機建立符號連結修正 |
| `Problem: conflicting requests` | 離線套件庫的版本比系統預裝版本新 | 加上 `--allowerasing`（先檢視交易摘要再確認） |
| `Signature verification failed` | 匯入金鑰提示誤按預設的 N | 重新執行，確認交易內容與 Fedora 金鑰無誤後輸入 `y` |
| `error: can't create transaction lock on .../.rpm.lock (Success)` 且 `rm` 回 `Read-only file system` | btrfs 裝置 barrier I/O failure 導致核心將 `/` 強制 remount 成唯讀 | 檢查 `sudo dmesg \| grep -i btrfs` 與 `findmnt /`；立即停止交易並備份或重建 VM 磁碟，切勿在唯讀狀態下修補 RPM |
| GNOME Wired 關閉後，`nmcli networking` 仍顯示 enabled | `nmcli networking` 是全域網路總開關，停用單一有線裝置不會改變它 | 改用 `ip -br addr show Eth0` 確認已無 IP；恢復時再點 Wired（若出現 Wired Connections 子選單再按 Connect），確認 IP 回到 `139.223.1.100/24` |
