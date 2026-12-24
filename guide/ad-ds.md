# Active Directory 網域服務（第 5 項）

::: info 本章對應
第 5 項：建立 AD DS 服務，Domain Name 為 `tyai.com.tw`；WK-xx 與 NB-xx 加入網域並可用 AD 帳號登入；所有加入網域的電腦預設信任企業根 CA。
:::

::: tip 本章操作方式
115 版以 **伺服器管理員圖形精靈**操作：先用「新增角色及功能」安裝 AD DS、DNS、DHCP、Web Server (IIS)、遠端存取（路由），再用上方旗幟圖示的「將此伺服器升級為網域控制站」建立 `tyai.com.tw` 樹系。
:::

## 安裝順序：先 DC，後 CA

::: danger 不要先安裝 AD CS 角色
若先安裝 AD CS 再升級網域控制站，`Install-ADDSForest`（或精靈）會失敗：

```text
驗證網域控制站升級的先決條件失敗。已安裝憑證伺服器。
```

正確順序：**安裝角色（AD DS、DNS、DHCP、IIS）→ 升級為網域控制站（tyai.com.tw）並重開機 → 才安裝並設定 AD CS（企業根 CA）**。
:::

## 步驟 1：用「新增角色及功能」安裝所需角色

1. 開啟 **伺服器管理員**（開始 → 伺服器管理員）。
2. 選上方 **管理(M)** → **新增角色及功能(A)**。
3. 「開始之前」頁按 **下一步(N)**。
4. 「安裝類型」維持 **角色型或功能型安裝(R)** → **下一步(N)**。
5. 「伺服器選擇」確認伺服器集區選取 `Host-01` → **下一步(N)**。
6. 「伺服器角色」勾選：
   - **Active Directory 網域服務**
   - **DHCP 伺服器**
   - **DNS 伺服器**
   - **Web Server (IIS)**
   - **遠端存取**（上一章的 LAN 路由用；若上一章已裝好可略過）
   每次跳出「新增功能」提示時按 **新增功能(A)**。
7. 「功能」頁不需加選，按 **下一步(N)**。
8. 「AD DS」說明頁按 **下一步(N)**。
9. 「DHCP 伺服器」說明頁按 **下一步(N)**。
10. 「Web Server (IIS)」說明頁按 **下一步(N)**。
11. 「遠端存取」的「角色服務」頁勾選 **路由**（Routing）→ **下一步(N)**。
12. 「確認安裝選項」確認清單含上述角色後按 **安裝(I)**；安裝完成後按 **關閉**（此階段不需重開機）。

![伺服器角色：勾選 Active Directory 網域服務（同頁一併勾選 DHCP、DNS、Web Server IIS、遠端存取）](/img/ad-ds-01-roles.png)

![遠端存取角色服務：勾選「路由」](/img/ad-ds-02-routing-role.png)

![安裝完成：AD DS、DHCP、DNS、IIS、遠端存取在 Host-01 安裝成功](/img/ad-ds-03-roles-done.png)

## 步驟 2：用升級精靈建立 `tyai.com.tw` 新樹系

1. 點選伺服器管理員上方的 **旗幟圖示** → **將此伺服器升級為網域控制站**。
2. 「部署設定」選 **新增樹系(F)**，根網域名稱輸入 `tyai.com.tw` → **下一步(N)**。
3. 「網域控制站選項」確認功能等級維持預設，勾選 **DNS 伺服器(D)**、**通用類別目錄 (GC)**，在 **DSRM 密碼** 與 **確認密碼** 兩欄輸入 `Skills@2026`（試題未規定，用預設密碼）→ **下一步(N)**。
4. 「DNS 選項」出現找不到委派的警告，直接按 **下一步(N)**。
5. 「其他選項」確認 **NetBIOS 網域名稱** 自動帶入 `TYAI` → **下一步(N)**（路徑頁維持預設 `C:\Windows\NTDS`、`C:\Windows\SYSVOL`，如出現按 **下一步(N)**）。
6. 「檢閱選項」確認設定（含資料庫資料夾 `C:\Windows\NTDS`）後按 **下一步(N)**。
7. 「先決條件檢查」顯示通過所有先決條件後按 **安裝(I)**；完成後系統會自動重新開機。

![部署設定：選「新增樹系」，根網域名稱填 tyai.com.tw](/img/ad-ds-04-new-forest.png)

![網域控制站選項：勾選 DNS 與 GC，DSRM 密碼填 Skills@2026](/img/ad-ds-05-dsrm.png)

![DNS 選項：找不到委派的警告可忽略，按「下一步」](/img/ad-ds-06-dns-options.png)

![檢閱選項：確認網域 tyai.com.tw、NetBIOS TYAI](/img/ad-ds-07-review.png)

![先決條件檢查：顯示已順利完成所有先決條件測試](/img/ad-ds-08-prereq.png)

![AD DS 設定精靈結果：此伺服器已順利設為網域控制站，系統自動重新開機](/img/ad-ds-09-reboot.png)

::: tip 重開機後登入要用 `TYAI\Administrator`
重新開機後登入畫面帳號會顯示 `TYAI\Administrator`，密碼仍是 `Skills@2026`。升級剛完成時伺服器管理員可能短暫顯示角色數 0，等 1–2 分鐘會恢復。
:::

## 步驟 3：用 DNS 管理員確認自動記錄

1. 伺服器管理員 → **工具(T)** → **DNS**。
2. 展開 `HOST-01` → **正向對應區域** → `tyai.com.tw`，應看到升級時自動建立的 `Host-01` A 記錄（`172.16.1.254`、`139.223.1.1`）與 `_msdcs`、`_sites`、`_tcp` 等 SRV 記錄。
3. `www` 與 `internal` 記錄下一步在 [DNS 伺服器](/guide/dns) 新增。

![DNS 管理員：tyai.com.tw 區域與自動建立的記錄](/img/ad-ds-10-dns-console.png)

## 步驟 4：確認網域（單行驗證）

在開始按鈕按右鍵 → **Windows PowerShell(系統管理員)**，一行一行執行：

```powershell
Get-ADDomain | Format-List Name, DNSRoot, NetBIOSName
```

```powershell
Get-ADForest | Format-List Name, RootDomain
```

預期：`DNSRoot` 為 `tyai.com.tw`、`NetBIOSName` 為 `TYAI`、`Name` 顯示 `tyai`（AD 內部名稱小寫，正常）。

::: tip 主機名在 AD 會顯示全大寫 `HOST-01`
`Rename-Computer -NewName "Host-01"` 或系統內容改名後，AD 與伺服器管理員一律顯示 `HOST-01`（NetBIOS 轉大寫），`hostname` 可能仍印出你輸入的大小寫，兩者是同一個名稱。
:::

## 步驟 5：建立組織單位（在 ADUC 圖形介面，建議）

題目未強制要求 OU；建立 OU 方便集中管理與套用 GPO。使用 **Active Directory 使用者和電腦**：

1. 伺服器管理員 → **工具(T)** → **Active Directory 使用者和電腦**（或執行 `dsa.msc`）。
2. 對網域 `tyai.com.tw` 按右鍵 → **新增(N)** → **組織單位(O)**，名稱輸入 `TYAI` → 確定。
3. 對 `TYAI` 按右鍵 → **新增** → **組織單位**，建立 `IT`、`Sales`、`Computers` 三個子 OU。
4. 在 `TYAI` 下對 **使用者**／適當容器操作，於 [使用者與群組](/guide/users) 建立 `ITGroup`、`SalesGroup` 與帳號（群組批次腳本可一次建好，也附 ADUC 圖形操作）。

![Active Directory 使用者和電腦：OU=TYAI 下的 IT、Sales、Computers 與群組](/img/ad-ds-11-aduc.png)

## 步驟 6：加入網域的電腦

| 電腦 | 加入方式 |
| --- | --- |
| WK-01（VirtualBox 內的 Windows 11） | 在 WK-01 用「系統內容」加入 `tyai.com.tw`（見 [WK-01 章](/guide/wk)） |
| NB-01（筆記型電腦 Windows 10 以上） | 在 NB-01 用「系統內容」加入 `tyai.com.tw`（見 [NB-01 章](/guide/notebook)） |

加入前確認用戶端 DNS 指向 Host-01：WK-01 由 DHCP 選項 006 派送 `172.16.1.254`；NB-01 靜態 DNS 設 `139.223.1.1`（Host WAN），否則會出現找不到網域的錯誤。

::: details 指令做法（選用）：PowerShell
等效指令（115 第一次建置驗證用，之後改以 GUI 重做）：

```powershell
Install-WindowsFeature -Name AD-Domain-Services,DNS,DHCP,Web-Server -IncludeManagementTools
```

```powershell
Install-ADDSForest -DomainName "tyai.com.tw" -DomainNetbiosName "TYAI" -InstallDns -SafeModeAdministratorPassword (ConvertTo-SecureString "Skills@2026" -AsPlainText -Force) -Force
```

```
Get-ADDomain | Format-List Name, DNSRoot, NetBIOSName
```
:::

## 常見問題

| 錯誤訊息 | 原因 | 處理 |
| --- | --- | --- |
| 已安裝憑證伺服器 | 先裝了 AD CS | 移除 AD CS 角色後再升級 |
| 找不到網路路徑 | Host 的 LAN DNS 未指向本機 | 在 LAN 的 IPv4 內容把慣用 DNS 設為 `127.0.0.1` |
| 此電腦的名稱已存在 | 之前升級失敗留下記錄 | 不要刪 `NTDS`／`SYSVOL` 或改名；先確認是否已有同名物件或已成為 DC，再走正常降級／修復 |
| 升級後無法登入本機帳號 | DC 沒有本機帳號 | 改用 `TYAI\Administrator` 登入 |
| 用戶端加入網域失敗：找不到網域 | 用戶端 DNS 未指向 Host | WK 檢查 DHCP 選項 006；NB 檢查 DNS 為 `139.223.1.1` |
| 網域控制站選項的密碼被拒 | DSRM 密碼規則不符 | 用 `Skills@2026`（符合複雜性） |

## 對應評分

> **第 5 項**：建立 AD DS 服務，網域名稱為 `tyai.com.tw`；WK-xx 與 NB-xx 加入網域並可用 AD 帳號登入。
