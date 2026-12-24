# RPM 套件（一）線上：下載並建立套件庫

::: info 本章對應
第 4、6、8 項的**前置作業（線上部分）**：考場可能沒有對外網路，`dnf` 連不到映像站就直接失敗。先在**有網際網路的電腦**上把 Fedora 43 所需的 RPM 與相依套件下載下來、建立本機套件庫，再帶進考場離線安裝給 Fedora-01。離線安裝步驟見 [RPM 套件（二）離線：安裝](/guide/linux-rpm-offline)。

**這一章要在考前、在自己的電腦上做**，不要等到考場才下載。
:::

::: warning 先確認競賽是否允許自備套件
各競賽對「可否攜帶預先下載的套件」規定不同，本章不預設答案，請賽前向主辦單位確認；練習時完整走一次。也要注意［注意事項］禁止的是「作業系統用鏡像或備份還原方式安裝」，離線安裝額外套件是正常安裝行為，但考場若提供套件庫或網路，以現場為準。
:::

## 0. 整體流程

| 步驟 | 在哪台機器 | 做什麼 | 驗證狀態 |
| --- | --- | --- | --- |
| 1 | 有網際網路的電腦（Fedora 43 容器或虛擬機） | 下載含相依的 RPM 並建立本機套件庫 | 114 年在 `docker run fedora:43` 實測；115 沿用同一份套件庫，並在 2026-12-22 用容器確認 dnf5 要加 `--arch noarch` |
| 2 | 同上 | 把套件庫做成 ISO（或複製到 USB） | ISO 做法已在實驗機用 `xorriso` 實測 |
| 3 | 考場 Host-01（Windows Server） | 把 ISO 掛成 Fedora-01 的虛擬光碟，或把資料夾經共用資料夾給 Fedora-01 | 見 [離線章](/guide/linux-rpm-offline) |
| 4 | Fedora-01 終端機 | 用本機套件庫離線安裝 | 見 [離線章](/guide/linux-rpm-offline) |

::: tip 為什麼要同版本、同架構
RPM 綁定發行版與架構。本指南的 Fedora-01 是 **Fedora 43 Workstation x86_64**，準備用的環境也必須是 Fedora 43 x86_64。用 Fedora 42、aarch64 或 RHEL 系下載的套件，到 Fedora-01 會出現相依衝突或無法安裝。
:::

## 1. 準備有網際網路的環境

不必真的開一台 Fedora 虛擬機：任何能跑 Docker 的電腦都可以用官方 `fedora:43` 容器（114 年及 115 本輪實驗室都用這個方式）。若你只有 Windows 筆電，可在 VirtualBox 建一台 NAT 網路的 Fedora 43 虛擬機，流程相同。

在有網路的電腦確認能拉取 Fedora 43 映像：

```bash
docker run --rm fedora:43 cat /etc/fedora-release
```

預期印出 `Fedora release 43 (...)`。

### 在容器內建立套件庫

先把目前目錄設成工作資料夾（以下的 `rpm-repo` 會出現在這裡）；以下指令若用容器，請用同一容器一次做完。

安裝 `createrepo_c`（產生 `repodata`）與 `xorriso`（製作 ISO 時才需要）。Fedora 43 的 `dnf` 是 dnf5，`dnf download` 由預設已安裝的 `dnf5-plugins` 提供；`dnf-plugins-core` 是舊版 dnf4 外掛，裝了也無妨但不是必要（2026-12-22 容器實測）：

```bash
dnf install -y createrepo_c xorriso
```

建立輸出目錄：

```bash
mkdir -p /tmp/rpm-repo
```

下載 Fedora 43 的套件與所有相依（一行指令，網路需可用）：

::: warning 一定要同時寫 `--arch noarch`
Fedora 43 的 dnf5 只寫 `--arch x86_64` 會把 `noarch` 套件排除，下載會在 `fedora-logos-httpd` 這類套件失敗（2026-12-22 容器實測）。`--alldeps` 讓已安裝在準備機上的相依也一起下載，離線那台才不會缺。
:::

```bash
dnf download --resolve --alldeps --arch x86_64 --arch noarch --destdir /tmp/rpm-repo createrepo_c httpd mod_ssl mod_http2 fedora-logos-httpd apr-util mailcap httpd-tools openssl gnome-remote-desktop policycoreutils-python-utils xrdp xorgxrdp xrdp-selinux
```

::: tip 套件用途與可否省略
- `httpd`、`mod_ssl`、`httpd-tools`（含 `htpasswd`）、`openssl`：Fedora-01 的 HTTPS 站台 `internal.tyai.com.tw` 與 Basic 驗證必需。
- `gnome-remote-desktop`：方法 A 的 GNOME 內建遠端桌面（115 的 Fedora 43 Workstation 通常已預先安裝，仍一起下載備用）。
- `xrdp`、`xorgxrdp`、`xrdp-selinux`：方法 B（xrdp + XFCE）選配；若考場只用 GNOME RDP，可從下載清單移除。
- 114 年實測這片 Fedora 43 Workstation Live ISO 裝好後本來就有 `httpd`、`httpd-tools`、`mod_http2`、`apr-util`、`mailcap`、`fedora-logos-httpd`、`chrony`、`gnome-remote-desktop`、`policycoreutils-python-utils`；實際缺的通常只有 `mod_ssl`（與選配的 xrdp）。115 本輪會確認實際缺哪些。
:::

建立本機套件庫中介資料（`--database` 會產生 sqlite 檔，以相容舊版 dnf）：

```bash
createrepo_c --database /tmp/rpm-repo
```

確認數量與大小：

```bash
ls /tmp/rpm-repo/*.rpm | wc -l
```

```bash
du -sh /tmp/rpm-repo
```

114 年相同清單實測為 517 個 RPM、約 666 MB；115 版因為清單少了一些不必要的套件，數量依實際下載為準。

## 2. 包成 ISO（建議）或複製到 USB

### 方法 A：做成 ISO（推薦，避免長檔名被截短）

```bash
xorriso -as mkisofs -R -J -joliet-long -V RPMREPO -o /tmp/rpm-repo.iso /tmp/rpm-repo
```

參數 `-R -J -joliet-long` 保留 Rock Ridge／Joliet 長檔名；114 年第一次用其他工具曾把 `repodata` 的長檔名截短，造成 `dnf` 回報 `Curl error (37)`，加上 `-joliet-long` 後正常。完成後把 ISO 複製到 USB 或上傳到考場 Host-01 可讀的位置。

### 方法 B：直接複製資料夾到 USB

Windows 的 FAT32／exFAT／NTFS 一般會保留長檔名（未用 USB 實測）；複製後確認 `repodata/` 裡有 `repomd.xml` 與 `<hash>-primary.xml.zst` 等完整檔名。

## 3. 驗證

在容器或準備環境檢查 `repodata` 內容：

```bash
ls /tmp/rpm-repo/repodata
```

應看到 `repomd.xml`、`<hash>-primary.xml.zst`、`-filelists.xml.zst`、`-other.xml.zst` 與 `.sqlite` 檔（檔名很長是正常的）。

::: warning 容器實測的重點
114 年在 `docker run fedora:43` 執行上述指令，下載 517 個 RPM 共 666 MB，`createrepo_c --database` 產生完整 repodata，`xorriso` 製成 663 MB ISO。115 實驗室直接沿用這份 ISO：裡面已有 115 需要的 `mod_ssl`、`httpd-tools`、`gnome-remote-desktop`，2026-12-24 在 Fedora-01 離線安裝成功（見[離線章](/guide/linux-rpm-offline)）。注意：Windows 讀光碟時用 Joliet 檔名，`repodata` 的長檔名會被截短，離線章有處理方式；用 USB 隨身碟（NTFS／exFAT）搬就不會有這個問題。
:::
