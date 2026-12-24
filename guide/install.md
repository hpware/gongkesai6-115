# 安裝 Windows Server 2022（第 4 項，10 分）

::: info 本章對應
第 4 項「實體機名稱 Host-xx 及硬碟容量」的前半段：安裝 Windows Server 2022（zh-TW）、System(C:) **100 GB**、其餘全部給 VMachine(D:)。
:::

::: tip 本章操作方式
115 版以 **Windows 安裝程式的圖形介面**逐步操作：分割在「您要在何處安裝作業系統？」畫面用 **刪除(D)／新增(E)／套用(E)** 完成，不使用 `diskpart`。2026-12-22 於 Proxmox VM 125 以 zh-TW ISO 實際點擊本節所有畫面並截圖。
:::

## 安裝前的決定

| 項目 | 選擇 | 理由 |
| --- | --- | --- |
| 版本 | Windows Server 2022 Standard（桌面體驗） | 需圖形介面安裝 VirtualBox、IIS 管理工具與 Edge |
| 語言 | 中文（繁體） | 試題為繁體中文；本指南用 zh-TW ISO |
| 分割 | C: **100 GB**、D: 其餘空間（約 412 GB） | 試題規定；D: 標籤 `VMachine` |
| 產品金鑰 | 可略過 | 沒有金鑰可按「我沒有產品金鑰」 |
| Administrator 密碼 | `Skills@2026` | 試題第 3 頁第 4 點：未規定者用 `Skills@2026` |

::: danger 不要選「Server Core」
版本清單第一列「Windows Server 2022 Standard」是只有命令列的 Server Core，要選第二列 **Windows Server 2022 Standard（桌面體驗）**。
:::

## 步驟 1：光碟開機

把安裝光碟（或 ISO）設為第一開機裝置。實體 PC 進 BIOS／UEFI 常見按鍵為 `F12`、`F11`、`Del`；本實驗機 Proxmox 用 `boot: order=ide2;sata0`，並在 VM 啟動時連按空白鍵。

畫面出現 `Press any key to boot from CD or DVD...` 時立刻按任意鍵；提示只停留 3–5 秒，錯過會進硬碟舊系統。實測（Proxmox／SeaBIOS）ISO 開機先出現 `Windows Boot Manager` → `Windows Setup [EMS Enabled]`，按 `Enter` 進入安裝程式。

## 步驟 2：語言與輸入設定

![語言與輸入設定：中文（繁體）、時間格式中文（台灣）、鍵盤微軟注音](/img/install-01-language.png)

維持預設（語言：**中文（繁體）**、時間與貨幣格式：**中文（台灣）**、鍵盤或輸入法：**微軟注音**），按右下角 **下一步(N)**。

## 步驟 3：立即安裝

![安裝程式首頁：中央「立即安裝(I)」](/img/install-02-install-now.png)

按 **立即安裝(I)**，不要點左下角「修復您的電腦(R)」。

## 步驟 4：產品金鑰

![啟用畫面：左下連結「我沒有產品金鑰(I)」](/img/install-03-product-key.png)

有金鑰就輸入後按下一步；沒有就按左下 **我沒有產品金鑰(I)**。

## 步驟 5：選擇作業系統版本

![版本清單：第二列為 Windows Server 2022 Standard（桌面體驗）](/img/install-04-edition.png)

點選第二列 **Windows Server 2022 Standard（桌面體驗）**，按 **下一步(N)**。第一列是同版 Server Core，不要選。

## 步驟 6：授權條款

![授權條款：勾選「我接受 Microsoft 軟體授權條款」](/img/install-05-license.png)

勾選左下 **我接受(A) Microsoft 軟體授權條款**，再按 **下一步(N)**。

## 步驟 7：安裝類型

![安裝類型：選「自訂(C)：僅安裝 Microsoft 伺服器作業系統（進階）」](/img/install-06-install-type.png)

選 **自訂(C)：僅安裝 Microsoft 伺服器作業系統（進階）**，不要選升級。

## 步驟 8：在圖形介面分割磁碟（C: 100 GB、D: 其餘）

::: danger 刪除分割會清空資料且無法復原
操作前先確認「磁碟 0」容量（本實驗機 512 GB）就是要重裝的硬碟。全新重裝可整顆清空；UEFI 機器若只重裝系統，請保留 EFI／修復分割，只刪主要分割。
:::

### 8.1 刪除舊分割（全新磁碟可跳過）

在「您要在何處安裝作業系統？」畫面，若清單已有舊分割（本實驗機看到「磁碟機 0 磁碟分割 1: System 100.0 GB」與「磁碟分割 2: VMachine 412.0 GB」）：

![磁碟畫面：舊分割仍在，點選要刪除的分割](/img/install-07-disk-old.png)

1. 點選第一個分割（磁碟機 0 磁碟分割 1），按下方 **刪除(D)**。
2. 跳出「此磁碟分割可能包含電腦製造商提供的重要檔案或應用程式，如果您刪除此磁碟分割，儲存於其中的任何資料都將會遺失。」時，按 **確定**。
3. 點選剩下的分割（磁碟機 0 磁碟分割 1: VMachine），再按 **刪除(D)** → **確定**。

![刪除確認對話框：預設在「取消」，要按左邊「確定」](/img/install-08-delete-confirm.png)

4. 全部刪完後，清單只剩一列 **磁碟機 0 未配置的空間 512.0 GB**。

![清空後：磁碟機 0 未配置的空間 512.0 GB](/img/install-09-unallocated.png)

### 8.2 新增 100 GB 的 C: 分割

1. 選取 **磁碟機 0 未配置的空間**，按下方 **新增(E)**。
2. 下方出現「大小(S): 524286 MB」欄位，將整串數字取代為 `102400`（100 GB = 102400 MB；若填 100000 會少約 2.4 GB）。

![新增分割：大小(S) 欄填入 102400 MB，按右邊「套用(E)」](/img/install-10-new-102400.png)

3. 點 **套用(E)**。
4. 跳出「為確保所有 Windows 功能均能正確運作，Windows 可能替系統磁碟建立其他的磁碟分割。」時，按 **確定**。

![新增分割提示：按「確定」讓安裝程式建立系統保留分割](/img/install-11-apply-warning.png)

5. 等待數秒清單更新，會出現：
   - 磁碟機 0 磁碟分割 1: 系統保留 100.0 MB
   - 磁碟機 0 磁碟分割 2: 99.9 GB 主要
   - 磁碟機 0 未配置的空間：412.0 GB

![C: 分割建立完成：系統保留 100 MB、主要分割 99.9 GB、未配置空間 412.0 GB](/img/install-12-c100.png)

### 8.3 把剩下空間留給 D:

1. 點選 **磁碟機 0 未配置的空間 412.0 GB**。
2. 按 **新增(E)**，大小(S) 維持預設（約 421886 MB，即全部剩餘空間），按 **套用(E)**。
3. 清單出現第三個分割 **磁碟機 0 磁碟分割 3: 412.0 GB 主要**。

![分割完成：系統保留 100 MB、分割 2（99.9 GB）、分割 3（412.0 GB）](/img/install-13-partitions-done.png)

::: warning 此時 D: 還沒有磁碟機代號與檔案系統
安裝程式只建立分割，分割 3（412 GB）還沒有格式化（115 實測：Windows 第一次開機後已自動給它代號 D:，但檔案系統是 RAW）；C: 標籤也還不是 `System`。安裝完成後要到 [主機命名、磁碟與網路](/guide/system-basics) 用 **磁碟管理** 確認 D:、格式化並命名標籤 `System`／`VMachine`（115 實測流程）。
:::

## 步驟 9：開始安裝

選取 **磁碟機 0 磁碟分割 2（99.9 GB 主要）**，按右下 **下一步(N)**。安裝程式會格式化該分割並開始複製檔案。

![安裝進度：安裝 Microsoft 伺服器作業系統，正在準備檔案](/img/install-14-installing.png)

安裝期間會複製檔案、安裝功能並重新開機數次。2026-12-22 實測在 Proxmox 網路儲存上「正在準備檔案」階段可能停留數十分鐘到數小時（曾看到 0% 約 1 分鐘後到 7%，114 年同台機器最慢 2 小時 40 分）；百分比有在增加就不要中斷。第一次重開機時若又進光碟，不要按鍵讓它從硬碟開機，或先把 ISO 卸載。

## 步驟 10：設定 Administrator 密碼

進入「自訂設定」後，在 **密碼(P)** 與 **重新輸入密碼(R)** 兩欄輸入 `Skills@2026`（S 大寫、`@` 用 Shift+2），按右下 **完成(F)**。

```text
Skills@2026
```

![自訂設定：密碼欄輸入完成（顯示 11 個圓點，勿截圖明文）](/img/install-15-admin-password.png)

## 步驟 11：登入

按 `Ctrl + Alt + Delete`（Proxmox 可送 `ctrl-alt-delete`），輸入 `Skills@2026` 登入 Administrator。初次登入桌面出現後，伺服器管理員可能晚 30–60 秒才自動開啟，屬正常。

## 安裝完成後先做三件事

1. 確認版本：開始 → 執行 `winver`，應為 Windows Server 2022 Standard。
2. 開啟 **磁碟管理**：分割 3（D:，RAW）格式化為 NTFS、標籤設為 `VMachine`；C: 標籤改為 `System`（下一章）。
3. 修改電腦名稱為 `Host-01`：下一章用 **系統內容** 圖形介面改名，務必在升級網域控制站前完成。

## 疑難排解

| 現象 | 原因與處理 |
| --- | --- |
| 找不到任何磁碟機 | 缺儲存控制器驅動（本實驗機 Proxmox 用 SATA 不需驅動；實體機可能需 Intel RST／RAID 驅動，按「載入驅動程式」） |
| 一直進入舊系統 | 錯過「Press any key」；重開機並在啟動瞬間連按空白鍵 |
| 新增分割時大小欄無法輸入 | 先點欄位，用 `Home`、`Shift+End` 全選再打 `102400`（實測直接打字會附加在後面） |
| 刪除分割的確認框 | 預設焦點是「取消」，要按左邊「確定」 |
| 安裝很慢 | 網路儲存或傳統硬碟速度較慢；只要進度百分比持續增加就耐心等待 |
| 中文變亂碼／密碼打不進去 | 輸入法停在注音模式；按 Shift 切換為英數 |

::: details 指令做法（選用）：diskpart
若在遠端主控台無法操作圖形介面，可於安裝畫面按 `Shift + F10` 開命令提示字元，依序輸入（一個區塊一條）：

```cmd
diskpart
```

```cmd
list disk
```

```cmd
select disk 0
```

```cmd
clean
```

```cmd
create partition primary size=102400
```

```cmd
format quick fs=ntfs label=System
```

```cmd
assign letter=C
```

```cmd
create partition primary
```

```cmd
format quick fs=ntfs label=VMachine
```

```cmd
assign letter=D
```

```cmd
exit
```

114 年實測此路徑可用，但關閉命令提示字元後安裝程式的清單可能仍顯示舊分割，直接選第一列按下一步即可；115 主文已改為圖形介面流程。
:::

## 對應評分

> **第 4 項｜實體機名稱 Host-xx 及硬碟容量｜10 分**
> 安裝 Windows Server 2022，C: 100 GB（標籤 System），其餘全部為 D:（標籤 VMachine）；完成名稱 Host-01 與後續 VirtualBox 虛擬機建置。
