# 使用者與群組（第 5 項，10 分）

::: info 本章對應
第 5 項：依附表 B 建立所有使用者，逐一確認資料與表中完全一致。Host-xx 上包含 `IT01`–`IT50`（ITGroup，`IT2026@`）與 `Sales01`–`Sales100`（SalesGroup，`Sales2026@`）。
:::

::: tip 本章操作方式
OU 與群組使用 **Active Directory 使用者和電腦 (ADUC)** 圖形介面建立。先手動建立 IT 與 Sales 帳號各一個，熟悉每個設定畫面。其餘 148 個帳號用 **PowerShell 迴圈**批次建立，省去逐一操作 150 次的時間。

透過 **群組原則管理編輯器** 圖形介面關閉密碼複雜性原則。所有步驟都附有實際操作的截圖。
:::

## 帳號總表

| 裝置 | 帳號 | 群組 | 密碼 | Login Shell |
| --- | --- | --- | --- | --- |
| Host-01 | `IT01`–`IT50` | `ITGroup` | `IT2026@` | – |
| Host-01 | `Sales01`–`Sales100` | `SalesGroup` | `Sales2026@` | – |
| Fedora-01 | `RD01`–`RD100` | `RDGroup` | `RD2026@` | `/bin/bash` |
| NB-01 | `NBuser` | `Users` | `Skills2026@` | – |

> Host-01 的 150 個帳號依序放在 `OU=TYAI` 下的 `OU=IT` 與 `OU=Sales`，兩個群組也分別放在對應的 `OU=IT`、`OU=Sales`。試題只規定群組名稱，未規定 OU；由於 `OU=TYAI`、`IT`、`Sales`、`Computers` 已在 [AD DS 章](/guide/ad-ds) 用 ADUC 建好，本章直接沿用，不再重複建立。

## 步驟 1：用群組原則 GUI 關閉密碼複雜性（先做，否則 IT20／Sales20 會失敗）

試題只規定「如有需設定密碼而未規定者使用 `Skills@2026`」以及附表 B 密碼，**沒有另行規定網域密碼原則**。Windows 預設的密碼複雜性會擋下 `IT20` 與 `Sales20`（原因詳見下方「必看」），因此請先修改 Default Domain Policy：

1. 以 `TYAI\Administrator` 登入 Host-01，按 `Win+R` 執行 `gpmc.msc`，開啟 **群組原則管理**。
2. 在左側依序展開 `樹系: tyai.com.tw` → `網域` → `tyai.com.tw`，對 **Default Domain Policy** 按右鍵 → 點選 **編輯(E)…**，開啟 **群組原則管理編輯器**。
3. 在左側依序展開 `電腦設定` → `原則` → `Windows 設定` → `安全性設定` → `帳戶原則` → `密碼原則`。
4. 預設值如下圖所示：`密碼必須符合複雜性需求` 為 **已啟用**、`最小密碼長度` 為 7 個字元、`密碼最長使用期限` 42 天、`強制執行密碼歷程記錄` 24 個記憶的密碼。

![Default Domain Policy 的密碼原則預設值：密碼必須符合複雜性需求為已啟用、最小密碼長度 7 個字元](/img/users-01-gpo-default.png)

5. 在右側點兩下 **密碼必須符合複雜性需求** → 選擇 **已停用(S)** → 按 **確定**。回到清單後，狀態應變為「已停用」。

![密碼原則：密碼必須符合複雜性需求改為已停用](/img/users-02-gpo-complexity-off.png)

6. 最小密碼長度維持預設的 7 個字元即可（`IT2026@` 為 7 碼，剛好符合下限；`Sales2026@` 為 10 碼，兩者皆合規），其餘原則保持預設。關閉編輯器後，開啟系統管理員 PowerShell 執行 `gpupdate /force`。
   - **實測結果**：輸出顯示「電腦原則更新已成功完成」與「使用者原則更新已成功完成」。

::: details 指令做法（選用）：關閉複雜性
```powershell
Set-ADDefaultDomainPasswordPolicy -Identity tyai.com.tw -ComplexityEnabled $false
```
:::

## 步驟 2：用 ADUC 在對應 OU 建立群組

1. 開啟伺服器管理員 → 點選 **工具(T)** → **Active Directory 使用者和電腦**（或按 `Win+R` 輸入 `dsa.msc`）。
2. 在左側展開 `tyai.com.tw` → `TYAI`（裡面已有 `IT`、`Sales`、`Computers` 三個子 OU）。
3. 點選 `OU=IT`，在右側空白處按右鍵 → **新增(N)** → **群組**。
4. 確認 **新增物件 - 群組** 對話框上方顯示「建立在: tyai.com.tw/TYAI/IT」。群組名稱輸入 `ITGroup`，群組領域維持 **全域(G)**、群組類型維持 **安全性(S)** → 按 **確定**。

![新增物件 - 群組：建立在 tyai.com.tw/TYAI/IT，群組名稱 ITGroup，全域、安全性](/img/users-03-group-it-dialog.png)

5. 點選 `OU=Sales`，在右側空白處按右鍵 → **新增(N)** → **群組** → 名稱輸入 `SalesGroup`，同樣維持全域與安全性 → 按 **確定**。

![新增物件 - 群組：建立在 tyai.com.tw/TYAI/Sales，群組名稱 SalesGroup，全域、安全性](/img/users-04-group-sales-dialog.png)

::: details 指令做法（選用）：建立群組
```powershell
New-ADGroup -Name "ITGroup" -GroupScope Global -GroupCategory Security -Path "OU=IT,OU=TYAI,DC=tyai,DC=com,DC=tw"
```

```powershell
New-ADGroup -Name "SalesGroup" -GroupScope Global -GroupCategory Security -Path "OU=Sales,OU=TYAI,DC=tyai,DC=com,DC=tw"
```
:::

## 步驟 3：用 ADUC 手動各建立一個帳號（IT01、Sales01）

### 3.1 IT01（在 OU=IT）

1. 點選 `OU=IT`，在右側空白處按右鍵 → **新增(N)** → **使用者**。
2. 確認 **新增物件 - 使用者** 視窗顯示「建立在: tyai.com.tw/TYAI/IT」。名字(F) 輸入 `IT01`（全名(A) 會自動帶入 `IT01`），使用者登入名稱(U) 輸入 `IT01`，網域保持 `@tyai.com.tw` → 按 **下一步(N)**。

![新增物件 - 使用者：IT01，登入名稱 IT01@tyai.com.tw，建立在 OU=IT](/img/users-05-it01-identity.png)

3. 密碼(P) 與確認密碼(C) 皆輸入 `IT2026@`。**取消勾選**「使用者必須在下次登入時變更密碼(M)」，**勾選**「密碼永久有效(W)」，不要勾選「帳戶已停用(O)」→ 按 **下一步(N)**。
4. 在摘要頁確認顯示「全名: IT01」、「使用者登入名稱: IT01@tyai.com.tw」與「密碼永久有效。」→ 按 **完成**。

![新增物件 - 使用者密碼頁：IT2026@ 兩次、取消下次登入變更、勾選密碼永久有效](/img/users-06-it01-password.png)

![新增物件 - 使用者摘要：IT01、IT01@tyai.com.tw、密碼永久有效](/img/users-07-it01-summary.png)

5. 在右側清單點兩下 `IT01` → 開啟 **內容** → 切換到 **隸屬於** 分頁 → 按 **新增(D)…**。
6. 確認 **選取群組** 視窗的「從這個位置」為 `tyai.com.tw`，在「輸入物件名稱來選取」輸入 `ITGroup` → 按 **確定**。回到 **隸屬於** 分頁確認已出現 `ITGroup`（tyai.com.tw/TYAI/IT），再按 **確定** 儲存。

![IT01 內容的隸屬於分頁：已加入 ITGroup（tyai.com.tw/TYAI/IT）](/img/users-08-it01-group.png)

### 3.2 Sales01（在 OU=Sales）

7. 點選 `OU=Sales`，在右側空白處按右鍵 → **新增(N)** → **使用者**。
8. 名字(F) 輸入 `Sales01`（全名自動帶入 `Sales01`），使用者登入名稱(U) 輸入 `Sales01` → 按 **下一步(N)**。

![新增物件 - 使用者：Sales01，登入名稱 Sales01@tyai.com.tw，建立在 OU=Sales](/img/users-09-sales01-identity.png)

9. 密碼(P) 與確認密碼(C) 皆輸入 `Sales2026@`。取消勾選「使用者必須在下次登入時變更密碼(M)」，勾選「密碼永久有效(W)」→ 按 **下一步(N)** → 在摘要頁確認無誤後按 **完成**。

![新增物件 - 使用者密碼頁：Sales2026@ 兩次、取消下次登入變更、勾選密碼永久有效](/img/users-10-sales01-password.png)

![新增物件 - 使用者摘要：Sales01、Sales01@tyai.com.tw、密碼永久有效](/img/users-11-sales01-summary.png)

10. 點兩下 `Sales01` → **內容** → **隸屬於** → **新增(D)…** → 輸入 `SalesGroup` → 按 **確定**。確認清單已加入 `SalesGroup`（tyai.com.tw/TYAI/Sales）後，再按 **確定** 儲存。

![Sales01 內容的隸屬於分頁：已加入 SalesGroup（tyai.com.tw/TYAI/Sales）](/img/users-12-sales01-group.png)

## 步驟 4：用 PowerShell 迴圈批次建立其餘 148 個帳號

在 Host-01 對開始按鈕按右鍵 → **Windows PowerShell(系統管理員)**。以下整段是一個指令區塊：其中 `2..50` 與 `2..100` 從 2 開始，會略過前面手動建立的 `IT01` 與 `Sales01`；`{0:D2}` 會把 1 補零成 `01`、100 則維持 `100`，不可省略（否則會變成 `IT2` 而非 `IT02`）。

```powershell
$L = @(@("IT", "ITGroup", "IT2026@", 50), @("Sales", "SalesGroup", "Sales2026@", 100))
foreach ($x in $L) {
  2..$x[3] | ForEach-Object {
    $n = "{0:D2}" -f $_
    $u = $x[0] + $n
    New-ADUser -Name $u -SamAccountName $u -Path "OU=$($x[0]),OU=TYAI,DC=tyai,DC=com,DC=tw" -UserPrincipalName "$u@tyai.com.tw" -AccountPassword (ConvertTo-SecureString $x[2] -AsPlainText -Force) -Enabled $true -ChangePasswordAtLogon $false
    Add-ADGroupMember -Identity $x[1] -Members $u
  }
}
```

- **實測結果**：在 PowerShell 主控台貼入以分號分隔的單行等價指令後，全程無錯誤訊息，完成後提示字元回到 `PS C:\Users\Administrator>`。
- **補充說明**：手動建立的兩個帳號在精靈中有額外勾選「密碼永久有效」，迴圈建立的帳號則是設定 `-ChangePasswordAtLogon $false`（不強制下次登入變更密碼），其餘帳號資訊皆與附表 B 一致。

## 步驟 5：在 ADUC 與一行指令驗證

1. 回到 **Active Directory 使用者和電腦**，在右側清單按 `F5` 重新整理（切換到其他 OU 後若清單尚未出現新帳號，再按一次 `F5`）。
2. 點選 `OU=IT`：右側應可看到 `IT01`–`IT50` 與 `ITGroup`（ADUC 依字母排序，`ITGroup` 會排在 `IT50` 後方，可捲動檢視）。

![ADUC：OU=IT 底下的 IT01–IT50 帳號清單](/img/users-13-aduc-it.png)

3. 點選 `OU=Sales`：右側應可看到 `Sales01`–`Sales100` 與 `SalesGroup`。由於 ADUC 採用字串排序，`Sales100` 會排在 `Sales10` 之後、`Sales11` 之前，屬正常現象。

![ADUC：OU=Sales 底下的 Sales01–Sales100 帳號清單](/img/users-14-aduc-sales.png)

4. 點兩下 `ITGroup` → 切到 **成員** 分頁：清單第一筆為 `IT01`，捲到底為 `IT50`，來源皆在 `tyai.com.tw/TYAI/IT`。

![ITGroup 內容的成員分頁：IT01 起，來源 tyai.com.tw/TYAI/IT](/img/users-15-itgroup-members.png)

![ITGroup 內容的成員分頁捲到底：IT38–IT50](/img/users-16-itgroup-members-end.png)

5. 點兩下 `SalesGroup` → 切到 **成員** 分頁：清單從 `Sales01` 開始，捲到底可見 `Sales99` 等帳號（`Sales100` 依字母排序夾在 `Sales10` 後方），來源皆在 `tyai.com.tw/TYAI/Sales`。

![SalesGroup 內容的成員分頁：Sales01 起，來源 tyai.com.tw/TYAI/Sales](/img/users-17-salesgroup-members.png)

![SalesGroup 內容的成員分頁捲到底：Sales87–Sales99](/img/users-18-salesgroup-members-end.png)

6. 由於群組的 **成員** 分頁不顯示總數欄位，請在系統管理員 PowerShell 執行這一行指令確認數量：

```powershell
"IT users=" + (Get-ADUser -Filter "SamAccountName -like 'IT*'").Count + " Sales users=" + (Get-ADUser -Filter "SamAccountName -like 'Sales*'").Count + " ITGroup=" + (Get-ADGroupMember ITGroup).Count + " SalesGroup=" + (Get-ADGroupMember SalesGroup).Count
```

實測結果輸出：

```text
IT users=50 Sales users=100 ITGroup=50 SalesGroup=100
```

![PowerShell 一行計數實際輸出：IT users=50 Sales users=100 ITGroup=50 SalesGroup=100](/img/users-19-ps-counts.png)

## ⚠️ 必看：IT20 與 Sales20 會建不起來

Windows 預設的密碼複雜性原則規定「密碼不可包含帳號名稱」，偏偏這兩個帳號剛好撞到：

```text
IT2026@      ← 前 4 碼是 IT20
Sales2026@   ← 前 7 碼是 Sales20
```

如果沒有先關閉複雜性，建立 `IT20`、`Sales20` 時會跳出以下錯誤（114 版實測訊息）：

```text
New-ADUser : 密碼不符合網域的長度、複雜性或歷程記錄要求。
  + FullyQualifiedErrorId : ActiveDirectoryServer:1325
```

### 為什麼不能事後直接重跑

`New-ADUser` 會先建立帳號物件再設定密碼；當密碼被拒時，系統會留下一個沒有密碼且已停用的殘留帳號：

| 動作 | 結果 |
| --- | --- |
| 再跑一次 `New-ADUser` | `指定的帳戶已存在` |
| `Enable-ADAccount` | `ERROR_PASSWORD_RESTRICTION (0x52D)` |
| `Set-ADAccountPassword` | 同樣被複雜性原則擋下 |

### 解法

115 版已先依步驟 1 透過 GPMC 關閉複雜性，因此 `IT20` 與 `Sales20` 都能正常建立並啟用（已由上方 ADUC 清單與計數確認）。若不小心忘記先關閉，請在關閉原則後依序執行以下指令修復：

```powershell
Remove-ADUser IT20 -Confirm:$false
```

```powershell
New-ADUser -Name IT20 -SamAccountName IT20 -UserPrincipalName IT20@tyai.com.tw -Path "OU=IT,OU=TYAI,DC=tyai,DC=com,DC=tw" -AccountPassword (ConvertTo-SecureString "IT2026@" -AsPlainText -Force) -Enabled $true -ChangePasswordAtLogon $false
```

```powershell
Add-ADGroupMember ITGroup -Members IT20
```

Sales20 做法相同，只需換成 `OU=Sales`、`Sales20@tyai.com.tw`、密碼 `Sales2026@` 與群組 `SalesGroup`。

::: warning 115 沒有 RemoveID.ps1
114 年曾要求評分時執行 `RemoveID.ps1` 刪除單數學生帳號，但 115 試題與評分表**沒有這個要求**，請不要刪除任何附表 B 帳號。安裝 Fedora、Windows 11 時建立的本機帳號（本指南為 `labadmin`、`WKUSER`）不在附表 B 內，試題沒有要求刪除。評分前 `IT01`–`IT50` 與 `Sales01`–`Sales100` 必須全部存在且保持啟用。
:::

## 步驟 6：Fedora 與 NB 的帳號

| 裝置 | 做法 |
| --- | --- |
| Fedora-01 | `RD01`–`RD100`、`RDGroup`、`RD2026@`、shell `/bin/bash`，見 [Fedora 章](/guide/linux) 第 3 節（3.2 終端機迴圈） |
| NB-01 | 本機帳號 `NBuser`、`Skills2026@`，自動屬於內建本機 `Users` 群組，見 [NB 章](/guide/notebook) |

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 帳號變成 `IT1` | 未用 `{0:D2}` 補零 | 刪除錯誤帳號後重新建立。`Rename-ADObject` 只改顯示名稱，不會改登入帳號 |
| 建立到一半失敗 | 未先關閉密碼複雜性 | 回到步驟 1 關閉原則，再刪除並重建殘留帳號 |
| 群組成員數不對 | 迴圈的 `Add-ADGroupMember` 未執行完成 | 重新執行或逐一加入群組 |
| 密碼原則關閉失敗 | 修改到錯誤的 GPO | 確認修改的是 Default Domain Policy 的密碼原則，再執行 `gpupdate /force` |
| ADUC 看不到新建的 148 個帳號 | 畫面尚未重新整理 | 在右側清單按 `F5` 重新整理 |

## 對應評分

> **第 5 項**：建立附表 B 使用者，所有資訊須與附表 B 完全一致（帳號名稱、群組、密碼、啟用狀態）。
