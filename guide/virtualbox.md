# VirtualBox 建置虛擬機（第 4 項，10 分）

::: info 本章對應
第 4 項：安裝 VirtualBox，並建立 `Fedora-01` 與 `WK-01` 兩部虛擬機，確認名稱、硬碟容量（Fedora 60 GB；WK 120 GB）與「VirtualBox 標籤」正確，且**全部建置於 `VMachine(D:)`**。
:::

::: tip 圖中的 XX 是崗位號碼
本指南一律以 **01 號**示範：`Fedora-01`、`WK-01`。實作時請將 `01` 換成你自己的崗位號碼。
:::

## 0. 先改預設存放位置（最重要）

第 4 項要求所有虛擬機都必須建置於 `VMachine(D:)`。動手建立虛擬機前，請先更改 VirtualBox 的預設資料夾（原為 `C:\Users\<使用者>\VirtualBox VMs`），省去事後搬移出錯的麻煩。

::: warning 先確認 `D:\VMachine` 資料夾存在
全新安裝的 Host-01 上不一定已經有 `D:\VMachine`。114 年實測把「預設機器資料夾」指向不存在的路徑時，VirtualBox 不會當場報錯，要到建立第一台虛擬機時才會失敗。請先建立資料夾：

```powershell
New-Item -ItemType Directory -Path "D:\VMachine" -Force
```
:::

操作步驟：先開啟檔案總管 → 本機 → `VMachine (D:)`，按 **新增 → 資料夾** 建立 `VMachine`。接著開啟 VirtualBox 管理員 → 點選 **喜好設定(O)**（Ctrl+G）→ 在「專家」模式的 **一般** 頁面，將 **預設機器資料夾(M)** 改為以下路徑（輸入後讓欄位失焦，**確定** 按鈕才會亮起）：

```text
D:\VMachine
```

![VirtualBox 喜好設定：預設機器資料夾為 D:\VMachine](/img/virtualbox-06-prefs-folder.png)

::: tip 115 GUI 實測（2026-12-23）
- **實測結果**：本輪 Host-01 的 `D:\VMachine` 已在前面的安裝／主機章節建好；在 VirtualBox 管理員點選 **喜好設定(O)** 確認「專家 → 一般 → 預設機器資料夾(M)」為 `D:\VMachine`（見上圖）後按 **確定** 關閉，沒有再重建資料夾。
:::

也可以用指令確認預設資料夾是否正確：

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" list systemproperties | Select-String "machine folder"
```

## 1. 安裝 VirtualBox

::: danger 先裝 Visual C++ 2019 x64 可轉散發套件
VirtualBox 7.x 需要 Microsoft Visual C++ 2019 可轉散發套件 (x64)，缺少時安裝程式會直接中止。請先檢查是否已安裝：

```powershell
Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\VisualStudio\14.0\VC\Runtimes\x64" -ErrorAction SilentlyContinue | Select-Object Version, Installed
```

若尚未安裝，請從安裝媒體（本實驗機將 `vbox2.iso` 掛載為 E:）點兩下執行 `VC_redist.x64.exe`，勾選 **我同意授權條款及條件(A)** → **安裝(I)** → **關閉**。
- **實測結果**：畫面顯示 `設定成功`、版本 `14.44.35211`（與 114 年實測版本 `v14.44.35211` 相同）。
:::

**步驟 1**：開啟檔案總管的光碟機（本實驗機安裝時將 `vbox2.iso` 掛在 E:），點兩下 `VBoxWin.exe` 啟動 VirtualBox 安裝程式。

**步驟 2**：在歡迎頁按 **下一步(N)**。

![VirtualBox 7.2.22 安裝程式歡迎頁](/img/virtualbox-07-install-welcome.png)

**步驟 3**：在授權協議頁點選 **我接受授權協議中條款(A)** → **下一步(N)**。

**步驟 4**：在自訂安裝（選取要安裝的功能）維持預設 → **下一步(N)**。

**步驟 5**：出現「警告：網路中斷連線」時按 **是(Y)**（安裝期間網路會短暫斷線，屬正常現象）。

![安裝中的「網路中斷連線」警告，按「是」繼續](/img/virtualbox-08-install-netwarn.png)

**步驟 6**：出現「缺少相依項」（VirtualBox Python Support 需要 Python 核心套件）時，請按 **是(Y)** 繼續安裝 VirtualBox。注意按 **否** 不會略過相依項，只會跳出「確定要取消安裝嗎？」（114 年實測）。

**步驟 7**：在自訂安裝（捷徑選項：加入桌面、建立捷徑、註冊 .ova）維持預設 → **下一步(N)** → **安裝(I)**。

**步驟 8**：在完成頁勾選 **啟動 Oracle VirtualBox 7.2.22**，按 **完成(F)**。實測版本為 7.2.22，安裝完不需重新開機。

![VirtualBox 7.2.22 安裝完成](/img/virtualbox-09-install-done.png)

::: tip 實測：115 GUI 安裝（2026-12-22 完成、2026-12-23 確認）
- **實測結果**：115 本輪全程以圖形精靈逐步安裝完成（VC++ 14.44.35211 → VirtualBox 7.2.22），未使用靜默參數（舊版筆記的 `--silent` 指令僅供選用）。
- **重跑確認**：2026-12-23 再從 `vbox2.iso`（主機光碟機 E:）點兩下 `VBoxWin.exe` 時，安裝程式直接進入 7.2.22 的「**修復(P)／移除(R)**」頁，因此按 **取消(C)** 結束、未重裝；VC++ 安裝程式也顯示已安裝 `14.44.35211`（修改安裝頁），同樣未重裝。
- **操作提醒**：以上步驟與三張截圖皆為 2026-12-22 在同一台 Host-01 的 GUI 實測。授權頁選 **我接受授權協議中條款(A)**；「缺少相依項」頁按 **是(Y)** 即可不裝 Python 繼續，按 **否(N)** 會跳出「確定要取消安裝嗎？」。
:::

試題未要求 Extension Pack，若考場未提供不需安裝。可用指令確認版本：

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" --version
```

## 2. 建立 Fedora-01（Fedora，60 GB）

### 圖形介面（新增虛擬機器精靈）

**步驟 1**：在 VirtualBox 管理員按 **新增(N)** 開啟「新增虛擬機器」精靈。在 **VM 名稱(N)** 輸入 `Fedora-01`，**OS 類型** 會自動帶出 `Linux`、**OS 版本** 為 `Fedora (64-bit)`；同時確認 **VM 資料夾(F)** 為 `D:\VMachine`。

![Fedora-01 新增虛擬機器精靈：名稱與作業系統](/img/virtualbox-10-fedora-wizard.png)

**步驟 2**：展開 **指定虛擬硬體(A)**，將 **基礎記憶體(M)** 設為 `2048 MB`、**CPU 數量(N)** 設為 `2`。試題未規定記憶體大小；本實驗機 Host-01（Proxmox VM 125 已調高為 12 GB）一次只啟動一台虛擬機，實務上 Fedora-01 安裝時調為 4096 MB、完成後正常使用 3072 MB，WK-01 則配 4096 MB（Windows 11 要求至少 4 GB，詳見 [WK 章](/guide/wk)）。若你的練習機記憶體充足，可直接維持 4096 MB（114 年即採用 4096 MB）。

**步驟 3**：展開 **指定虛擬硬碟(K)**，維持 **新建虛擬硬碟(C)**，確認硬碟檔位置為 `D:\VMachine\Fedora-01\Fedora-01.vdi`、格式為 `VDI (VirtualBox 磁碟映像)`，並**不勾選** **預先配置完整大小(F)**（採動態配置）。在 **磁碟大小(I)** 輸入 `60`（應顯示 `60 GB`；如果輸入 `60.00` 誤變成 `6000 GB`，請重新全選欄位再輸入 `60`）。

![Fedora-01 虛擬硬碟：D:\VMachine\Fedora-01\Fedora-01.vdi、60 GB、VDI](/img/virtualbox-11-fedora-disk-60gb.png)

**步驟 4**：按 **完成(F)** 建立虛擬機。回到管理員，確認詳細資料顯示 `Fedora-01.vdi (標準, 60.00 GB)`。

接著點選 Fedora-01，按 **設定(S)** 調整以下項目：

| 分頁 | 設定 |
| --- | --- |
| 系統 → 主機板 | 晶片組 PIIX3、勾選 IO APIC（預設即為此） |
| 系統 → 處理器 | 2 vCPU，其餘維持預設 |
| 顯示 → 螢幕 | 視訊記憶體 128 MB、圖形控制器 VBoxVGA（Fedora Live 實測較穩，見下） |
| 網路 → 介面卡 1 | 附加到 **橋接介面卡**，名稱選取接 WAN（`139.223.1.0/24`）的實體網卡 |

**步驟 5**：切到 **顯示** 分頁，將 **視訊記憶體(M)** 設為 `128 MB`、**圖形控制器(G)** 改選 `VBoxVGA`。

**步驟 6**：切到 **儲存器** 分頁，選取 `控制器: IDE` 下的 `空的`，按右側 **光碟機(D)** 旁的光碟圖示 → 點選 **主機磁碟機「E:」**。本實驗機的 E: 是由 Proxmox 掛載給 Host-01 的 Fedora Live ISO（詳見下方「安裝媒體如何傳進 Host-01」）。

**步驟 7**：留在 **儲存器** 分頁，點選 `控制器: SATA`，於右側 **屬性** 勾選 **使用主機 I/O 快取**。

![Fedora-01 設定 → 儲存器 → 控制器 SATA 勾選「使用主機 I/O 快取」](/img/virtualbox-21-fedora-storage-iocache.png)

::: tip 115 實驗室實測：慢速巢狀磁碟要勾「使用主機 I/O 快取」（lab-only，考場無害）
- **原因與解法**：在 Proxmox 內再跑 VirtualBox 的巢狀磁碟速度非常慢，2026-12-24 實測時 Fedora 的 btrfs 根目錄多次出現 write barrier `I/O error` 並被核心強制轉為唯讀（即使 `btrfs scrub` 回報無錯）。在 SATA 控制器勾選 **使用主機 I/O 快取** 後重新安裝，問題即完全排除。
- **實測結果**：重新安裝時 Anaconda 分割與寫入正常完成，開機後確認 `findmnt /` 為 `rw`、`sudo dmesg | grep -ci 'I/O error'` 為 `0`。
- **考場提醒**：這個選項在實驗室用來解決慢速磁碟逾時；考場實體 PC 硬碟正常，不勾也能運作，勾選也無害（VirtualBox 官方也建議對一般硬碟開啟以提升效能）。上圖為 2026-12-24 重建後的實際畫面（Windows 版 VirtualBox 繁體中文介面）。
:::

**步驟 8**：切到 **網路** 分頁，**附加到(A)** 選擇 `橋接介面卡`，**名稱(N)** 選擇 `Intel(R) 82574L Gigabit Network Connection`（接 WAN 的實體網卡）。

![Fedora-01 網路：橋接介面卡、Intel(R) 82574L（WAN）](/img/virtualbox-12-fedora-network-bridged.png)

**步驟 9**：按 **確定** 儲存設定。回到管理員詳細資料，確認已同時顯示 128 MB／VBoxVGA、IDE 主裝置 0 `主機磁碟機「E:」`、SATA 埠 0 `60.00 GB`，以及橋接 `Intel(R) 82574L Gigabit Network Connection`。

![Fedora-01 設定完成後的詳細資料](/img/virtualbox-13-fedora-details.png)

::: warning 巢狀虛擬化與磁碟速度（114 年實測、115 年記憶體調整）
- **顯示控制器**：在 Proxmox 內的 VirtualBox 安裝 Fedora 43 Live（未裝 Guest Additions）時，`VMSVGA` 會導致 `gnome-shell` 反覆重啟（vmwgfx 錯誤），改用 `VBoxVGA` 搭配 128 MB 才穩定。
- **記憶體與磁碟實測**：114 年將記憶體從 2048 拉高到 4096 MB 後安裝較流暢。115 初期 Host-01（Proxmox VM 125）原為 8 GB RAM，已於 2026-12-24 調高至 12 GB；Fedora-01 建立時為 2048 MB，安裝時調至 4096 MB（SATA 控制器勾 **使用主機 I/O 快取**）、正常使用 3072 MB，WK-01 則為 4096 MB，且一次只開一台。
- **安裝耗時**：磁碟正常時 Fedora 約 15 分鐘可裝完（114 年 12 月曾因磁碟寫入僅約 0.2 MB/s 而卡在軟體安裝超過一小時中止）。115 本輪的完整安裝結果請見 [Fedora 章](/guide/linux) 實測摘要。
:::

### 使用指令建立

```powershell
$vbm = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"
```

```powershell
& $vbm createvm --name "Fedora-01" --ostype Fedora_64 --basefolder "D:\VMachine" --register
```

```powershell
& $vbm modifyvm "Fedora-01" --memory 2048 --cpus 2 --vram 128 --graphicscontroller vboxvga --nic1 bridged --bridgeadapter1 "請填入接 WAN 的網卡名稱"
```

```powershell
& $vbm createmedium disk --filename "D:\VMachine\Fedora-01\Fedora-01.vdi" --size 61440 --format VDI --variant Standard
```

```powershell
& $vbm storagectl "Fedora-01" --name "SATA" --add sata --controller IntelAhci --portcount 2
```

```powershell
& $vbm storagectl "Fedora-01" --name "SATA" --hostiocache on
```

```powershell
& $vbm storageattach "Fedora-01" --storagectl "SATA" --port 0 --device 0 --type hdd --medium "D:\VMachine\Fedora-01\Fedora-01.vdi"
```

說明與注意事項：

- `--hostiocache on` 對應圖形介面的 **使用主機 I/O 快取**（實驗室慢速巢狀磁碟需要，考場無害；115 本輪以 GUI 勾選實測，此指令列作選用、未另行重測）。
- `--size` 單位為 MB（60 GB = `61440`）。
- `--bridgeadapter1` 必須填入接 WAN 的網卡名稱，可先用 `VBoxManage list bridgedifs` 查詢（本實驗機為 `Intel(R) 82574L Gigabit Network Connection`，你的電腦名稱會不同）。
- `modifyvm` 與 `createmedium` 的進度訊息會輸出到 stderr，PowerShell 5.1 可能顯示紅字 `NativeCommandError`；只要最後印出 `Medium created` 且 `$LASTEXITCODE` 為 0 就代表成功（114 年實測有時不出現紅字，兩種皆為成功）。

### 掛載安裝媒體

先建立 IDE 控制器，再掛載光碟：

```powershell
& $vbm storagectl "Fedora-01" --name "IDE" --add ide
```

若安裝媒體為本機 ISO 檔：

```powershell
& $vbm storageattach "Fedora-01" --storagectl "IDE" --port 0 --device 0 --type dvddrive --medium "D:\iso\Fedora-Workstation-Live-43.iso"
```

若本機是虛擬機、安裝媒體由上層直接掛成光碟機代號（看不到 `.iso` 檔），改用 `host:<代號>:`（掛載前先用 `Get-Volume` 確認代號）：

```powershell
& $vbm storageattach "Fedora-01" --storagectl "IDE" --port 0 --device 0 --type dvddrive --medium host:E:
```

## 3. 建立 WK-01（Windows 11，120 GB／C 70 + D 50）

### 圖形介面（新增虛擬機器精靈）

**步驟 1**：按 **新增(N)**，在 **VM 名稱(N)** 輸入 `WK-01`，確認 **OS 類型** 為 `Microsoft Windows`、**OS 版本** 為 `Windows 11 (64-bit)`、**VM 資料夾(F)** 為 `D:\VMachine`。

**步驟 2**：展開 **指定虛擬硬體(A)**，將 **基礎記憶體(M)** 維持預設 `4096 MB`（試題未規定記憶體；115 初次建立時曾改為 3072 MB，但 Windows 11 安裝程式顯示 `This PC can't run Windows 11`，回到設定調回 4096 MB 才能安裝，詳見 [WK 章](/guide/wk)），**CPU 數量(N)** 設為 `2`，並保留預設勾選的 **使用 EFI(E)**（TPM 類型 2.0 為 Win11 精靈預設）。

![WK-01 虛擬硬體：115 建立時畫面為 3072 MB、2 CPU、EFI；之後依 WK 章改為 4096 MB](/img/virtualbox-15-wk-hardware.png)

**步驟 3**：展開 **指定虛擬硬碟(K)**，維持 **新建虛擬硬碟(C)**、位置 `D:\VMachine\WK-01\WK-01.vdi`、格式 `VDI (VirtualBox 磁碟映像)`、動態配置（不要勾 **預先配置完整大小(F)**）。將 **磁碟大小(I)** 從預設的 80.00 GB 改為 `120`（顯示 `120 GB`；若小數點造成數字跑掉，請重新全選欄位輸入 `120`）。

![WK-01 虛擬硬碟：D:\VMachine\WK-01\WK-01.vdi、120 GB、VDI](/img/virtualbox-14-wk-disk-120gb.png)

**步驟 4**：按 **完成(F)** 建立虛擬機。確認管理員詳細資料顯示 `WK-01.vdi (標準, 120.00 GB)`、4096 MB（見 [WK 章](/guide/wk)）、2 CPU、TPM 類型 2.0、EFI 已啟用。

接著選取 WK-01 按 **設定(S)** 調整（注意虛擬機執行中時欄位為唯讀，必須先關機）：

| 分頁 | 設定 |
| --- | --- |
| 系統 → 主機板 | EFI + TPM 2.0（精靈預設），雖非題目明訂但可讓 Win11 安裝程式通過檢查 |
| 系統 → 處理器 | 2 vCPU |
| 顯示 → 螢幕 | 視訊記憶體 128 MB、VBoxSVGA（精靈預設） |
| 網路 → 介面卡 1 | **僅限主機（Host-Only）**，名稱選 `VirtualBox Host-Only Ethernet Adapter`（LAN 側） |

**步驟 5**：切到 **儲存器** 分頁。精靈已在 `控制器: SATA` 建好 `SATA 埠 1: 空的` 光碟機，點選它 → 按右側 **光碟機(D)** 旁的光碟圖示 → 選擇 **主機磁碟機「F:」**（本實驗機的 F: 為 Windows 11 安裝 ISO，標籤 CCCOMA）。

![WK-01 儲存器：光碟機選主機磁碟機 F:](/img/virtualbox-17-wk-storage-menu.png)

**步驟 6**：切到 **網路** 分頁，**附加到(A)** 選擇 `「僅限主機」介面卡`，**名稱(N)** 選擇 `VirtualBox Host-Only Ethernet Adapter`。記下 **MAC 位址(M)** 欄位的網卡 MAC（本實驗機為 `0800278037FD`，即 `08-00-27-80-37-FD`），稍後建立 `172.16.1.220` 的 DHCP 保留區時會用到（見 [DHCP 章](/guide/dhcp)）。每台崗位的 MAC 都不同，請以你畫面顯示的為準。

![WK-01 網路：僅限主機介面卡與 MAC 位址](/img/virtualbox-16-wk-network-hostonly-mac.png)

**步驟 7**：按 **確定** 儲存。回到管理員詳細資料，確認顯示 SATA 埠 0 `120.00 GB`、SATA 埠 1 `主機磁碟機「F:」`，以及網路附加「僅限主機」介面卡 `VirtualBox Host-Only Ethernet Adapter`。

![WK-01 設定完成後的詳細資料](/img/virtualbox-18-wk-details.png)

### 安裝媒體如何傳進 Host-01（115 實驗機）

本實驗機的 Fedora Live ISO 與 Windows 11 ISO 存放於 Proxmox 的 `local` 儲存區，並不在 Host-01 磁碟上。115 本輪比照 114 年做法：透過 Proxmox API 將 `local:iso/Fedora-Workstation-Live-43-1.6.x86_64.iso` 掛到 VM 125 的 `ide0`（Host-01 內顯示為光碟機 E:），並將 `local:iso/Win11_English_x64v1.iso` 掛到 `ide2`（Host-01 內顯示為光碟機 F:）；VirtualBox 客體的儲存器再選擇 **主機磁碟機「E:」／「F:」** 穿透使用。先前安裝 VirtualBox 用的 `vbox2.iso` 原掛在 `ide0`，用完後已卸除。若在考場實體機操作，直接選取現場的 ISO 檔或光碟機代號即可。

::: tip 試題值與本實驗機值（分開記錄）

| 項目 | 試題／附表 A 要求 | 本實驗機（Host-01，2026-12-24 起 VM 125 為 12 GB RAM） |
| --- | --- | --- |
| 虛擬機名稱 | `Fedora-xx`／`WK-xx` | `Fedora-01`／`WK-01` |
| 存放位置 | `VMachine(D:)` | 預設機器資料夾 `D:\VMachine`；兩台 `.vbox`/`.vdi` 皆位於 `D:\VMachine\Fedora-01`、`D:\VMachine\WK-01` |
| 硬碟容量 | Fedora 60 GB／WK 120 GB | VDI 動態配置 `61440 MByte`（60.00 GB）／`122880 MByte`（120.00 GB） |
| 記憶體 | 試題未規定 | Fedora-01 建立時 `2048 MB`、安裝時 `4096 MB`、正常使用 `3072 MB`（2026-12-24 重建；見 [Linux 章](/guide/linux)）；WK-01 `4096 MB`（Windows 11 最低需求；見 [WK 章](/guide/wk)）；一次只開一台 |
| Fedora-01 網路 | 附表 A：Eth0 `139.223.1.100/24`（WAN 側） | 橋接介面卡 → WAN 實體網卡 `Intel(R) 82574L Gigabit Network Connection` |
| WK-01 網路 | LAN 側 `172.16.1.x`，DHCP 保留 `.220` | 「僅限主機」介面卡 → `VirtualBox Host-Only Ethernet Adapter`（Host IP `172.16.1.254/24`、DHCP 已停用），由 Host-01 的 Windows DHCP 發放 |
| WK-01 MAC | 保留區綁定 WK-01 網卡 MAC | `08-00-27-80-37-FD`（畫面顯示 `0800278037FD`） |
:::

### 使用指令建立

```powershell
& $vbm createvm --name "WK-01" --ostype Windows11_64 --basefolder "D:\VMachine" --register
```

```powershell
& $vbm modifyvm "WK-01" --memory 4096 --cpus 2 --vram 128 --graphicscontroller vboxsvga --firmware efi --tpm-type 2.0 --nic1 hostonly --hostonlyadapter1 "VirtualBox Host-Only Ethernet Adapter"
```

```powershell
& $vbm createmedium disk --filename "D:\VMachine\WK-01\WK-01.vdi" --size 122880 --format VDI --variant Standard
```

```powershell
& $vbm storagectl "WK-01" --name "SATA" --add sata --controller IntelAhci --portcount 2
```

```powershell
& $vbm storageattach "WK-01" --storagectl "SATA" --port 0 --device 0 --type hdd --medium "D:\VMachine\WK-01\WK-01.vdi"
```

`--size 122880` 等於 120 GB。若你的 VirtualBox 版本不支援 TPM 參數而報錯，可改從圖形介面勾選或略過 TPM（詳見 [WK-01 章](/guide/wk) 的 LabConfig 繞過方式）。

### 掛載 Windows 11 安裝媒體

```powershell
& $vbm storagectl "WK-01" --name "IDE" --add ide
```

```powershell
& $vbm storageattach "WK-01" --storagectl "IDE" --port 1 --device 0 --type dvddrive --medium host:F:
```

`host:F:` 請依實際的 Windows 11 光碟機代號修改；若使用 ISO 檔則填入 `"D:\iso\Win11_English_x64.iso"`。上方指令是另建 IDE 控制器，而圖形精靈則把光碟機放在 SATA 埠 1，兩種做法皆可。掛載完成後可用 `Get-Volume` 確認代號；安裝完畢後請透過 **裝置 → 光碟機 → 退出** 卸載媒體，或將開機順序改為硬碟優先。

::: warning WK-01 硬碟要切成 C 70 GB + D 50 GB
虛擬硬碟總容量為 120 GB，安裝 Windows 11 時請切出 C: 70 GB（`71680` MB），其餘約 50 GB 留給 D:，磁碟區標籤分別設為 `System` 與 `Data`；詳細步驟請見 [WK-01 章](/guide/wk) 第 2 節。
:::

## 4. 實體網卡（WAN）與 Host-Only（LAN）

考場實體競賽機具備兩張實體網卡（LAN + WAN）。本指南的實驗機（Proxmox 虛擬機）只有一張實體網卡，因此由 VirtualBox Host-Only 擔任第二張（LAN）：

| 角色 | 網卡來源 | Host-01 位址 | 同網段主機 |
| --- | --- | --- | --- |
| WAN | 實體網卡（本實驗機 `Intel(R) 82574L Gigabit Network Connection`） | `139.223.1.1/24` | Fedora-01（橋接，`139.223.1.100`）、NB-01（`139.223.1.200`） |
| LAN | VirtualBox Host-Only（`VirtualBox Host-Only Ethernet Adapter`） | `172.16.1.254/24` | WK-01（僅限主機，DHCP 取得 `172.16.1.220`） |

| 虛擬機 | 介面卡 1 | 說明 |
| --- | --- | --- |
| Host-01 | 實體網卡 ＋ Host-Only | 一張對外、一張對內，並開啟 IPv4 路由 |
| Fedora-01 | 橋接介面卡 → `Intel(R) 82574L Gigabit Network Connection` | 位於 139.223.1.0/24，靜態位址 `139.223.1.100` |
| WK-01 | 僅限主機 → `VirtualBox Host-Only Ethernet Adapter` | 位於 172.16.1.0/24，由 Host DHCP 取得保留位址 `.220`（保留區綁定 MAC `08-00-27-80-37-FD`） |

::: danger 不要用 NAT 或「內部網路」
NAT 固定配發 `10.0.2.x`，而「內部網路」只限虛擬機彼此互通，兩者都不符合附表 A 的網段規劃。WK-01 若誤選橋接會跑到 WAN 網段，無法取得 172.16 的 DHCP；Fedora-01 若誤選 NAT，就無法使用 139.223.1.100。
:::

Host-Only 介面卡的建立、IP 設定與改名方式請見 [主機命名、磁碟與網路](/guide/system-basics) 第 3 節（`hostonlyif ipconfig "$lan" --ip 172.16.1.254 --netmask 255.255.255.0`、`dhcpserver modify --ifname "$lan" --disable`）。
- **115 實測結果**：以 GUI 完成上述設定後，以一行指令確認 Host-Only 介面 IP 為 `172.16.1.254`、遮罩 `255.255.255.0`、DHCP 為 `Disabled`，橋接介面名稱為 `Intel(R) 82574L Gigabit Network Connection`，且 `D:\VMachine` 目錄下已有 `Fedora-01` 與 `WK-01` 兩個資料夾（見下圖）。

![VBoxManage 確認版本、Host-Only、橋接網卡與 D:\VMachine 資料夾](/img/virtualbox-19-verify-net.png)

可以用以下指令核對兩台虛擬機的網路設定：

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" showvminfo "Fedora-01" --machinereadable | Select-String 'nic1=|bridgeadapter1='
```

```powershell
& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe" showvminfo "WK-01" --machinereadable | Select-String 'nic1=|hostonlyadapter1=|macaddress1='
```

## 5. 確認虛擬機清單與容量（含「標籤」）

```powershell
$vbm = "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"
```

```powershell
& $vbm list vms
```

```powershell
Get-ChildItem "D:\VMachine" -Directory | Select-Object Name
```

```powershell
& $vbm showhdinfo "D:\VMachine\Fedora-01\Fedora-01.vdi"
```

```powershell
& $vbm showhdinfo "D:\VMachine\WK-01\WK-01.vdi"
```

預期結果：`list vms` 列出 `"Fedora-01"` 與 `"WK-01"`；`showhdinfo` 的 `Capacity` 分別為 `61440 MByte`（60 GB）與 `122880 MByte`（120 GB）；兩台虛擬機皆位於 `D:\VMachine` 目錄下。

**115 實測結果**：
- `list vms`：`Fedora-01`、`WK-01`；`Default machine folder: D:\VMachine`。
- `Fedora-01.vdi`：位於 `D:\VMachine\Fedora-01\Fedora-01.vdi`，Capacity 為 `61440 Mbytes`。
- `WK-01.vdi`：位於 `D:\VMachine\WK-01\WK-01.vdi`，Capacity 為 `122880 Mbytes`。
- `Fedora-01` 網路：`nic1="bridged"`、`bridgeadapter1="Intel(R) 82574L Gigabit Network Connection"`。
- `WK-01` 網路：`nic1="hostonly"`、`hostonlyadapter1="VirtualBox Host-Only Ethernet Adapter"`、`macaddress1="0800278037FD"`。

![VBoxManage 確認兩台虛擬機、硬碟容量與網路設定](/img/virtualbox-20-verify-vms.png)

### 第 4 項的「VirtualBox 標籤正確」指什麼？

試題並未明確定義「標籤」，因此本指南把兩種可能都做到位：

1. VirtualBox 管理員內的**虛擬機名稱**與存放目錄：`Fedora-01`、`WK-01`，資料夾都在 `D:\VMachine`。
2. 客體作業系統內的**磁碟區標籤**：Host-01 為 `System`(C:)／`VMachine`(D:)；WK-01 為 `System`(C:)／`Data`(D:)；Fedora-01 的檔案系統則不需設定 Windows 標籤。

## 6. 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| `VT-x is not available (VERR_VMX_NO_VMX)` | 主機 BIOS 未開啟虛擬化，或上層 VM 未開巢狀虛擬化 | 至 BIOS 開啟 VT-x；Proxmox 將 CPU 類型設為 `host` |
| 開機卡在 `FATAL: No bootable medium found` | 尚未掛載 ISO 或開機順序錯誤 | 至 設定 → 儲存裝置 掛載安裝媒體 |
| Windows 11 提示硬體不符 | 未啟用 TPM 或 EFI | 使用 [WK 章](/guide/wk) 的 `LabConfig` 登錄值，或開啟 TPM 2.0 |
| 已改預設資料夾但 VM 仍在 C: | 建立精靈的「資料夾」欄未同步變更 | 建立時手動指定為 `D:\VMachine\...` |
| `hostonlyif create` 回 `E_FAIL` | 驅動程式未註冊（114 年曾見） | 重新安裝 VirtualBox 或重新開機後再試（同 114 版說明） |
| `list bridgedifs` 空白 | 巢狀環境橋接驅動問題（114 年曾見，後來 7.2.22 正常） | 先用 `list bridgedifs` 確認；正常就直接使用，異常時重新安裝或修復驅動，切勿改用 NAT |
| WK-01 拿到 `.100`–`.199` 而非 `.220` | DHCP 保留區未建立或綁錯 MAC | 至 WK-01 **設定 → 網路 → MAC 位址** 核對（本實驗機 `0800278037FD`），再到 [DHCP 章](/guide/dhcp) 修正保留區 |
| Host-01 找不到 Fedora／Windows 11 安裝媒體 | ISO 未掛載到 Host-01，或光碟機代號改變 | 確認 Host-01 檔案總管可見 Fedora（E:）與 Win11（F:）光碟，並在 VirtualBox 儲存器選取對應的 **主機磁碟機** |
| 兩台同時開機很慢或記憶體不足 | 主機記憶體不足（115 初期為 8 GB，現為 12 GB） | 安裝時一次只開一台；進行跨機驗證時關閉其他不必要程式 |
