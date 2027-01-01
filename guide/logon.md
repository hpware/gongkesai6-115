# 登入設定與自動啟動（第 5 項與試題參、二、8）

::: info 本章對應
- 第 5 項：NB-xx／WK-xx 可透過 AD 登入，且「登入後自動啟動檔案總管」。
- 試題參、二、8（第 4 頁）：「加入網域之所有設備，皆關閉初次登入動畫及設定登入自動啟動檔案總管。」
- 第 6 項：將 `https://www.tyai.com.tw` 設為網域內瀏覽器的預設首頁；Windows 端透過 Edge 群組原則設定，一併收錄於本章。
:::

::: tip 本章使用哪一個 GPO
本章所有設定都集中在 **Default Domain Policy**。它已連結到 `tyai.com.tw` 網域，會自動套用到所有加入網域的電腦與使用者。

[使用者與群組章](/guide/users) 的密碼原則也在同一個 GPO 中，方便一起檢查。115 版沒有另建 GPO，也沒有修改 **Default Domain Controllers Policy**。
- **實測結果**：2026-12-23 在 Host-01 用滑鼠操作「群組原則管理編輯器」，逐步完成以下設定並截圖。
:::

::: tip 輸入英文前先看工作列
本機 Windows 預設為中文輸入法，工作列顯示「中」時直接輸入路徑會變成全形字。請先按一下 `Shift`，確認工作列切換為「英」之後，再輸入英文、機碼路徑與網址。
:::

## 步驟 1：開啟群組原則管理並編輯 Default Domain Policy

1. 開啟伺服器管理員 → 點選 **工具(T)** → **群組原則管理**（或在開始按鈕按右鍵 → **執行(R)**，輸入 `gpmc.msc`）。
2. 在左側依序展開 **樹系: tyai.com.tw → 網域 → tyai.com.tw**。
3. 對 **Default Domain Policy** 按右鍵 → 點選 **編輯(E)…**，開啟「群組原則管理編輯器」。

![群組原則管理：Default Domain Policy 已連結 tyai.com.tw](/img/logon-01-gpmc-policy.png)

![Default Domain Policy 右鍵選單：編輯(E)…](/img/logon-02-gpo-edit-menu.png)

## 步驟 2：關閉初次登入動畫（電腦設定）

4. 在「群組原則管理編輯器」左側依序展開：
   **電腦設定 → 原則 → 系統管理範本 → 系統 → 登入**。
5. 在右側清單點兩下 **顯示首次登入動畫**。
6. 在設定視窗中點選 **已停用(D)** → 按 **套用(A)** → 按 **確定**。
7. 回到清單，確認「顯示首次登入動畫」的 **狀態** 欄已變為 **已停用**。

![電腦設定 → 原則 → 系統管理範本 → 系統 → 登入，找到「顯示首次登入動畫」](/img/logon-04-computer-logon.png)

![顯示首次登入動畫內容：選「已停用(D)」後按套用 → 確定](/img/logon-05-anim-dialog.png)

![回到清單：「顯示首次登入動畫」狀態為「已停用」](/img/logon-06-anim-set.png)

::: tip 原則說明
這個原則控制使用者第一次登入時，是否顯示全螢幕的「正在為您準備」動畫。設定視窗的說明也註明「在伺服器上不會顯示首次登入動畫，因此這個原則沒有影響」，所以效果主要會呈現在 WK-01、NB-01 等用戶端電腦上。
:::

## 步驟 3：登入後自動啟動檔案總管（使用者設定）

::: info 只對網域帳號有效
這是網域的使用者原則，以 `TYAI\IT01` 等網域帳號登入才會套用；本機帳號（例如 `.\NBuser`）登入不會自動開啟。評分表第 5 項檢查的是「透過 AD 登入」後的結果。
:::

8. 在左側改展開：
   **使用者設定 → 原則 → 系統管理範本 → 系統 → 登入**。
9. 在右側清單點兩下 **當使用者登入時執行這些程式**。
10. 點選 **已啟用(E)**，接著按 **顯示…**。
11. 在「顯示內容」視窗中，於「在登入時執行的項目」下方 `*` 新列輸入 `explorer.exe`，再按 **確定(O)**。
12. 回到原則視窗按 **套用(A)** → **確定**，確認狀態欄顯示為 **已啟用**。若要複查，在清單再點兩下這個原則，按 **顯示…** 確認有 `explorer.exe`。

![使用者設定 → 系統管理範本 → 系統 → 登入清單（3 個設定）](/img/logon-08-user-logon-list.png)

![「當使用者登入時執行這些程式」：選已啟用(E)，再按顯示…](/img/logon-09-run-programs-enabled.png)

![「顯示內容」清單中已儲存 explorer.exe](/img/logon-10-run-programs-show.png)

::: warning 主視窗清單方塊的顯示差異
實測時在 Host-01 遠端主控台操作，原則視窗左下角的「在登入時執行的項目」方塊沒有重繪，看起來是空白的。請再按 **顯示…** 確認 `explorer.exe` 仍在清單中即可；套用後執行 `gpupdate` 也會正常將值寫入使用者原則登錄檔（見步驟 5）。請以原則狀態（已啟用）與登錄值為準。
:::

::: warning 只選一種自動啟動方式
題目要求「登入後自動啟動檔案總管」。透過 GPO 的「當使用者登入時執行這些程式」就能一次套用到所有網域使用者；請勿另外在啟動資料夾放捷徑或新增登錄 `Run` 值，以免登入時重複開啟兩個檔案總管視窗。
:::

## 步驟 4：設定 Edge 預設首頁（GPP 登錄）

試題寫的是「網域內瀏覽器的預設首頁」。本指南設定已加入網域的 WK-01、NB-01 的 Edge；Fedora-01 沒有加入網域，不受這項原則影響。若評審要求 Fedora-01 也要設定，可在 Firefox 的 **Settings → Home** 自訂首頁（未實測）。

Windows Server 2022 內建的 **系統管理範本** 不包含 Microsoft Edge 節點（電腦設定與使用者設定的範本根清單都只有 `[開始] 功能表和工作列`、Windows 元件、印表機、伺服器等類別），而考場又沒有網際網路可下載 Edge ADMX。因此我們改用「電腦設定 → 喜好設定 → Windows 設定 → 登錄」，直接寫入 Edge 的群組原則機碼。

![電腦設定 → 系統管理範本：沒有 Microsoft Edge 節點](/img/logon-03-admx-computer-no-edge.png)

![使用者設定 → 系統管理範本：也沒有 Microsoft Edge 節點](/img/logon-07-admx-user-no-edge.png)

13. 在左側展開 **電腦設定 → 喜好設定 → Windows 設定**，點選 **登錄**。
14. 在右側空白處按右鍵 → 點選 **新增(N)** → **登錄項目(R)…**。
15. 在「新登錄內容」視窗中，確認 **動作(T)** 為 **更新**、**Hive(H)** 為 `HKEY_LOCAL_MACHINE`，依下表填入 5 筆資料並按 **確定**；每新增一筆，都重新在右側空白處按右鍵操作。

![電腦設定 → 喜好設定 → Windows 設定：連按兩下「登錄」](/img/logon-11-prefs-registry.png)

![登錄清單一開始沒有項目；右側空白處右鍵 → 新增(N) → 登錄項目](/img/logon-13-reg-new-menu.png)

| 機碼路徑(K) | 值名稱(F)（不勾「預設」） | 數值類型(V) | 數值資料(L) |
| --- | --- | --- | --- |
| `SOFTWARE\Policies\Microsoft\Edge` | `HomepageLocation` | `REG_SZ` | `https://www.tyai.com.tw` |
| `SOFTWARE\Policies\Microsoft\Edge` | `RestoreOnStartup` | `REG_DWORD` | `4` |
| `SOFTWARE\Policies\Microsoft\Edge\RestoreOnStartupURLs` | `1` | `REG_SZ` | `https://www.tyai.com.tw` |
| `SOFTWARE\Policies\Microsoft\Edge` | `HomepageIsNewTabPage` | `REG_DWORD` | `0` |
| `SOFTWARE\Policies\Microsoft\Edge` | `ShowHomeButton` | `REG_DWORD` | `1` |

![新增登錄內容：HomepageLocation = https://www.tyai.com.tw（REG_SZ）](/img/logon-14-reg-homepage.png)

![新增登錄內容：RestoreOnStartup = 4（REG_DWORD）](/img/logon-15-reg-restore.png)

![新增登錄內容：機碼 RestoreOnStartupURLs、值名稱 1 = https://www.tyai.com.tw（REG_SZ）](/img/logon-16-reg-restore-urls.png)

![新增登錄內容：HomepageIsNewTabPage = 0（REG_DWORD）](/img/logon-17-reg-newtab.png)

![新增登錄內容：ShowHomeButton = 1（REG_DWORD）](/img/logon-18-reg-showhome.png)

![Default Domain Policy 登錄清單：5 筆 Edge 原則都已建立](/img/logon-19-reg-list.png)

::: tip 這五個值的意義
- `RestoreOnStartup = 4`：設定 Edge 啟動時開啟指定網頁清單。
- `RestoreOnStartupURLs`：這是子機碼，底下的值名稱 `1` 代表第一個要開啟的網址（注意不要把 `1` 建成子機碼）。
- `HomepageLocation`：指定首頁網址。
- `HomepageIsNewTabPage = 0`：表示首頁不使用「新分頁」。
- `ShowHomeButton = 1`：在工具列顯示首頁按鈕。
:::

## 步驟 5：在 Host-01 套用與驗證（115 實測）

16. 在開始按鈕按右鍵 → 點選 **Windows PowerShell (系統管理員)(A)**，執行 `gpupdate /force`，確認電腦原則與使用者原則皆更新成功。

```powershell
gpupdate /force
```

![gpupdate /force：電腦原則更新已成功完成、使用者原則更新已成功完成](/img/logon-20-gpupdate.png)

17. 執行 `gpresult /r /scope computer` 檢查電腦已套用的 GPO，清單中應包含 Default Domain Policy（因為 Host-01 是網域控制站，也會同時列出 Default Domain Controllers Policy）。

```powershell
gpresult /r /scope computer
```

![gpresult 電腦設定：已套用的群組原則物件包含 Default Domain Policy](/img/logon-21-gpresult-computer.png)

18. 執行 `gpresult /r` 檢查使用者已套用的 GPO，同樣應看到 Default Domain Policy。

![gpresult 使用者設定：已套用的群組原則物件為 Default Domain Policy](/img/logon-22-gpresult-user.png)

19. 開啟 **登錄編輯程式**，依序展開 `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Microsoft\Edge` 確認 4 個值，再展開子機碼 `RestoreOnStartupURLs` 確認值 `1` 為指定網址。

![登錄編輯程式：HKLM\SOFTWARE\Policies\Microsoft\Edge 的 4 個值](/img/logon-23-regedit-edge.png)

![登錄編輯程式：RestoreOnStartupURLs 的值 1 = https://www.tyai.com.tw](/img/logon-24-regedit-urls.png)

20. 最後執行以下三行查詢指令，一次核對三個位置的原則結果：

```powershell
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System" /v EnableFirstLogonAnimation
```

```powershell
reg query "HKCU\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer\Run"
```

```powershell
reg query "HKLM\SOFTWARE\Policies\Microsoft\Edge" /s
```

![命令列查詢結果：EnableFirstLogonAnimation=0x0、Explorer\Run 值 1=explorer.exe、Edge 五個值](/img/logon-25-reg-query.png)

實測結果重點：

- `EnableFirstLogonAnimation` = `REG_DWORD 0x0`
- `HKCU\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer\Run` 的值 `1` = `REG_SZ explorer.exe`
- `HKLM\SOFTWARE\Policies\Microsoft\Edge`：`HomepageLocation` = `https://www.tyai.com.tw`、`RestoreOnStartup` = `0x4`、`HomepageIsNewTabPage` = `0x0`、`ShowHomeButton` = `0x1`
- `...\Edge\RestoreOnStartupURLs`：值 `1` = `https://www.tyai.com.tw`

::: tip 115 用戶端實測（2026-12-25 WK-01）
WK-01 加入 `tyai.com.tw` 後，以網域帳號 `TYAI\IT01`／`IT2026@` 首次登入的實測結果如下：
- **初次登入動畫**：登入畫面為靜態 **Preparing Windows**，沒有出現全螢幕動畫（見 [WK 章](/guide/wk) `wk-21-preparing-windows.png`）。
- **自動啟動檔案總管**：進入桌面後，**File Explorer** 自動開啟並停在 Quick access（`wk-22-explorer-auto.png`）。
- **Edge 首頁**：完成 Edge 首次啟動歡迎頁後，自動載入 `https://www.tyai.com.tw`，顯示藍色 H3 頁面且無憑證警告（`wk-23-edge-homepage.png`）。

上述三項原則在 WK-01 上皆已確認生效；NB-01（VirtualBox 代替）已實測加入網域後登入會自動開啟檔案總管與 Edge 首頁 `https://www.tyai.com.tw`（見 [NB 章](/guide/notebook) 第 2、5 節）；2027-01-01 另以首次登入 NB-01 的 `TYAI\IT07` 確認登入畫面為靜態 `Welcome`／`Preparing Windows`，未出現全螢幕初次登入動畫或隱私權設定頁。
:::

::: details 指令做法（選用）：設定 GPO 登錄值（未實測）
以下 PowerShell 為上述圖形介面的等效寫法，115 本輪全程採 GUI 操作，指令未實際執行。這些指令**不包含**登入自動啟動檔案總管，仍須完成步驟 3。

```powershell
Set-GPRegistryValue -Name "Default Domain Policy" -Key "HKLM\Software\Microsoft\Windows\CurrentVersion\Policies\System" -ValueName EnableFirstLogonAnimation -Type DWord -Value 0
```

```powershell
Set-GPRegistryValue -Name "Default Domain Policy" -Key "HKLM\SOFTWARE\Policies\Microsoft\Edge" -ValueName HomepageLocation -Type String -Value "https://www.tyai.com.tw"
```

```powershell
Set-GPRegistryValue -Name "Default Domain Policy" -Key "HKLM\SOFTWARE\Policies\Microsoft\Edge" -ValueName RestoreOnStartup -Type DWord -Value 4
```

```powershell
Set-GPRegistryValue -Name "Default Domain Policy" -Key "HKLM\SOFTWARE\Policies\Microsoft\Edge\RestoreOnStartupURLs" -ValueName "1" -Type String -Value "https://www.tyai.com.tw"
```

```powershell
Set-GPRegistryValue -Name "Default Domain Policy" -Key "HKLM\SOFTWARE\Policies\Microsoft\Edge" -ValueName HomepageIsNewTabPage -Type DWord -Value 0
```

```powershell
Set-GPRegistryValue -Name "Default Domain Policy" -Key "HKLM\SOFTWARE\Policies\Microsoft\Edge" -ValueName ShowHomeButton -Type DWord -Value 1
```
:::

## 驗證清單

- [x] Default Domain Policy 的「顯示首次登入動畫」狀態為「已停用」（115 Host-01 已確認）
- [x] Default Domain Policy 的「當使用者登入時執行這些程式」狀態為「已啟用」，項目 `explorer.exe`（115 Host-01 已確認）
- [x] Edge 五個原則值已寫入 Default Domain Policy 並套用到 Host-01 登錄檔（115 Host-01 已確認）
- [x] `gpupdate /force` 電腦與使用者原則皆更新成功；`gpresult /r` 顯示 Default Domain Policy 已套用（115 Host-01 已確認）
- [x] WK-01 登入時沒有全螢幕初次登入動畫（115 實測，見 [WK 章](/guide/wk)）
- [x] WK-01 登入後自動開啟檔案總管（115 實測）
- [x] NB-01 登入後自動開啟檔案總管（115 實測；2027-01-01 首次登入 `TYAI\IT07` 確認無初次登入動畫）
- [x] WK-01 Edge 首次啟動設定完成後自動開啟首頁 `https://www.tyai.com.tw`（115 實測，見 [WK 章](/guide/wk)）
- [ ] 所有網域設備重新開機後仍套用同一 GPO（未實測）

## 實測紀錄

- **2026-12-23（Host-01）**：全程以 GUI 在 `gpmc.msc` 編輯 Default Domain Policy，完成電腦設定「顯示首次登入動畫」= 已停用、使用者設定「當使用者登入時執行這些程式」= 已啟用（`explorer.exe`），以及 GPP 登錄的 Edge 五個值。
- **本機核對**：以 PowerShell 執行 `gpupdate /force`、`gpresult /r`、`gpresult /r /scope computer` 與三行 `reg query` 檢查，並於 `regedit` 逐層確認 Edge 與 RestoreOnStartupURLs 機碼值（對應截圖 `logon-01` 至 `logon-25`）。
- **未實測與用戶端狀態**：未操作 `rsop.msc`，Host-01 本機未重新登入；WK-01 已加入網域並以 `TYAI\IT01` 首次登入實測，確認無初次登入動畫、登入自動開啟檔案總管且 Edge 首頁載入 `https://www.tyai.com.tw`；NB-01（VirtualBox 代替）也已於 2026-12-25 實測登入後自動開啟檔案總管（`nb-14`）與 Edge 首頁 `https://www.tyai.com.tw`（`nb-41`）；2027-01-01 以首次登入 NB-01 的 `TYAI\IT07` 確認登入畫面為靜態 `Welcome`／`Preparing Windows`，未出現全螢幕初次登入動畫或隱私權設定頁。
