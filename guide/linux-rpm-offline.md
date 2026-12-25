# RPM 套件（二）離線：在考場安裝

::: info 本章對應
第 4、6、8 項的前置作業：考場沒有對外網路時，`dnf` 會因連不上映像站而失敗。本章示範如何將 [線上章](/guide/linux-rpm) 備好的套件庫交給 Fedora-01，並**完全離線**安裝 `mod_ssl` 等套件。
:::

> **115 狀態：已用 115 實驗室重做（2026-12-23；2026-12-24 以新 60 GB VDI 重建 Fedora-01 後完整重測成功）。**
> 本章全程以「人坐在考場機器前」的操作為主線，依序透過 Host-01 檔案總管、VirtualBox 設定視窗、GNOME 網路開關與 Fedora 終端機完成，未使用 ssh/scp。由於實驗室的 Host-01 是 Proxmox VM 125，ISO 是透過 Proxmox API 掛到 VM 125 的空光碟槽；考場的 Host-01 為實體機，請改以 USB 隨身碟帶入套件庫（見第 1 節），若使用光碟則透過 VirtualBox 儲存裝置或實體光碟機掛載，後續步驟完全相同。
>
> **2026-12-24 重建後實測結果：** 使用新 VDI 搭配 VirtualBox「使用主機 I/O 快取」（Fedora-01 記憶體 3072 MB、VM 125 記憶體 12 GB）後，依本章步驟在 GNOME 關閉 Wired 網路（`Eth0` 只剩 `UP`、無 IPv4），以 `/tmp/rpm-repo` 符號連結修正 ISO 長檔名問題；先不加 `--allowerasing` 確認出現 `conflicting requests`，再改加 `-y --allowerasing`，交易 40/40 順利完成並顯示 `Complete!`。驗證結果：`httpd -v` 為 Apache/2.4.69、`/usr/bin/htpasswd` 存在、`rpm -q mod_ssl` 為 2.4.69，且 `rpm -qa | grep -E '^httpd|^mod_ssl'` 無重複版本；之後從 GNOME 重新開啟 Wired，`Eth0` 即恢復 `139.223.1.100/24`。先前 2026-12-23/24 在舊 VDI 遇到的 btrfs I/O error 屬於實驗室 RAM 不足與慢速磁碟的環境問題，紀錄保留於下方折疊區塊供參考，考場實體機不會遇到。

## 1. 把套件庫交給 Host-01

在考場只要把準備好的 USB 隨身碟插上 Host-01，並在檔案總管開啟即可。本指南的實驗機是虛擬機、沒有實體 USB 孔，因此先將同一份套件庫包成光碟映像（標籤 `RPMREPO`）掛到 Host-01 光碟機代替 USB；以下步驟看到的「CD 光碟機 (G:)」，在考場就對應你的 USB 隨身碟。

- 掛載後在 Host-01 檔案總管按 F5 重新整理，左側會出現 **CD 光碟機 (G:) RPMREPO**，內含 518 個項目（517 個 RPM 與 `repodata` 資料夾）。

![115 Host-01 檔案總管：CD 光碟機 (G:) RPMREPO 的內容](/img/linux-rpm-offline-01-cd-g.png)

### 用檔案總管複製到 `D:\rpm-repo`

1. 開啟 `D:\`（磁碟區 VMachine），在空白處按右鍵 → 點選 **新增(W)** → **資料夾(F)**，命名為 `rpm-repo`。
2. 切回 **CD 光碟機 (G:) RPMREPO**，按 Ctrl+A 全選，再按 Ctrl+C 複製。
3. 開啟 `D:\rpm-repo`，按 Ctrl+V 貼上，等待「正在將 … 項目從 CD 光碟機 (G:) RPMREPO 複製到 rpm-repo」完成，確認資料夾內共有 518 個項目。

![115 複製完成：D:\rpm-repo 內有 518 個項目](/img/linux-rpm-offline-02-copied.png)

## 2. 在 VirtualBox GUI 建立唯讀共用資料夾 `rpms`

Fedora-01 執行中就可以設定共用資料夾，不需先關機：

1. 在 Host-01 的 VirtualBox 視窗，點選 **機器(M)** → **設定(S)**。
2. 左側點選 **共用資料夾**，再按右側綠色加號（加入共用）。
3. **資料夾路徑**填入 `D:\rpm-repo`，**資料夾名稱**填入 `rpms`，並勾選 **唯讀(R)**（考場只需讀取，避免 Fedora 誤改 Host 的檔案）。
4. 按 **確定** 回到設定視窗，確認清單已出現 `rpms` → `D:\rpm-repo` 且存取欄為「唯讀」，最後再按最外層的 **確定** 儲存設定。

![115 加入共用對話框：資料夾路徑 D:\rpm-repo、名稱 rpms、勾選唯讀](/img/linux-rpm-offline-03-share-dialog.png)

![115 設定視窗：共用資料夾清單顯示 rpms D:\rpm-repo 唯讀](/img/linux-rpm-offline-04-share-list.png)

::: warning 115 遇到的路徑欄陷阱
- **雙反斜線錯誤**：在資料夾路徑欄手動貼上或輸入時，若誤多出一個反斜線變成 `D:\\rpm-repo`，按確定會跳出 **VirtualBox - 錯誤：無法儲存設定**，詳細訊息為 `Shared folder path 'D:\\rpm-repo' is not absolute.`（`E_INVALIDARG (0x80070057)`）。建議直接從下拉選單點 **其它…** 選取資料夾，或刪掉多餘的反斜線，確認左側顯示資料夾圖示與單一 `D:\rpm-repo` 再按確定。
- **別漏按最外層「確定」**：實測曾因加入共用後漏按最外層「確定」而未存檔，直到重新加入並以 `VBoxManage showvminfo Fedora-01 --machinereadable` 確認清單有出現 shared folder 後，Fedora 端才順利掛載。
:::

## 3. 在 Fedora-01 掛載共用資料夾

開啟 Fedora-01 終端機（2026-12-24 重建後以桌面 GNOME 終端機 Ptyxis 操作；115 舊 VDI 曾以 TTY2 文字終端機操作，指令完全相同）：

```bash
sudo mkdir -p /mnt/rpms
```

```bash
sudo mount -t vboxsf rpms /mnt/rpms
```

確認掛載成功並能看到套件（517 個 RPM 加上 `repodata`，共 518 項）：

```bash
ls /mnt/rpms | head
```

```bash
ls /mnt/rpms | wc -l
```

::: warning `mount: special device rpms does not exist`
出現這個訊息代表 VirtualBox 的共用資料夾設定尚未存檔（與 `lsmod | grep vboxsf` 是否載入或 `systemctl is-active vboxadd-service` 為 inactive 無關）。請回到 Host-01 的 VirtualBox 設定視窗，確認共用資料夾清單並按最外層的「確定」存檔後，再重跑 `mount -t vboxsf rpms /mnt/rpms` 即可成功。
:::

## 4. 關閉 GNOME 網路後再離線安裝

### 4.1 用 GNOME 右上角開關中斷網路

1. 點選 GNOME 桌面右上角系統列（電源/音量圖示），開啟快速設定。
2. 點選 **Wired** 按鈕將網路關閉（按鈕變灰、圖示顯示叉號；2026-12-24 重建後重測相同）。
3. 在終端機確認網路已中斷：執行 `ip -br addr show Eth0` 應只剩 `UP`、沒有 IPv4 位址（此時 `nmcli networking` 仍顯示 enabled，但有線連線已停用；2026-12-24 實測 `nmcli -f DEVICE,STATE,CONNECTION device` 顯示 `Eth0 disconnected`、`lo connected (externally)`）。
4. 之後要恢復網路時，再開啟快速設定點選 **Wired**。
   - **實測結果**：2026-12-24 重建後點選時曾展開 **Wired Connections** 子選單（內含 **Connect** 按鈕），點選 Wired／Connect 讓按鈕恢復藍色後，以 `ip -br addr show Eth0` 確認即恢復 `139.223.1.100/24`。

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
- **實測註記**：2026-12-24 新 VDI 安裝前重查主要 4 個套件的結果與上述相同（見截圖 `linux-rpm-offline-07-rpm-before.png`）；其餘 6 個套件版本則沿用 2026-12-23 同一 Live ISO 舊 VDI 的查詢結果，未再逐一重查。

![115 安裝前 rpm -q httpd mod_ssl httpd-tools gnome-remote-desktop](/img/linux-rpm-offline-07-rpm-before.png)

## 5. 離線安裝 `mod_ssl`


套件庫已在第 3 節掛載到 `/mnt/rpms`。（115 實驗室的套件庫 ISO 有長檔名截短問題，當時改用 `/tmp/rpm-repo` 代替 `/mnt/rpms` 執行下列指令，輸出相同；見本節最後的「若出現 Curl error (37)」。）

若先不加 `--allowerasing` 測試安裝（2026-12-23 舊 VDI 與 2026-12-24 新 VDI 皆測出相同結果 `conflicting requests`）：

```bash
sudo dnf install --repofrompath=offline,/mnt/rpms --repo=offline --setopt=offline.gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-43-x86_64 mod_ssl
```

115 實測輸出（`Failed to resolve the transaction:` 與 `conflicting requests`）：

```text
Problem: package pcre2-10.47-1.fc43.x86_64 from offline requires pcre2-syntax = 10.47-1.fc43, but none of the providers can be installed
- package httpd-core-2.4.69-1.fc43.x86_64 from offline requires libpcre2-8.so.0(PCRE2_10.47)(64bit), but none of the providers can be installed
- cannot install both pcre2-syntax-10.47-1.fc43.noarch from offline and pcre2-syntax-10.46-1.fc43.noarch from @System
- package mod_ssl-1:2.4.69-1.fc43.x86_64 from offline requires httpd-core = 2.4.69-1.fc43, but none of the providers can be installed
- installed package pcre2-utf16-10.46-1.fc43.x86_64 requires pcre2-syntax = 10.46-1.fc43, but none of the providers can be installed
- conflicting requests
```

![115 新 VDI：不加 --allowerasing 時 dnf 顯示 conflicting requests（2026-12-24）](/img/linux-rpm-offline-12-dnf-conflict.png)

因此必須加上 `--allowerasing` 讓 dnf 替換衝突套件；115 重建後實際執行時也加上了 `-y`（先前在文字終端機匯入金鑰時曾誤按預設 N 導致 Signature verification failed，加 `-y` 最保險；在 GNOME 終端機操作時，也可不加 `-y` 互動回答 `y`）：

```bash
sudo dnf install -y --allowerasing --repofrompath=offline,/mnt/rpms --repo=offline --setopt=offline.gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-43-x86_64 mod_ssl
```

因為離線套件庫為 2026-12-12 更新版（`httpd-2.4.69`、`pcre2-10.47`），版本高於 Live ISO 預設套件，dnf 會執行以下交易：

```text
Installing:  1 package
Upgrading:   7 packages
Replacing:   7 packages
Removing:   23 packages
Total size of inbound packages is 2 MiB. Need to download 2 MiB.
After this operation, 160 MiB will be freed (install 6 MiB, remove 166 MiB).
```

若在文字終端機以互動模式執行，dnf 會詢問是否匯入 Fedora 金鑰（畫面顯示 `Importing OpenPGP key 0x31645531`、`Is this ok [y/N]:`），請務必輸入 `y`（或預先加 `-y`）。若直接按 Enter 接受預設 N，會出現 `Transaction failed: Signature verification failed.`（115 實驗室第一次在文字終端機因最底行被遮住而誤按預設值，改加 `-y` 重跑後即完成）。

- **實測結果**：2026-12-24 重建後，此交易順利跑完 40/40 步驟並顯示 `Complete!`：

![115 新 VDI：加 -y --allowerasing 的離線交易 40/40 Complete!（2026-12-24）](/img/linux-rpm-offline-13-dnf-complete.png)

::: details 若出現 Curl error (37)：repodata 長檔名被截短（115 實驗室遇到）
直接以 `/mnt/rpms` 執行 `--repofrompath=offline,/mnt/rpms` 時，dnf 讀取 `repomd.xml`（3.0 KiB）會成功，但在讀取 primary metadata 時失敗：

```text
>>> Curl error (37): Could not read a file:// file for file:///mnt/rpms/repodata/2dd8a3da77cc76e7b3ed350e187d5d98487e7dbdb4082cde0e32350e24123.zst
```

**原因**：`repomd.xml` 參照的是長檔名 `repodata/2dd8...24123c7e-primary.xml.zst`，但 ISO 內的 `repodata` 檔案被截短為約 64 字元的 `2dd8...24123.zst`。這是 115 實驗室以 ISO 搬運既有套件庫產生的問題；若在考場依 [線上章](/guide/linux-rpm) 第 2 節加上 `xorriso -joliet-long` 製作，或直接以方法 B 複製到 USB 隨身碟（FAT32／exFAT／NTFS 可保留長檔名），就不會遇到。注意重建系統後 `/tmp` 為空，遇到相同問題時需重做一次下方連結（以 `ls -l /mnt/rpms/repodata` 可看到被截短的檔名）。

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

完成後，`/tmp/rpm-repo/repodata` 內應有 7 個檔案（`repomd.xml` 加上 6 個長檔名連結）。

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

2026-12-24 重建新 VDI 後的實測輸出（截圖 `linux-rpm-offline-14-rpm-verified.png`）：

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

![115 新 VDI：rpm -q、httpd -v、command -v htpasswd、rpm -qa 無重複版本（2026-12-24）](/img/linux-rpm-offline-14-rpm-verified.png)

::: details 實驗室先前失敗紀錄（lab-only，已由重建新 VDI 解決）
2026-12-23/24 在舊 VDI 實測時，因實驗室 VM 125 記憶體不足（8 GB 環境下分配 5120 MB 給 Fedora-01）加上慢速磁碟，引發 btrfs I/O error 並強制轉為唯讀，導致離線交易中斷、殘留新舊 RPM 並存（`httpd-2.4.64` + `2.4.69`、`httpd-tools` 同），當時 `/usr/sbin/httpd -v` 與 `command -v htpasswd` 未完成。2026-12-24 改以新 60 GB VDI 搭配 VirtualBox「使用主機 I/O 快取」重裝 Fedora-01（正常使用 3072 MB、VM 125 12 GB）後，交易與驗證皆一次成功。以下保留當時截圖供排錯參考，考場正常磁碟不會遇到此問題。

![115 舊 VDI：btrfs I/O error 後 remount 唯讀（lab-only 環境問題）](/img/linux-rpm-offline-08-btrfs-ro.png)

![115 舊 VDI：findmnt rw、btrfs device stats 全 0、scrub no errors（lab-only）](/img/linux-rpm-offline-09-scrub-clean.png)

![115 舊 VDI：rpm -q 顯示 httpd／httpd-tools 新舊並存（lab-only）](/img/linux-rpm-offline-10-rpm-dup.png)

![115 舊 VDI：RPM 修復前 /dev/sda3 write barrier I/O failure forced readonly（lab-only）](/img/linux-rpm-offline-11-btrfs-ro-again.png)
:::

收尾步驟：

1. 開啟 GNOME 右上角快速設定 → 重新點亮 **Wired**（115 重建後實測按鈕變回藍色，`ip -br addr show Eth0` 恢復 `139.223.1.100/24`）。
2. 若在 Proxmox 實驗室環境操作，完成後以 Proxmox API 卸除 VM 125 的 SATA1 光碟：`sata1=none,media=cdrom`，並將開機順序還原為 `boot=order=sata0;ide2`（115 實驗室加掛光碟時，Proxmox 會自動把開機順序改為 `order=ide2;sata0;ide0;sata1;ide1`，收尾需還原；2026-12-24 重建後 VM 125 已維持 `sata1=none`、`ide0=Fedora Live ISO`、`ide2=Win11 ISO`、`boot=order=sata0;ide2`，不需再卸除）。

## 7. 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| Host-01 只看到空的光碟機 G: | Proxmox IDE 不支援熱插拔，導致 ISO 未載入 | 改掛到 SATA 空槽（如 SATA1），並在檔案總管按 F5 重新整理 |
| VirtualBox 報錯 `Shared folder path ... is not absolute` | 路徑欄誤輸入 `D:\\rpm-repo` 雙反斜線，或設定未存檔 | 改回單一反斜線並按最外層「確定」；可用 `showvminfo` 確認 |
| `mount: /mnt/rpms: special device rpms does not exist` | 共用資料夾未成功存進虛擬機設定 | 回到 VirtualBox 設定重新加入共用並按「確定」存檔 |
| `Curl error (37): Could not read a file:// file` | ISO 內的 repodata 長檔名被截短（115 實驗室以既有 ISO 搬運時遇到；考場用 USB 或 `-joliet-long` ISO 不會遇到） | 加 `-joliet-long` 重製 ISO 或改用 USB 複製；或依第 5 節在本機建立符號連結修正 |
| `Problem: conflicting requests` | 離線套件庫的版本比系統預裝版本新 | 加上 `--allowerasing`（先檢視交易摘要再確認） |
| `Signature verification failed` | 匯入金鑰提示誤按預設的 N | 重新執行並輸入 `y`（或加上 `-y`） |
| `error: can't create transaction lock on .../.rpm.lock (Success)` 且 `rm` 回 `Read-only file system` | btrfs 裝置 barrier I/O failure 導致核心將 `/` 強制 remount 成唯讀（115 舊 VDI lab-only；重建新 VDI 並開啟主機 I/O 快取後未再發生） | 檢查 `dmesg \| grep -i btrfs` 與 `findmnt /`；立即停止交易並備份或重建 VM 磁碟（115 以新 VDI +「使用主機 I/O 快取」重測成功），切勿在唯讀狀態下修補 RPM |
| GNOME Wired 關閉後，`nmcli networking` 仍顯示 enabled | `nmcli networking` 是全域網路總開關，停用單一有線裝置不會改變它 | 改用 `ip -br addr show Eth0` 確認已無 IP；恢復時再點 Wired（若出現 Wired Connections 子選單再按 Connect），確認 IP 回到 `139.223.1.100/24` |
