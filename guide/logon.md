# 登入設定與自動啟動（第 5 項與試題參、二、8）

::: info 本章對應
第 5 項：NB-xx／WK-xx 可透過 AD 登入，且「登入後自動啟動檔案總管」。試題參、二、8（第 4 頁）：「加入網域之所有設備，皆關閉初次登入動畫及設定登入自動啟動檔案總管。」另外第 6 項要求把 `https://www.tyai.com.tw` 設為網域內瀏覽器的預設首頁，Windows 端以 Edge 群組原則設定，一併寫在本章。
:::

::: tip 本章使用哪一個 GPO
全部設定都寫在 **Default Domain Policy**。它已經連結在 `tyai.com.tw` 網域，會套用到所有加入網域的電腦與使用者；[使用者與群組章](/guide/users) 的密碼原則也在同一個 GPO，集中一個 GPO 比較好檢查。115 版沒有另建 GPO，也沒有改 **Default Domain Controllers Policy**。下列操作在 2026-12-23 於 Host-01 以滑鼠在「群組原則管理編輯器」實際點擊並截圖。
:::

::: tip 輸入英文前先看工作列
本機 Windows 的預設輸入法是中文，工作列顯示「中」時直接打路徑會變成全形字。按一下 `Shift` 讓工作列變成「英」再輸入英文、機碼路徑與網址。
:::

## 步驟 1：開啟群組原則管理並編輯 Default Domain Policy

1. 伺服器管理員 → **工具(T)** → **群組原則管理**（或在開始按鈕按右鍵 → **執行(R)**，輸入 `gpmc.msc`）。
2. 左側展開 **樹系: tyai.com.tw → 網域 → tyai.com.tw**。
3. 在 **Default Domain Policy** 按右鍵 → **編輯(E)…**，開啟「群組原則管理編輯器」。

![群組原則管理：Default Domain Policy 已連結 tyai.com.tw](/img/logon-01-gpmc-policy.png)

![Default Domain Policy 右鍵選單：編輯(E)…](/img/logon-02-gpo-edit-menu.png)

## 步驟 2：關閉初次登入動畫（電腦設定）

4. 在「群組原則管理編輯器」左側展開：
   **電腦設定 → 原則 → 系統管理範本 → 系統 → 登入**。
5. 右側清單雙擊 **顯示首次登入動畫**。
6. 在設定視窗點選 **已停用(D)** → **套用(A)** → **確定**。
7. 回到清單確認「顯示首次登入動畫」的 **狀態** 欄為 **已停用**。

![電腦設定 → 原則 → 系統管理範本 → 系統 → 登入，找到「顯示首次登入動畫」](/img/logon-04-computer-logon.png)

![顯示首次登入動畫內容：選「已停用(D)」後按套用 → 確定](/img/logon-05-anim-dialog.png)

![回到清單：「顯示首次登入動畫」狀態為「已停用」](/img/logon-06-anim-set.png)

::: tip 原則說明
這個原則控制使用者第一次登入時是否看到全螢幕「正在為您準備」動畫；設定視窗的說明也註明「在伺服器上不會顯示首次登入動畫，因此這個原則沒有影響」，所以效果主要呈現在 WK-01、NB-01 等用戶端。
:::

## 步驟 3：登入後自動啟動檔案總管（使用者設定）

8. 左側改展開：
   **使用者設定 → 原則 → 系統管理範本 → 系統 → 登入**。
9. 右側清單雙擊 **在使用者登入時執行這些程式**。
10. 點選 **已啟用(E)**，再按 **顯示…**。
11. 在「顯示內容」視窗的「在登入時執行的項目」下方 `*` 新列輸入 `explorer.exe`，按 **確定(O)**。
12. 回到原則視窗按 **套用(A)** → **確定**，確認狀態欄為 **已啟用**。再按一次 **顯示…** 可看到 `explorer.exe` 仍在清單中。

![使用者設定 → 系統管理範本 → 系統 → 登入清單（3 個設定）](/img/logon-08-user-logon-list.png)

![「在使用者登入時執行這些程式」：選已啟用(E)，再按顯示…](/img/logon-09-run-programs-enabled.png)

![「顯示內容」清單中已儲存 explorer.exe](/img/logon-10-run-programs-show.png)

::: warning 主視窗清單方塊的顯示差異
本次在 Host-01 遠端主控台操作時，原則視窗左下的「在登入時執行的項目」方塊沒有重繪、看起來空白；按 **顯示…** 可確認 `explorer.exe` 已存進清單，套用後 `gpupdate` 也把值寫入使用者原則登錄檔（見步驟 5）。以原則狀態（已啟用）與登錄值為準。
:::

::: warning 只選一種自動啟動方式
題目要求「登入後自動啟動檔案總管」。用 GPO 的「在使用者登入時執行這些程式」即可一次套用到所有網域使用者；不要再另外放啟動資料夾捷徑或登錄 `Run` 值，否則可能開出兩個檔案總管視窗。
:::

## 步驟 4：設定 Edge 預設首頁（GPP 登錄）

Windows Server 2022 內建的 **系統管理範本** 沒有 Microsoft Edge 節點（電腦設定與使用者設定的範本根清單都只有 `[開始] 功能表和工作列`、Windows 元件、印表機、伺服器等類別）；考場又沒有網際網路可下載 Edge ADMX。因此改用「電腦設定 → 喜好設定 → Windows 設定 → 登錄」直接寫 Edge 的群組原則機碼。

![電腦設定 → 系統管理範本：沒有 Microsoft Edge 節點](/img/logon-03-admx-computer-no-edge.png)

![使用者設定 → 系統管理範本：也沒有 Microsoft Edge 節點](/img/logon-07-admx-user-no-edge.png)

13. 左側展開 **電腦設定 → 喜好設定 → Windows 設定**，點選 **登錄**。
14. 在右側空白處按右鍵 → **新增(N)** → **登錄項目(R)…**。
15. 在「新增登錄內容」視窗確認 **動作(T)** 為 **更新**、**Hive(H)** 為 `HKEY_LOCAL_MACHINE`，填入下列 5 筆後按 **確定**；每一筆都重新在右側空白處按右鍵新增。

![電腦設定 → 喜好設定 → Windows 設定：雙擊「登錄」](/img/logon-11-prefs-registry.png)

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
`RestoreOnStartup = 4` 代表 Edge 啟動時開啟指定網頁；`RestoreOnStartupURLs` 是子機碼，值名稱 `1` 是第一個要開啟的網址（不是把 `1` 當成子機碼）。`HomepageLocation` 設定首頁，`HomepageIsNewTabPage = 0` 表示首頁不是新分頁，`ShowHomeButton = 1` 會顯示首頁按鈕。
:::

## 步驟 5：在 Host-01 套用與驗證（115 實測）

16. 在開始按鈕按右鍵 → **Windows PowerShell (系統管理員)(A)**，執行 `gpupdate /force`，確認電腦原則與使用者原則都更新成功。

```powershell
gpupdate /force
```

![gpupdate /force：電腦原則更新已成功完成、使用者原則更新已成功完成](/img/logon-20-gpupdate.png)

17. 用 `gpresult /r /scope computer` 查看電腦套用的 GPO，應包含 Default Domain Policy（主機是網域控制站，所以另外還有 Default Domain Controllers Policy）。

```powershell
gpresult /r /scope computer
```

![gpresult 電腦設定：已套用的群組原則物件包含 Default Domain Policy](/img/logon-21-gpresult-computer.png)

18. 用 `gpresult /r` 查看使用者套用的 GPO，也應看到 Default Domain Policy。

![gpresult 使用者設定：已套用的群組原則物件為 Default Domain Policy](/img/logon-22-gpresult-user.png)

19. 開啟 **登錄編輯程式**，展開 `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Microsoft\Edge`，確認 4 個值；再展開 `RestoreOnStartupURLs`，確認值 `1` 為網址。

![登錄編輯程式：HKLM\SOFTWARE\Policies\Microsoft\Edge 的 4 個值](/img/logon-23-regedit-edge.png)

![登錄編輯程式：RestoreOnStartupURLs 的值 1 = https://www.tyai.com.tw](/img/logon-24-regedit-urls.png)

20. 最後用一行查詢核對三個位置的原則結果：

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

實際輸出重點：

- `EnableFirstLogonAnimation` = `REG_DWORD 0x0`
- `HKCU\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer\Run` 的值 `1` = `REG_SZ explorer.exe`
- `HKLM\SOFTWARE\Policies\Microsoft\Edge`：`HomepageLocation` = `https://www.tyai.com.tw`、`RestoreOnStartup` = `0x4`、`HomepageIsNewTabPage` = `0x0`、`ShowHomeButton` = `0x1`
- `...\Edge\RestoreOnStartupURLs`：值 `1` = `https://www.tyai.com.tw`

::: tip 115 用戶端實測（2026-12-25 WK-01）
115 在 WK-01 加入 `tyai.com.tw` 後，以網域帳號 `TYAI\IT01`／`IT2026@` 首次登入實測：登入畫面為靜態 **Preparing Windows**，沒有全螢幕初次登入動畫（[WK 章](/guide/wk) `wk-21-preparing-windows.png`）；登入桌面後 **File Explorer** 自動開啟在 Quick access（`wk-22-explorer-auto.png`）；完成 Edge 首次啟動歡迎頁後，Edge 自動開啟 `https://www.tyai.com.tw`，顯示藍色 H3 頁面且無憑證警告（`wk-23-edge-homepage.png`）。三個原則效果在 WK-01 都已確認；NB-01（實體筆電）仍為 **未實測**（本章 notebook 說明）。
:::

::: details 指令做法（選用）：設定 GPO 登錄值（未實測）
以下 PowerShell 是圖形介面的等效寫法，115 本輪全程用 GUI，指令未執行；「在使用者登入時執行這些程式」仍建議照步驟 3 用 GUI 設定。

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
- [x] Default Domain Policy 的「在使用者登入時執行這些程式」狀態為「已啟用」，項目 `explorer.exe`（115 Host-01 已確認）
- [x] Edge 五個原則值已寫入 Default Domain Policy 並套用到 Host-01 登錄檔（115 Host-01 已確認）
- [x] `gpupdate /force` 電腦與使用者原則都更新成功；`gpresult /r` 顯示 Default Domain Policy 已套用（115 Host-01 已確認）
- [x] WK-01 登入時沒有全螢幕初次登入動畫（115 實測，見 [WK 章](/guide/wk)）
- [x] WK-01 登入後自動開啟檔案總管（115 實測）
- [ ] NB-01 登入動畫與檔案總管自動啟動（未實測）
- [x] WK-01 Edge 首次啟動設定完成後開啟首頁 `https://www.tyai.com.tw`（115 實測，見 [WK 章](/guide/wk)）
- [ ] 所有網域設備重新開機後仍套用同一 GPO（未實測）

## 實測紀錄

- 2026-12-23 於 Host-01 操作，全部以 GUI 完成：在 `gpmc.msc` 編輯 Default Domain Policy，設定電腦設定「顯示首次登入動畫」= 已停用、使用者設定「在使用者登入時執行這些程式」= 已啟用（`explorer.exe`），以及 GPP 登錄的 Edge 五個值。
- 實際以 PowerShell 執行 `gpupdate /force`、`gpresult /r`、`gpresult /r /scope computer` 與三行 `reg query` 核對；另在 `regedit` 逐層展開確認 Edge 與 RestoreOnStartupURLs 值。對應截圖為本章 `logon-01` 至 `logon-25`。
- 未操作 `rsop.msc`；Host-01 未重新登入；WK-01 已加入網域並以 `TYAI\IT01` 首次登入實測，確認無初次登入動畫、登入自動開啟檔案總管、Edge 首頁載入 `https://www.tyai.com.tw`；NB-01 尚未建立，NB-01 的效果為未實測。
