# RPM 套件（一）線上：下載並建立套件庫

::: info 本章對應
第 4、6、8 項的**前置作業（線上部分）**：考場可能沒有對外網路，直接執行 `dnf` 會因連不上映像站而失敗。請先用**能上網的電腦**下載 Fedora 43 所需的 RPM 與相依套件，建立離線本機套件庫，再帶到考場，供 Fedora-01 安裝使用。離線安裝流程請見 [RPM 套件（二）離線：安裝](/guide/linux-rpm-offline)。

**考前就要在自己的電腦完成本章。**
:::

::: warning 先確認競賽是否允許自備套件
各項競賽的規定不同，**賽前務必向主辦單位確認能否攜帶預先下載的套件**。平時練習建議完整操作一次。

另外，［注意事項］禁止的是「作業系統以鏡像或備份還原方式安裝」，離線安裝額外套件屬於正常的軟體安裝行為；若考場提供套件庫或網路，則以現場規定為準。
:::

## 0. 整體流程

| 步驟 | 在哪台機器 | 做什麼 | 驗證狀態 |
| --- | --- | --- | --- |
| 1 | 有網際網路的電腦（Fedora 43 容器或虛擬機） | 下載含相依的 RPM 並建立本機套件庫 | 115 使用 Docker 實測下載 480 個 RPM（289 MB） |
| 2 | 同上 | 將套件庫打包成 ISO（或複製到 USB） | ISO 做法已在實驗機以 `xorriso` 實測 |
| 3 | 考場 Host-01（Windows Server） | 掛接 ISO 或開啟套件庫資料夾，複製內容後透過共用資料夾交給 Fedora-01 | 見 [離線章](/guide/linux-rpm-offline) |
| 4 | Fedora-01 終端機 | 透過本機套件庫離線安裝 | 見 [離線章](/guide/linux-rpm-offline) |

::: tip 為什麼要同版本、同架構
RPM 套件會綁定作業系統版本與 CPU 架構。本指南的 Fedora-01 使用 **Fedora 43 Workstation x86_64**，因此準備環境也必須是 Fedora 43 x86_64。若改用 Fedora 42、aarch64 或 RHEL 系下載套件，到 Fedora-01 上會出現相依衝突或無法安裝。
:::

## 1. 準備有網際網路的環境

只要電腦能執行 Docker，就能省去安裝 Fedora 虛擬機的步驟，直接使用官方的 `fedora:43` 容器（114、115 年皆以容器實測）。如果你手邊只有 Windows 筆電，也可以在 VirtualBox 建立一台使用 NAT 網路的 Fedora 43 虛擬機。改用虛擬機時，略過所有 `docker` 指令。只有安裝工具的 `dnf install` 需要加 `sudo`。請用同一個一般使用者建立 `/tmp/rpm-repo`，再執行 `dnf download`、`createrepo_c` 和 `xorriso`。

先在有網路的電腦測試能否拉取 Fedora 43 映像：

```bash
docker run --rm fedora:43 cat /etc/fedora-release
```

正常會印出 `Fedora release 43 (...)`。

### 在容器內建立套件庫

先啟動一個 Fedora 43 容器，以下步驟請在同一個容器內一次完成（容器內的 `/tmp/rpm-repo` 即為建立出的套件庫）：

```bash
docker run -it --name rpm-prep fedora:43 bash
```

若使用虛擬機，可略過這行，直接在 VM 終端機執行後續指令。

先安裝 `createrepo_c`（產生 `repodata`）與 `xorriso`（打包 ISO 時需要）。Fedora 43 的 `dnf` 為 dnf5，預設已內建提供 `dnf download` 的 `dnf5-plugins`；舊版 dnf4 用的 `dnf-plugins-core` 裝了也無妨，但不是必要（2026-12-22 容器實測）：

```bash
dnf install -y createrepo_c xorriso
```

建立套件存放目錄：

```bash
mkdir -p /tmp/rpm-repo
```

一口氣下載 Fedora 43 所需套件與所有相依套件（需保持連線）：

::: warning 一定要同時寫 `--arch noarch`
Fedora 43 的 dnf5 若只寫 `--arch x86_64`，會把 `noarch` 套件排除掉，導致下載在 `fedora-logos-httpd` 這類套件失敗（2026-12-22 容器實測）。加上 `--alldeps` 則會連同準備機已安裝的相依套件一併下載，避免離線主機缺件。
:::

```bash
dnf download --resolve --alldeps --arch x86_64 --arch noarch --destdir /tmp/rpm-repo createrepo_c httpd mod_ssl mod_http2 fedora-logos-httpd apr-util mailcap httpd-tools openssl gnome-remote-desktop policycoreutils-python-utils xrdp xorgxrdp xrdp-selinux
```

::: tip 套件用途與可否省略
- `httpd`、`mod_ssl`、`httpd-tools`（內含 `htpasswd`）、`openssl`：Fedora-01 的 HTTPS 站台 `internal.tyai.com.tw` 與基本驗證必備。
- `gnome-remote-desktop`：方法 A 使用的 GNOME 內建遠端桌面（115 的 Fedora 43 Workstation 通常已預裝，仍一併下載備用）。
- 只用 GNOME 遠端桌面時，可省略 `xrdp`、`xorgxrdp`、`xrdp-selinux`。若要準備 [Fedora 章](/guide/linux) 第 5.4 節的 xrdp 備案，請保留這三個套件，並在上方下載指令末尾加上 `xfce4-session xfwm4 xfdesktop Thunar xfce4-panel xfce4-settings xfce4-terminal`。此備案未完成登入實測。
- **實測參考**：114 年實測這片 Fedora 43 Workstation Live ISO 安裝完成後，系統本來就有 `httpd`、`httpd-tools`、`mod_http2`、`apr-util`、`mailcap`、`fedora-logos-httpd`、`chrony`、`gnome-remote-desktop`、`policycoreutils-python-utils`，實際缺少的通常只有 `mod_ssl`（與選配的 xrdp）。115 在 Fedora-01 實測確認相同：只缺 `mod_ssl`（見[離線章](/guide/linux-rpm-offline)）。
:::

建立本機套件庫的中介資料（加上 `--database` 會產生 sqlite 檔，以相容舊版 dnf）：

```bash
createrepo_c --database /tmp/rpm-repo
```

檢查下載的套件數量與總容量：

```bash
ls /tmp/rpm-repo/*.rpm | wc -l
```

```bash
du -sh /tmp/rpm-repo
```

114 年使用舊清單（另含 `chrony`、`virtualbox-guest-additions`）的實測結果為 517 個 RPM、約 666 MB；115 清單移除這兩項，實測下載 480 個 RPM、289 MB。實際數量與套件版本會隨 Fedora 更新變動，請以當次下載結果為準。

## 2. 包成 ISO（建議）或複製到 USB

### 方法 A：做成 ISO（推薦，避免長檔名被截短）

```bash
xorriso -as mkisofs -R -J -joliet-long -V RPMREPO -o /tmp/rpm-repo.iso /tmp/rpm-repo
```

若在 Docker 容器內製作，ISO 在容器裡；另開一個終端機將它複製到目前目錄：

```bash
docker cp rpm-prep:/tmp/rpm-repo.iso .
```

用虛擬機製作時，請在關機前把 `/tmp/rpm-repo.iso` 複製到隨身碟或主機共用資料夾。

參數 `-R -J -joliet-long` 用來保留 Rock Ridge 與 Joliet 長檔名。114 年曾因未加長檔名參數，導致 `repodata` 檔名被截短、執行 `dnf` 時跳出 `Curl error (37)`，補上 `-joliet-long` 後即正常。製作完成後，把 ISO 複製到 USB 或放到考場 Host-01 讀取得到的位置。

### 方法 B：直接複製資料夾到 USB

使用 Docker 時，在主機另開終端機，切到要存放套件庫的資料夾，執行：

```bash
docker cp rpm-prep:/tmp/rpm-repo .
```

把取出的 `rpm-repo` 整個資料夾複製到隨身碟。使用虛擬機時，請在關機前將 `/tmp/rpm-repo` 整個資料夾複製到隨身碟或主機共用資料夾。

Windows 的 FAT32／exFAT／NTFS 一般都會保留長檔名（未用實體 USB 實測）。複製完成後，請檢查 `repodata/` 目錄內是否完整保留 `repomd.xml` 與 `<hash>-primary.xml.zst` 等長檔名。

## 3. 驗證

在容器或準備環境檢查 `repodata` 目錄內容：

```bash
ls /tmp/rpm-repo/repodata
```

應可看到 `repomd.xml`、`<hash>-primary.xml.zst`、`-filelists.xml.zst`、`-other.xml.zst` 與 `.sqlite.bz2` 檔（檔名很長屬正常現象）。

::: warning 容器實測的重點
- **114 年實測結果**：於 `docker run fedora:43` 執行上述流程，共下載 517 個 RPM（666 MB），以 `createrepo_c --database` 建立完整 repodata，並由 `xorriso` 產出 663 MB 的 ISO。115 離線安裝使用這份舊 ISO，遇到檔名截短，依[離線章](/guide/linux-rpm-offline) 第 5 節修正後安裝成功。
- **115 線上製作實測**：依本章 115 清單於 `docker run fedora:43` 執行，下載 480 個 RPM（289 MB），`createrepo_c --database` 後由 `xorriso` 產出 287 MB（300,834,816 bytes）的 ISO，`7z l` 確認 `repodata` 長檔名完整保留。
:::
