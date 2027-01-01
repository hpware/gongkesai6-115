# Active Directory 網域服務（第 5 項）

::: info 本章對應
第 5 項：建置 AD DS 服務，網域名稱（Domain Name）為 `tyai.com.tw`；WK-xx 與 NB-xx 須加入網域並能以 AD 帳號登入，且所有加入網域的電腦預設信任企業根 CA。
:::

::: tip 本章操作方式
115 版使用 **伺服器管理員圖形精靈**。先透過「新增角色及功能」安裝 AD DS、DNS、DHCP、Web Server (IIS) 與遠端存取（路由），再點選上方的旗幟圖示，選擇「將此伺服器升級為網域控制站」建立 `tyai.com.tw` 樹系。
:::

## 安裝順序：先 DC，後 CA

::: danger 不要先安裝 AD CS 角色
若先安裝 AD CS，再將伺服器升級為網域控制站，`Install-ADDSForest` 或升級精靈都會失敗，並顯示下列錯誤：

```text
驗證網域控制站升級的先決條件失敗。已安裝憑證伺服器。
```

請務必依正確順序操作：**安裝角色（AD DS、DNS、DHCP、IIS）→ 升級為網域控制站（tyai.com.tw）並重新開機 → 最後才安裝與設定 AD CS（企業根 CA）**。
:::

## 步驟 1：用「新增角色及功能」安裝所需角色

若已依上一章（[主機命名、磁碟與網路](/guide/system-basics)）步驟 5.1 一併安裝 AD DS、DHCP、DNS 與 Web Server (IIS)（含遠端存取的路由），請直接跳到步驟 2，無須重複安裝。

1. 開啟 **伺服器管理員**（開始 → 伺服器管理員）。
2. 點選上方 **管理(M)** → **新增角色及功能(A)**。
3. 「開始之前」頁按 **下一步(N)**。
4. 「安裝類型」維持 **角色型或功能型安裝(R)** → **下一步(N)**。
5. 「伺服器選擇」確認已選取 `Host-01` → **下一步(N)**。
6. 「伺服器角色」勾選以下項目，每次跳出「新增功能」視窗時都按 **新增功能(A)**：
   - **Active Directory 網域服務**
   - **DHCP 伺服器**
   - **DNS 伺服器**
   - **Web Server (IIS)**
   - **遠端存取**（供上一章 LAN 路由使用；若上一章已安裝則可略過）
7. 「功能」頁不需加選，直接按 **下一步(N)**。
8. 「AD DS」說明頁按 **下一步(N)**。
9. 「DHCP 伺服器」說明頁按 **下一步(N)**。
10. 「Web Server (IIS)」說明頁按 **下一步(N)**。
11. 「遠端存取」的「角色服務」頁勾選 **路由**（Routing）→ **下一步(N)**。
12. 「確認安裝選項」核對清單無誤後按 **安裝(I)**；安裝完成按 **關閉**（此階段不需重新開機）。

![伺服器角色：勾選 Active Directory 網域服務（同頁一併勾選 DHCP、DNS、Web Server IIS、遠端存取）](/img/ad-ds-01-roles.png)

![遠端存取角色服務：勾選「路由」](/img/ad-ds-02-routing-role.png)

![安裝完成：AD DS、DHCP、DNS、IIS、遠端存取在 Host-01 安裝成功](/img/ad-ds-03-roles-done.png)

## 步驟 2：用升級精靈建立 `tyai.com.tw` 新樹系

1. 點選伺服器管理員右上角的 **旗幟圖示** → **將此伺服器升級為網域控制站**。
2. 「部署設定」選 **新增樹系(F)**，根網域名稱輸入 `tyai.com.tw` → **下一步(N)**。
3. 「網域控制站選項」維持預設功能等級，確認勾選 **DNS 伺服器(D)** 與 **通用類別目錄 (GC)**。在 **DSRM 密碼** 與 **確認密碼** 兩欄輸入 `Skills@2026`（試題未另外指定，使用預設密碼）→ **下一步(N)**。
4. 「DNS 選項」出現找不到委派的警告時直接略過，按 **下一步(N)**。
5. 「其他選項」確認 **NetBIOS 網域名稱** 自動帶入 `TYAI` → **下一步(N)**（若欄位短暫空白，稍候即會自動帶入）。路徑頁維持預設 `C:\Windows\NTDS`、`C:\Windows\SYSVOL`（如出現請按 **下一步(N)**）。
6. 「檢閱選項」核對設定內容（包含資料庫資料夾 `C:\Windows\NTDS`）後，按 **下一步(N)**。
7. 「先決條件檢查」確認全部通過後按 **安裝(I)**，完成後系統會自動重新開機。

![部署設定：選「新增樹系」，根網域名稱填 tyai.com.tw](/img/ad-ds-04-new-forest.png)

![網域控制站選項：勾選 DNS 與 GC，DSRM 密碼填 Skills@2026](/img/ad-ds-05-dsrm.png)

![DNS 選項：找不到委派的警告可忽略，按「下一步」](/img/ad-ds-06-dns-options.png)

![檢閱選項：確認網域 tyai.com.tw、NetBIOS TYAI](/img/ad-ds-07-review.png)

![先決條件檢查：顯示已順利完成所有先決條件測試](/img/ad-ds-08-prereq.png)

![AD DS 設定精靈結果：此伺服器已順利設為網域控制站，系統自動重新開機](/img/ad-ds-09-reboot.png)

::: tip 重開機後登入要用 `TYAI\Administrator`
重新開機後，登入帳號會變更為 `TYAI\Administrator`，密碼仍為 `Skills@2026`。剛升級完成時，伺服器管理員的角色數可能暫時顯示為 0。等 1–2 分鐘就會恢復正常。
:::

## 步驟 3：用 DNS 管理員確認自動記錄

1. 在伺服器管理員點選 **工具(T)** → **DNS**。
2. 展開 `HOST-01` → **正向對應區域** → `tyai.com.tw`，確認升級時已自動建立 `Host-01` A 記錄（`172.16.1.254`、`139.223.1.1`），以及 `_msdcs`、`_sites`、`_tcp` 等 SRV 記錄。
3. 稍後會在 [DNS 伺服器](/guide/dns) 補建 `www` 與 `internal` 記錄。

![DNS 管理員：tyai.com.tw 區域與自動建立的記錄](/img/ad-ds-10-dns-console.png)

## 步驟 4：確認網域（單行驗證）

對開始按鈕按右鍵 → **Windows PowerShell(系統管理員)**，依序執行以下兩條指令：

```powershell
Get-ADDomain | Format-List Name, DNSRoot, NetBIOSName
```

```powershell
Get-ADForest | Format-List Name, RootDomain
```

預期輸出：`DNSRoot` 為 `tyai.com.tw`、`NetBIOSName` 為 `TYAI`、`Name` 為 `tyai`（AD 內部名稱小寫屬正常現象）。

::: tip 主機名在 AD 會顯示全大寫 `HOST-01`
無論是用 `Rename-Computer -NewName "Host-01"` 或「系統內容」改名，AD 與伺服器管理員都會以全大寫顯示 `HOST-01`（NetBIOS 自動轉大寫）。`hostname` 則可能仍顯示你原本輸入的大小寫，兩者指的是同一台主機。
:::

## 步驟 5：建立組織單位（在 ADUC 圖形介面）

試題沒有要求 OU，但 [使用者與群組](/guide/users) 章的步驟和腳本會把帳號建在這些 OU 裡，**請不要略過**，名稱也要一致。請開啟 **Active Directory 使用者和電腦** 操作：

1. 在伺服器管理員點選 **工具(T)** → **Active Directory 使用者和電腦**（或執行 `dsa.msc`）。
2. 對網域 `tyai.com.tw` 按右鍵 → **新增(N)** → **組織單位(O)**，輸入 `TYAI` 後按確定。
3. 對 `TYAI` 按右鍵 → **新增** → **組織單位**，依序建立 `IT`、`Sales`、`Computers` 三個子 OU。
4. 後續在 [使用者與群組](/guide/users) 會在 `TYAI` 下的 **使用者** 或對應容器建立 `ITGroup`、`SalesGroup` 與帳號（該章提供批次建立腳本，也附有 ADUC 圖形介面步驟）。

![Active Directory 使用者和電腦：OU=TYAI 下的 IT、Sales、Computers](/img/ad-ds-11-aduc.png)

## 步驟 6：加入網域的電腦

| 電腦 | 加入方式 |
| --- | --- |
| WK-01（VirtualBox 內的 Windows 11） | 在 WK-01 透過「系統內容」加入 `tyai.com.tw`（詳見 [WK-01 章](/guide/wk)） |
| NB-01（筆記型電腦 Windows 10 以上） | 在 NB-01 透過「系統內容」加入 `tyai.com.tw`（詳見 [NB-01 章](/guide/notebook)） |

加入網域前，請先確認用戶端的 DNS 已指向 Host-01：WK-01 透過 DHCP 選項 006 取得 `172.16.1.254`，NB-01 則手動設定靜態 DNS 為 `139.223.1.1`（Host WAN），否則會出現找不到網域的錯誤。

::: details 指令做法（選用）：PowerShell
以下為等效指令（115 初次建置時驗證可行，後續改以 GUI 重做）：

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
| 已安裝憑證伺服器 | 先安裝了 AD CS 角色 | 先移除 AD CS 角色，再升級網域控制站 |
| 找不到網路路徑 | Host 的 LAN DNS 未指向本機 | 開啟 LAN 的 IPv4 內容，將慣用 DNS 設為 `127.0.0.1` |
| 此電腦的名稱已存在 | 先前升級失敗留下的記錄 | 不要手動刪除 `NTDS`／`SYSVOL` 或直接改名；先確認是否已有同名物件或已成為 DC，再走正常的降級或修復程序 |
| 升級後無法登入本機帳號 | 升級為 DC 後不再有本機帳號 | 改用 `TYAI\Administrator` 登入 |
| 用戶端加入網域失敗：找不到網域 | 用戶端 DNS 未指向 Host | WK 請檢查 DHCP 選項 006；NB 請確認 DNS 設為 `139.223.1.1` |
| 網域控制站選項的密碼被拒 | DSRM 密碼不符合複雜度規定 | 改用 `Skills@2026`（符合複雜度要求） |

## 對應評分

> **第 5 項**：建立 AD DS 服務，網域名稱為 `tyai.com.tw`；WK-xx 與 NB-xx 加入網域並可用 AD 帳號登入。
