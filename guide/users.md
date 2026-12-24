# 使用者與群組（第 5 項，10 分）

::: info 本章對應
第 5 項：建立附表 B 的所有使用者，資訊須與附表 B 完全一致。Host-xx 上有 `IT01`–`IT50`（ITGroup，`IT2026@`）與 `Sales01`–`Sales100`（SalesGroup，`Sales2026@`）。
:::

::: tip 本章操作方式
OU 與群組用 **Active Directory 使用者和電腦 (ADUC)** 圖形介面建立；先各手動建立一個 IT、Sales 帳號示範完整對話框，其餘 148 個帳號用一段**短 PowerShell 迴圈**批次建立（150 個帳號沒有合理的純 GUI 做法）。密碼複雜性原則透過 **群組原則管理編輯器** 圖形介面關閉，全部都有實際截圖。
:::

## 帳號總表

| 裝置 | 帳號 | 群組 | 密碼 | Login Shell |
| --- | --- | --- | --- | --- |
| Host-01 | `IT01`–`IT50` | `ITGroup` | `IT2026@` | – |
| Host-01 | `Sales01`–`Sales100` | `SalesGroup` | `Sales2026@` | – |
| Fedora-01 | `RD01`–`RD100` | `RDGroup` | `RD2026@` | `/bin/bash` |
| NB-01 | `NBuser` | `Users` | `Skills2026@` | – |

> Host-01 的 150 個帳號依序放在 `OU=TYAI` 下的 `OU=IT`、`OU=Sales`；兩個群組分別放在對應的 `OU=IT`、`OU=Sales`。試題只規定群組名稱，沒有規定 OU；`OU=TYAI`、`IT`、`Sales`、`Computers` 已在 [AD DS 章](/guide/ad-ds) 用 ADUC 建好，本章直接沿用，不重複建立。

## 步驟 1：用群組原則 GUI 關閉密碼複雜性（先做，否則 IT20／Sales20 會失敗）

試題只規定「如有需設定密碼而未規定者使用 `Skills@2026`」與附表 B 密碼，**沒有另行規定網域密碼原則**。Windows 預設的密碼複雜性會擋下 `IT20`、`Sales20`（原因見下方「必看」），所以先改 Default Domain Policy：

1. 以 `TYAI\Administrator` 登入 Host-01，按 `Win+R` 執行 `gpmc.msc` 開啟 **群組原則管理**。
2. 左側展開 `樹系: tyai.com.tw` → `網域` → `tyai.com.tw` → 對 **Default Domain Policy** 按右鍵 → **編輯(E)…**，開啟 **群組原則管理編輯器**。
3. 左側依序展開 `電腦設定` → `原則` → `Windows 設定` → `安全性設定` → `帳戶原則` → `密碼原則`。
4. 預設值如圖：`密碼必須符合複雜性需求` 為 **已啟用**、`最小密碼長度` 為 7 個字元、`密碼最長使用期限` 42 天、`強制執行密碼歷程記錄` 24 個記憶的密碼。

![Default Domain Policy 的密碼原則預設值：密碼必須符合複雜性需求為已啟用、最小密碼長度 7 個字元](/img/users-01-gpo-default.png)

5. 雙擊 **密碼必須符合複雜性需求** → 選 **已停用(S)** → **確定**。清單變成「已停用」。

![密碼原則：密碼必須符合複雜性需求改為已停用](/img/users-02-gpo-complexity-off.png)

6. 最小密碼長度維持預設 7 個字元即可（`IT2026@` 為 7 碼，剛好等於下限；`Sales2026@` 為 10 碼，兩者皆合規），其餘原則維持預設。關閉編輯器後在系統管理員 PowerShell 執行 `gpupdate /force`（本次輸出「電腦原則更新已成功完成」「使用者原則更新已成功完成」）。

::: details 指令做法（選用）：關閉複雜性
```powershell
Set-ADDefaultDomainPasswordPolicy -Identity tyai.com.tw -ComplexityEnabled $false
```
:::

## 步驟 2：用 ADUC 在對應 OU 建立群組

1. 伺服器管理員 → **工具(T)** → **Active Directory 使用者和電腦**（或 `Win+R` 輸入 `dsa.msc`）。
2. 左側展開 `tyai.com.tw` → `TYAI`（`IT`、`Sales`、`Computers` 三個子 OU 已存在）。
3. 點 `OU=IT` → 在右側空白處按右鍵 → **新增(N)** → **群組**。
4. **新增物件 - 群組** 對話框會顯示「建立在: tyai.com.tw/TYAI/IT」；群組名稱輸入 `ITGroup`，群組領域保持 **全域(G)**、群組類型保持 **安全性(S)** → **確定**。

![新增物件 - 群組：建立在 tyai.com.tw/TYAI/IT，群組名稱 ITGroup，全域、安全性](/img/users-03-group-it-dialog.png)

5. 點 `OU=Sales` → 右側空白處按右鍵 → **新增(N)** → **群組** → 名稱 `SalesGroup`、全域、安全性 → **確定**。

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

1. 點 `OU=IT` → 右側空白處按右鍵 → **新增(N)** → **使用者**。
2. **新增物件 - 使用者** 視窗顯示「建立在: tyai.com.tw/TYAI/IT」。名字(F) 輸入 `IT01`（全名(A) 自動帶成 `IT01`），使用者登入名稱(U) 輸入 `IT01`，網域為 `@tyai.com.tw` → **下一步(N)**。

![新增物件 - 使用者：IT01，登入名稱 IT01@tyai.com.tw，建立在 OU=IT](/img/users-05-it01-identity.png)

3. 密碼(P) 與確認密碼(C) 都輸入 `IT2026@`；**取消勾選**「使用者必須在下次登入時變更密碼(M)」，**勾選**「密碼永久有效(W)」，不勾「帳戶已停用(O)」→ **下一步(N)**。
4. 確認摘要顯示「全名: IT01」「使用者登入名稱: IT01@tyai.com.tw」「密碼永久有效。」→ **完成**。

![新增物件 - 使用者密碼頁：IT2026@ 兩次、取消下次登入變更、勾選密碼永久有效](/img/users-06-it01-password.png)

![新增物件 - 使用者摘要：IT01、IT01@tyai.com.tw、密碼永久有效](/img/users-07-it01-summary.png)

5. 在右側雙擊 `IT01` → **內容** → 切到 **隸屬於** 分頁 → **新增(D)…**。
6. **選取群組** 視窗「從這個位置」為 `tyai.com.tw`；在「輸入物件名稱來選取」輸入 `ITGroup` → **確定**。回到 **隸屬於** 分頁可見 `ITGroup`（tyai.com.tw/TYAI/IT）已加入，再按 **確定** 儲存。

![IT01 內容的隸屬於分頁：已加入 ITGroup（tyai.com.tw/TYAI/IT）](/img/users-08-it01-group.png)

### 3.2 Sales01（在 OU=Sales）

7. 點 `OU=Sales` → 右側空白處按右鍵 → **新增(N)** → **使用者**。
8. 名字(F) 輸入 `Sales01`（全名自動 `Sales01`），使用者登入名稱(U) 輸入 `Sales01` → **下一步(N)**。

![新增物件 - 使用者：Sales01，登入名稱 Sales01@tyai.com.tw，建立在 OU=Sales](/img/users-09-sales01-identity.png)

9. 密碼(P) 與確認密碼(C) 都輸入 `Sales2026@`；取消勾選「使用者必須在下次登入時變更密碼(M)」，勾選「密碼永久有效(W)」→ **下一步(N)** → 摘要確認 **完成**。

![新增物件 - 使用者密碼頁：Sales2026@ 兩次、取消下次登入變更、勾選密碼永久有效](/img/users-10-sales01-password.png)

![新增物件 - 使用者摘要：Sales01、Sales01@tyai.com.tw、密碼永久有效](/img/users-11-sales01-summary.png)

10. 雙擊 `Sales01` → **內容** → **隸屬於** → **新增(D)…** → 輸入 `SalesGroup` → **確定**；確認清單出現 `SalesGroup`（tyai.com.tw/TYAI/Sales）→ **確定**。

![Sales01 內容的隸屬於分頁：已加入 SalesGroup（tyai.com.tw/TYAI/Sales）](/img/users-12-sales01-group.png)

## 步驟 4：用 PowerShell 迴圈批次建立其餘 148 個帳號

在 Host-01 以系統管理員開啟 **Windows PowerShell**（本次用 `Win+R` 輸入 `powershell`，帳戶為 `Administrator`）。下列整段是一個指令區塊：`2..50` 與 `2..100` 從 2 開始，會跳過手建的 `IT01`、`Sales01`；`{0:D2}` 把 1 補成 `01`、100 保持 `100`，不可省略（否則會變成 `IT2` 而非 `IT02`）。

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

實際執行時 PowerShell 主控台直接以分號分隔的同一段單行等價指令貼入（無錯誤訊息），完成後 prompt 回到 `PS C:\Users\Administrator>`。手建的兩個帳號在精靈中另勾了「密碼永久有效」；迴圈建立的是 `-ChangePasswordAtLogon $false`（不強制下次變更），其餘帳號資訊與附表 B 相同。

## 步驟 5：在 ADUC 與一行指令驗證

1. 回到 **Active Directory 使用者和電腦**，在右側清單按 `F5` 重新整理。
2. 點 `OU=IT`：右側可見 `IT01`–`IT50` 與 `ITGroup`（ADUC 會依字母排序，`ITGroup` 排在 `IT50` 後方；清單可捲動）。

![ADUC：OU=IT 底下的 IT01–IT50 帳號清單](/img/users-13-aduc-it.png)

3. 點 `OU=Sales`：右側可見 `Sales01`–`Sales100` 與 `SalesGroup`。ADUC 為字串排序，`Sales100` 會排在 `Sales10` 之後、`Sales11` 之前，屬正常。

![ADUC：OU=Sales 底下的 Sales01–Sales100 帳號清單](/img/users-14-aduc-sales.png)

4. 雙擊 `ITGroup` → **成員** 分頁：清單第一個是 `IT01`，捲到底為 `IT50`，來源都在 `tyai.com.tw/TYAI/IT`。

![ITGroup 內容的成員分頁：IT01 起，來源 tyai.com.tw/TYAI/IT](/img/users-15-itgroup-members.png)

![ITGroup 內容的成員分頁捲到底：IT38–IT50](/img/users-16-itgroup-members-end.png)

5. 雙擊 `SalesGroup` → **成員** 分頁：清單從 `Sales01` 起，捲到底可見 `Sales99` 等（`Sales100` 依字母排序夾在 `Sales10` 後）；來源都在 `tyai.com.tw/TYAI/Sales`。

![SalesGroup 內容的成員分頁：Sales01 起，來源 tyai.com.tw/TYAI/Sales](/img/users-17-salesgroup-members.png)

![SalesGroup 內容的成員分頁捲到底：Sales87–Sales99](/img/users-18-salesgroup-members-end.png)

6. 在系統管理員 PowerShell 執行一行計數（群組成員分頁沒有顯示總數欄位，用這行客觀確認）：

```powershell
"IT users=" + (Get-ADUser -Filter "SamAccountName -like 'IT*'").Count + " Sales users=" + (Get-ADUser -Filter "SamAccountName -like 'Sales*'").Count + " ITGroup=" + (Get-ADGroupMember ITGroup).Count + " SalesGroup=" + (Get-ADGroupMember SalesGroup).Count
```

實際輸出：

```text
IT users=50 Sales users=100 ITGroup=50 SalesGroup=100
```

![PowerShell 一行計數實際輸出：IT users=50 Sales users=100 ITGroup=50 SalesGroup=100](/img/users-19-ps-counts.png)

## ⚠️ 必看：IT20 與 Sales20 會建不起來

Windows 預設密碼複雜性規定密碼不可包含帳號名稱，而：

```text
IT2026@      ← 前 4 碼是 IT20
Sales2026@   ← 前 7 碼是 Sales20
```

未關閉複雜性時建立 `IT20`、`Sales20` 會出現（114 版實測訊息）：

```text
New-ADUser : 密碼不符合網域的長度、複雜性或歷程記錄要求。
  + FullyQualifiedErrorId : ActiveDirectoryServer:1325
```

### 為什麼不能事後直接重跑

`New-ADUser` 先建物件再設密碼，密碼被拒時會留下無密碼、已停用的帳號：

| 動作 | 結果 |
| --- | --- |
| 再跑一次 `New-ADUser` | `指定的帳戶已存在` |
| `Enable-ADAccount` | `ERROR_PASSWORD_RESTRICTION (0x52D)` |
| `Set-ADAccountPassword` | 同樣被複雜性原則擋下 |

### 解法

115 版已先依步驟 1 透過 GPMC 關閉複雜性，所以 `IT20`、`Sales20` 都正常建立並啟用（已由上列 ADUC 清單與計數確認）。若忘記先關閉，可依序執行：

```powershell
Remove-ADUser IT20 -Confirm:$false
```

```powershell
New-ADUser -Name IT20 -SamAccountName IT20 -UserPrincipalName IT20@tyai.com.tw -Path "OU=IT,OU=TYAI,DC=tyai,DC=com,DC=tw" -AccountPassword (ConvertTo-SecureString "IT2026@" -AsPlainText -Force) -Enabled $true -ChangePasswordAtLogon $false
```

```powershell
Add-ADGroupMember ITGroup -Members IT20
```

Sales20 同理（`OU=Sales`、`Sales20@tyai.com.tw`、密碼 `Sales2026@`、群組 `SalesGroup`）。

::: warning 115 沒有 RemoveID.ps1
114 年要求評分時執行 `RemoveID.ps1` 刪除單數學生帳號；115 試題與評分表**沒有這個要求**，不要多建也不要刪任何帳號。評分前 `IT01`–`IT50` 與 `Sales01`–`Sales100` 必須全部存在且啟用。
:::

## 步驟 6：Fedora 與 NB 的帳號

| 裝置 | 做法 |
| --- | --- |
| Fedora-01 | `RD01`–`RD100`、`RDGroup`、`RD2026@`、shell `/bin/bash`，見 [Fedora 章](/guide/linux) 步驟 5（Linux 終端機迴圈） |
| NB-01 | 本機帳號 `NBuser`、`Skills2026@`，自動屬於內建本機 `Users` 群組，見 [NB 章](/guide/notebook) |

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 帳號變成 `IT1` | 未用 `{0:D2}` 補零 | 重新建立或以 `Rename-ADObject` 更名 |
| 建立到一半失敗 | 未先關閉密碼複雜性 | 回到步驟 1 關閉原則，再修復殘留帳號 |
| 群組成員數不對 | 迴圈 `Add-ADGroupMember` 沒跑完 | 重新執行或逐一加入 |
| 密碼原則關閉失敗 | 改到錯誤的 GPO | 確認改的是 Default Domain Policy 的密碼原則，再 `gpupdate /force` |
| ADUC 看不到新建的 148 個帳號 | 畫面未重新整理 | 在右側清單按 `F5` |

## 對應評分

> **第 5 項**：建立附表 B 使用者，所有資訊與附表 B 完全一致（帳號名稱、群組、密碼、啟用狀態）。
