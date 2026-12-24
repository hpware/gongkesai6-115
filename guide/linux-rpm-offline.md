# RPM 套件（二）離線：在考場安裝

::: info 本章對應
第 4、6、8 項的前置作業：考場沒有對外網路時，`dnf` 連不到映像站。用 [線上章](/guide/linux-rpm) 備好的套件庫交給 Fedora-01，**完全離線**安裝 `mod_ssl` 等套件。
:::

> **115 狀態：已用 115 實驗室重做（2026-12-23；2026-12-24 以新 60 GB VDI 重建 Fedora-01 後完整重測成功）。** 本章主線是「人坐在考場機器前」的操作：Host-01 的檔案總管、VirtualBox 設定視窗、GNOME 網路開關與 Fedora 終端機；115 實驗室沒有使用 ssh/scp。實驗室裡 Host-01 本身是 Proxmox VM 125，所以把 ISO 掛到 Host-01 的動作是透過 Proxmox API 掛在 VM 125 的空光碟槽；考場上 Host-01 是實體機，套件庫用 USB 隨身碟帶入（見第 1 節）；若要用光碟，改用 VirtualBox 儲存裝置或實體光碟機即可，後續步驟相同。
>
> **2026-12-24 重建後結果：** 新 VDI 搭配 VirtualBox「使用主機 I/O 快取」、Fedora-01 3072 MB、VM 125 12 GB 後，依本章步驟在 GNOME 關閉 Wired 網路（`Eth0` 只剩 `UP` 無 IPv4）、以 `/tmp/rpm-repo` 符號連結修正 ISO 長檔名問題、先不加 `--allowerasing` 確認出現 `conflicting requests`，再加 `-y --allowerasing` 交易 40/40 完成 `Complete!`。`httpd -v` 為 Apache/2.4.69、`/usr/bin/htpasswd` 存在、`rpm -q mod_ssl` 為 2.4.69，`rpm -qa | grep -E '^httpd|^mod_ssl'` 無重複版本；之後由 GNOME 重新開啟 Wired，`Eth0` 恢復 `139.223.1.100/24`。先前 2026-12-23/24 舊 VDI 的 btrfs I/O error 是實驗室 RAM 不足與慢碟造成的環境問題，紀錄保留在本章下方折疊區塊供排解參考，考場實體機不會遇到這種情況。

## 1. 把套件庫交給 Host-01

考場上是把準備好的 USB 隨身碟插到 Host-01，在檔案總管開啟它。本指南的實驗機是虛擬機，沒有實體 USB 孔，所以把同一份套件庫做成光碟映像（標籤 `RPMREPO`）掛到 Host-01 的光碟機代替 USB；下面看到的「CD 光碟機 (G:)」在考場上就是你的 USB 隨身碟。

- 掛上後在 Host-01 的檔案總管按 F5 重新整理，左側出現 **CD 光碟機 (G:) RPMREPO**，共 518 個項目（517 個 RPM 與 `repodata` 資料夾）。

![115 Host-01 檔案總管：CD 光碟機 (G:) RPMREPO 的內容](/img/linux-rpm-offline-01-cd-g.png)

### 用檔案總管複製到 `D:\rpm-repo`

1. 在 `D:\`（磁碟區 VMachine）空白處按右鍵 → **新增(W)** → **資料夾(F)**，輸入 `rpm-repo`。
2. 回到 **CD 光碟機 (G:) RPMREPO**，按 Ctrl+A 全選，按 Ctrl+C 複製。
3. 進入 `D:\rpm-repo`，按 Ctrl+V 貼上；等待「正在將 … 項目從 CD 光碟機 (G:) RPMREPO 複製到 rpm-repo」完成，資料夾共有 518 個項目。

![115 複製完成：D:\rpm-repo 內有 518 個項目](/img/linux-rpm-offline-02-copied.png)

## 2. 在 VirtualBox GUI 建立唯讀共用資料夾 `rpms`

Fedora-01 可在執行中設定共用資料夾，不必關機：

1. 在 Host-01 的 VirtualBox 視窗，選 **機器(M)** → **設定(S)**。
2. 左側選 **共用資料夾**，按右側綠色加號（加入共用）。
3. **資料夾路徑**填入 `D:\rpm-repo`；**資料夾名稱**填入 `rpms`；勾選 **唯讀(R)**（考場只需讀取，避免 Fedora 改動 Host 的檔案）。
4. 按 **確定** 回到設定視窗，清單應出現 `rpms` → `D:\rpm-repo`、存取欄「唯讀」；再按 **確定** 儲存設定。

![115 加入共用對話框：資料夾路徑 D:\rpm-repo、名稱 rpms、勾選唯讀](/img/linux-rpm-offline-03-share-dialog.png)

![115 設定視窗：共用資料夾清單顯示 rpms D:\rpm-repo 唯讀](/img/linux-rpm-offline-04-share-list.png)

::: warning 115 遇到的路徑欄陷阱
在 GUI 的資料夾路徑欄貼上或輸入時，實驗室自動輸入曾產生 `D:\\rpm-repo`（兩個反斜線），按確定會跳 **VirtualBox - 錯誤：無法儲存設定**，詳細資料為 `Shared folder path 'D:\\rpm-repo' is not absolute.`（`E_INVALIDARG (0x80070057)`）。用下拉選 **其它…** 的資料夾選擇器，或把路徑欄多出的那個反斜線刪掉，確認欄位左側出現資料夾圖示與單一 `D:\rpm-repo` 再按確定即可。另外 115 第一次加入後未按到最外層「確定」，設定沒有寫入；後來重新加入並確認 `VBoxManage showvminfo Fedora-01 --machinereadable` 有出現 shared folder 後，Fedora 內才掛載成功。
:::

## 3. 在 Fedora-01 掛載共用資料夾

在 Fedora-01 開啟終端機（2026-12-24 重建後以桌面 GNOME 終端機 Ptyxis 操作；115 第一次在舊 VDI 曾用 TTY2 文字終端機，指令相同）：

```bash
sudo mkdir -p /mnt/rpms
```

```bash
sudo mount -t vboxsf rpms /mnt/rpms
```

確認看得到套件（517 個 RPM 加上 `repodata`，共 518 項）：

```bash
ls /mnt/rpms | head
```

```bash
ls /mnt/rpms | wc -l
```

::: warning `mount: special device rpms does not exist`
115 第一次加入共用資料夾時設定視窗其實沒有存檔，Fedora 端就出現這個錯誤；`lsmod | grep vboxsf` 已載入、`systemctl is-active vboxadd-service` 為 inactive 都不是原因。回 Host-01 設定視窗重新確認清單並按最外層「確定」後，同一個 `mount -t vboxsf rpms /mnt/rpms` 就成功了。
:::

## 4. 關閉 GNOME 網路後再離線安裝

### 4.1 用 GNOME 右上角開關中斷網路

1. 點 GNOME 桌面右上角系統列（電源/音量圖示）開啟快速設定。
2. 點選 **Wired** 按鈕將它關閉（按鈕變灰色、圖示出現叉號；2026-12-24 重建後重測相同）。
3. 在終端機確認網路已中斷：`ip -br addr show Eth0` 只剩 `UP`、沒有 IPv4 位址（`nmcli networking` 仍為 enabled，但 Wired 連線已停用；2026-12-24 重建後實測 `nmcli -f DEVICE,STATE,CONNECTION device` 顯示 `Eth0 disconnected`、`lo connected (externally)`）。
4. 要恢復網路時再開快速設定點 **Wired**；115 重建後曾出現 **Wired Connections** 子選單（含 **Connect** 按鈕），再點 Wired／Connect 直到按鈕變回藍色，並以 `ip -br addr show Eth0` 確認恢復 `139.223.1.100/24`（2026-12-24 實測恢復成功）。

![115 GNOME 快速設定：Wired 已關閉（灰色）](/img/linux-rpm-offline-05-network-off.png)

![115 關閉 Wired 後 ip -br addr show Eth0 只剩 UP、沒有 IP](/img/linux-rpm-offline-06-eth0-no-ip.png)

### 4.2 先檢查哪些套件已經在系統裡

```bash
rpm -q httpd mod_ssl httpd-tools gnome-remote-desktop
```

115 Fedora-01 實際輸出：

```text
httpd-2.4.64-3.fc43.x86_64
package mod_ssl is not installed
httpd-tools-2.4.64-3.fc43.x86_64
gnome-remote-desktop-49.1-1.fc43.x86_64
```

再查其餘 6 個線上章下載清單的套件（`mod_http2`、`fedora-logos-httpd`、`apr-util`、`mailcap`、`openssl`、`policycoreutils-python-utils`）也都已安裝：

```text
mod_http2-2.0.32-2.fc43.x86_64
fedora-logos-httpd-42.0.1-2.fc43.noarch
apr-util-1.6.3-24.fc43.x86_64
mailcap-2.1.54-9.fc43.noarch
openssl-3.5.1-2.fc43.x86_64
policycoreutils-python-utils-3.9-5.fc43.noarch
```

所以 115 真正要離線安裝的是 **`mod_ssl`**（會把 httpd 等一併升級到套件庫版本）。注意 Workstation Live ISO 附的是 `httpd-2.4.64-3.fc43`、`gnome-remote-desktop-49.1-1.fc43`，比 2026-12-12 的線上套件庫舊。2026-12-24 新 VDI 安裝前重查上面主要 4 個套件，輸出相同（截圖 `linux-rpm-offline-07-rpm-before.png`）；其餘 6 個套件版本沿自 2026-12-23 同一 Live ISO 舊 VDI 的實測，未在新 VDI 安裝前逐一重查。

![115 安裝前 rpm -q httpd mod_ssl httpd-tools gnome-remote-desktop](/img/linux-rpm-offline-07-rpm-before.png)

## 5. 離線安裝 `mod_ssl`

::: danger 115 實驗室實際踩到：`RPMREPO` ISO 的 repodata 長檔名被截短
直接用 `/mnt/rpms` 執行 `--repofrompath=offline,/mnt/rpms` 時，dnf 下載 `repomd.xml`（3.0 KiB）成功，接著讀 primary metadata 就失敗：

```text
>>> Curl error (37): Could not read a file:// file for file:///mnt/rpms/repodata/2dd8a3da77cc76e7b3ed350e187d5d98487e7dbdb4082cde0e32350e24123.zst
```

原因是 `repomd.xml` 內參照的檔名是 `repodata/2dd8...24123c7e-primary.xml.zst`（長檔名），但 ISO 內的 `repodata` 檔案被截成 64 字元左右的 `2dd8...24123.zst`。**這是 115 實驗室把先前備妥的套件庫以 ISO 搬運時產生的問題**：考場依 [線上章](/guide/linux-rpm) 第 2 節用 `xorriso -joliet-long` 製作，或用章節的方法 B 把資料夾直接複製到 USB 隨身碟（FAT32／exFAT／NTFS 正常保留長檔名），就不會有這個問題；115 重建新 VDI 後再次遇到同樣的截短，依下面符號連結步驟修正後 dnf 就讀得到（新系統 `/tmp` 是空的，必須重做一次）。`ls -l /mnt/rpms/repodata` 只看到截短的檔名。處置：在 Fedora 本機建立 `/tmp/rpm-repo`，把 RPM 與 repodata 以符號連結指向唯讀的 `/mnt/rpms`，並依 `repomd.xml` 的長檔名建立 repodata 連結（不用複製 663 MB 的 RPM）。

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

建立好後 `/tmp/rpm-repo/repodata` 有 7 個檔名（`repomd.xml` 加上 6 個長檔名連結）。
:::

若你的 ISO 長檔名正常，把下面指令的 `/tmp/rpm-repo` 換成 `/mnt/rpms` 即可。

先不加 `--allowerasing` 試一次（115 在 2026-12-23 舊 VDI 與 2026-12-24 重建新 VDI 都得到同樣的 `conflicting requests`）：

```bash
sudo dnf install --repofrompath=offline,/tmp/rpm-repo --repo=offline --setopt=offline.gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-43-x86_64 mod_ssl
```

115 實際輸出（`Failed to resolve the transaction:` 與 `conflicting requests`）：

```text
Problem: package pcre2-10.47-1.fc43.x86_64 from offline requires pcre2-syntax = 10.47-1.fc43, but none of the providers can be installed
- package httpd-core-2.4.69-1.fc43.x86_64 from offline requires libpcre2-8.so.0(PCRE2_10.47)(64bit), but none of the providers can be installed
- cannot install both pcre2-syntax-10.47-1.fc43.noarch from offline and pcre2-syntax-10.46-1.fc43.noarch from @System
- package mod_ssl-1:2.4.69-1.fc43.x86_64 from offline requires httpd-core = 2.4.69-1.fc43, but none of the providers can be installed
- installed package pcre2-utf16-10.46-1.fc43.x86_64 requires pcre2-syntax = 10.46-1.fc43, but none of the providers can be installed
- conflicting requests
```

![115 新 VDI：不加 --allowerasing 時 dnf 顯示 conflicting requests（2026-12-24）](/img/linux-rpm-offline-12-dnf-conflict.png)

所以照本章規則加上 `--allowerasing`；115 重建後實際執行的指令加上 `-y`（先前在文字終端機曾因金鑰匯入提示按到預設 N，導致 Signature verification failed，加 `-y` 最保險；在 GNOME 終端機也可不加 `-y` 互動回答 `y`）：

```bash
sudo dnf install -y --allowerasing --repofrompath=offline,/tmp/rpm-repo --repo=offline --setopt=offline.gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-fedora-43-x86_64 mod_ssl
```

離線套件庫是 2026-12-12 的更新版（`httpd-2.4.69`、`pcre2-10.47`），比 Live ISO 裝好的版本新，dnf 需要替換舊套件。交易摘要：

```text
Installing:  1 package
Upgrading:   7 packages
Replacing:   7 packages
Removing:   23 packages
Total size of inbound packages is 2 MiB. Need to download 2 MiB.
After this operation, 160 MiB will be freed (install 6 MiB, remove 166 MiB).
```

若在文字終端機操作，dnf 還會問是否匯入 Fedora 金鑰（畫面上為 `Importing OpenPGP key 0x31645531`、`Is this ok [y/N]:`）；要回答 `y`（或加 `-y`），若按 Enter 接受預設 N 會得到 `Transaction failed: Signature verification failed.`（115 實驗室第一次在文字終端機因看不到最底行而按到預設值，重跑加 `-y` 才完成）。

2026-12-24 重建後這筆交易實際跑完 40/40 步驟並顯示 `Complete!`：

![115 新 VDI：加 -y --allowerasing 的離線交易 40/40 Complete!（2026-12-24）](/img/linux-rpm-offline-13-dnf-complete.png)

## 6. 安裝後驗證與收尾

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

2026-12-24 重建新 VDI 後的實際輸出（截圖 `linux-rpm-offline-14-rpm-verified.png`）：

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

- `rpm -q mod_ssl` 為 `mod_ssl-2.4.69-1.fc43.x86_64`；`httpd -v` 顯示 Apache/2.4.69；`command -v htpasswd` 為 `/usr/bin/htpasswd`。
- `rpm -qa | grep -E '^httpd|^mod_ssl' | sort` 每個套件只有一個版本，無重複版本。`openssl`（3.5.1-2.fc43）與 `gnome-remote-desktop`（49.1-1.fc43）不在這次 `mod_ssl` 的相依升級清單中，維持 Live ISO 版本。
- 安裝前（網路關閉時）`rpm -q httpd mod_ssl httpd-tools gnome-remote-desktop` 實際輸出為 `httpd-2.4.64-3.fc43.x86_64`、`package mod_ssl is not installed`、`httpd-tools-2.4.64-3.fc43.x86_64`、`gnome-remote-desktop-49.1-1.fc43.x86_64`（截圖 `linux-rpm-offline-07-rpm-before.png`）。

![115 新 VDI：rpm -q、httpd -v、command -v htpasswd、rpm -qa 無重複版本（2026-12-24）](/img/linux-rpm-offline-14-rpm-verified.png)

::: details 實驗室先前失敗紀錄（lab-only，已由重建新 VDI 解決）
舊 VDI 在 2026-12-23/24 因實驗室 VM 125 記憶體不足（8 GB 下 Fedora-01 給了 5120 MB）與慢碟發生 btrfs I/O error 轉唯讀，離線交易中斷留下新舊 RPM 並存（`httpd-2.4.64` + `2.4.69`、`httpd-tools` 同）；當時 `/usr/sbin/httpd -v` 與 `command -v htpasswd` 未完成。2026-12-24 以新 60 GB VDI 搭配 VirtualBox「使用主機 I/O 快取」重裝 Fedora-01（3072 MB 正常使用、VM 125 12 GB）後，上述交易與驗證一次完成；舊紀錄截圖保留如下供排解參考，考場正常磁碟不應遇到。

![115 舊 VDI：btrfs I/O error 後 remount 唯讀（lab-only 環境問題）](/img/linux-rpm-offline-08-btrfs-ro.png)

![115 舊 VDI：findmnt rw、btrfs device stats 全 0、scrub no errors（lab-only）](/img/linux-rpm-offline-09-scrub-clean.png)

![115 舊 VDI：rpm -q 顯示 httpd／httpd-tools 新舊並存（lab-only）](/img/linux-rpm-offline-10-rpm-dup.png)

![115 舊 VDI：RPM 修復前 /dev/sda3 write barrier I/O failure forced readonly（lab-only）](/img/linux-rpm-offline-11-btrfs-ro-again.png)
:::

收尾：

1. GNOME 右上角快速設定 → **Wired** 開啟（115 重建後實測按鈕恢復藍色，`ip -br addr show Eth0` 回到 `139.223.1.100/24`）。
2. Host-01 完成後，用 Proxmox API 把 VM 125 的 SATA1 卸除：`sata1=none,media=cdrom`，並把開機順序還原為 `boot=order=sata0;ide2`（115 實驗室加掛光碟後 Proxmox 自動把開機順序改成 `order=ide2;sata0;ide0;sata1;ide1`，收尾已還原；2026-12-24 重建後 VM 125 光碟設定即為 `sata1=none`、`ide0=Fedora Live ISO`、`ide2=Win11 ISO`、`boot=order=sata0;ide2`，不需再卸除）。

## 7. 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| Host-01 看得到空的光碟機 G: | Proxmox IDE 熱插不支援，ISO 沒出現 | 改掛到 SATA 空槽（如 SATA1），檔案總管按 F5 |
| VirtualBox 錯誤 `Shared folder path ... is not absolute` | 路徑欄出現 `D:\\rpm-repo` 雙反斜線或設定未存檔 | 修正成單一反斜線、確認最外層「確定」；用 `showvminfo` 確認 |
| `mount: /mnt/rpms: special device rpms does not exist` | 共用資料夾沒存進 VM 設定 | 回 VirtualBox 設定重新加入並存檔 |
| `Curl error (37): Could not read a file:// file` | ISO 的 repodata 長檔名被截短（115 實驗室以既有 ISO 搬運套件庫時產生的問題；考場用 USB 或 `-joliet-long` ISO 不會遇到） | 用 `-joliet-long` 重建 ISO／改用 USB 複製，或如第 5 節用本機符號連結修正檔名 |
| `Problem: conflicting requests` | 離線套件庫版本比安裝的系統新 | 加 `--allowerasing`（先看交易摘要） |
| `Signature verification failed` | 金鑰匯入提示按了預設 N | 重跑並回答 `y`（或加 `-y`） |
| `error: can't create transaction lock on .../.rpm.lock (Success)` 且 `rm` 回 `Read-only file system` | btrfs 裝置 barrier I/O failure 後核心已把 `/` 強制 remount 成唯讀（115 舊 VDI lab-only；重建新 VDI 並開主機 I/O 快取後未再發生） | 看 `dmesg \| grep -i btrfs`、`findmnt /`；停止交易並備份/重建 VM 磁碟（115 以新 VDI +「使用主機 I/O 快取」重測成功），不要在唯讀狀態修 RPM |
| GNOME Wired 關閉後，`nmcli networking` 仍顯示 enabled | `nmcli networking` 是全域無線/網路總開關，Wired 裝置停用不會改它 | 用 `ip -br addr show Eth0` 確認已無 IP；要恢復時再點 Wired（可能出現 Wired Connections 子選單按 Connect）並確認 IP 回到 `139.223.1.100/24` |
