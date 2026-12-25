# IIS 與 HTTPS 網站（第 6 項，10 分）

::: info 本章對應
第 6 項（Windows 部分）：提供 `https://www.tyai.com.tw`，Fedora-xx、WK-xx、NB-xx 都能正常瀏覽，並檢查網頁憑證資訊正確。首頁內容：藍色字體、H3、第一列 `崗位號碼：XX`、第二列 `選手姓名：XXX`，置中對齊。Edge 預設首頁的群組原則與 `internal.tyai.com.tw`（Fedora）分別見 [登入設定章](/guide/logon) 與 [Fedora 章](/guide/linux)。
:::

::: tip 本章操作方式
115 版以 **檔案總管** 建立 `C:\web\www`，用 PowerShell 把 UTF-8 的 `index.html` 寫入（遠端主控台無法送中文，考場可用記事本），以 **憑證 - 本機電腦（`certlm.msc`）→ 要求新憑證** 選 **Web 伺服器** 範本申請含 SAN 的憑證（`certreq` 指令做法實測於 2026-12-22，移到文末「指令做法（選用）」），再用 **IIS 管理員** 的「新增網站」與「編輯網站繫結」建立 HTTPS 站台，最後用 Edge 與 PowerShell 驗證。以下按鈕名稱皆為 115 本輪 zh-TW 介面實際點擊所見。
:::

## 兩個站台的分工

| 站台 | 實體路徑 | 通訊協定 | 說明 |
| --- | --- | --- | --- |
| Default Web Site | `C:\inetpub\wwwroot` | HTTP（80） | 保留不動（附表 C 明列） |
| www | `C:\web\www` | HTTPS（443） | 評分對象，主機名稱 `www.tyai.com.tw` |

## 步驟 1：用檔案總管建立 `C:\web\www`

1. 在工作列點選檔案總管（黃色資料夾）→ 左側點選 **本機** → 磁碟清單雙擊 **System (C:)**。
2. 在右側空白處按右鍵 → **新增(W)** → **資料夾(F)**，輸入 `web` 後按 Enter。
3. 進入 `web`，同樣在空白處按右鍵 → **新增(W)** → **資料夾(F)**，輸入 `www` 後按 Enter。
4. 網址列確認位置為 `C:\web\www`（資料夾為空）。

::: warning 本機輸入法需在英文模式
本實驗室遠端主控台預設為中文注音輸入，輸入路徑或英文之前要先按一次 `Shift` 切到工作列顯示的「英」，否則按鍵會被注音組字吃掉落字。
:::

## 步驟 2：建立 `C:\web\www\index.html`

考場實體機可在 `C:\web\www` 空白處按右鍵 → **新增(W)** → **文字文件**，命名 `index.html`，用記事本輸入下列內容（`01` 改成自己的崗位號碼、`王小明` 改成自己的姓名）：

```html
<!DOCTYPE html>
<html lang="zh-Hant">
<head><meta charset="utf-8"><title>www.tyai.com.tw</title></head>
<body style="text-align:center;color:blue;margin-top:15%">
  <h3>崗位號碼：01</h3>
  <h3>選手姓名：王小明</h3>
</body>
</html>
```

115 本輪因遠端主控台無法用送鍵輸入中文，改用 PowerShell 將同一份 UTF-8 HTML 以 Base64 解碼寫入 `C:\web\www\index.html`（指令見下方「指令做法（選用）」）；寫入後在檔案總管對 `index.html` 按右鍵 → **開啟檔案(H)** → **選擇其他應用程式(C)** → **記事本**，確認中文顯示正確、狀態列編碼為 `UTF-8`：

![記事本開啟 C:\web\www\index.html：中文正常顯示、狀態列 UTF-8](/img/iis-01-index-notepad.png)

::: tip 藍色 H3 兩行字
題目要求「網頁內容選用藍色字體，字體大小 H3，須包含第一列崗位號碼：XX，第二列選手姓名：XXX，置中對齊」。`body style="text-align:center;color:blue"` 負責置中與藍色，`<h3>` 是 H3 字級；114 年是四行紅字，115 改成兩行藍字，不要照抄 114。記事本另存新檔時編碼要選 `UTF-8`，HTML 也保留 `<meta charset="utf-8">`。
:::

## 步驟 3：用 `certlm.msc` 的「要求新憑證」申請含 SAN 的網站憑證

115 版（2026-12-23 實測）改用 **憑證 - 本機電腦** 的 AD CS 註冊原則 GUI 註冊，入口與範本標籤如下：

1. 開始按鈕搜尋 `certlm.msc` → 開啟 **憑證 - 本機電腦**。左側展開 **個人** → 點 **憑證**。
2. 在左側 **憑證** 資料夾按右鍵 → **所有工作(K)** → **要求新憑證(R)…**。
3. **選取憑證註冊原則**：原則維持 **Active Directory 註冊原則** → **下一步(N)**。
4. **要求憑證**：在清單勾選 **Web 伺服器**（即 Web Server 範本）。勾選後下方出現黃色驚嘆號連結「需要更多資訊才能註冊此憑證。請按一下此處以設定設定值。」，點選該連結開啟 **憑證內容**。
5. **憑證內容** 的 **主體** 分頁：
   - **主體名稱** → **類型(T)** 下拉選 **一般名稱** → **值(V)** 輸入 `www.tyai.com.tw` → 按主體名稱右側的 **新增 >**（右側清單出現 `CN=www.tyai.com.tw`）。
   - **別名** → **類型(Y)** 下拉選 **DNS** → **值(U)** 輸入 `www.tyai.com.tw` → 按別名右側的 **新增 >**；再輸入 `tyai.com.tw` 按 **新增 >**。右側清單應有 `DNS www.tyai.com.tw` 與 `DNS tyai.com.tw`。
   - 確認如下圖後按 **確定**：

![憑證內容：主體 CN=www.tyai.com.tw、別名 DNS www.tyai.com.tw 與 tyai.com.tw](/img/iis-12-cert-props.png)

6. 回到 **要求憑證** 頁，**Web 伺服器** 已勾選且 **註冊(E)** 可按，按 **註冊(E)**：

![要求憑證：勾選 Web 伺服器、下方設定連結已完成，按註冊](/img/iis-11-enroll-template.png)

7. 等待進度「正在要求憑證。請稍候...」後出現 **憑證安裝結果**，**Web 伺服器** 狀態 **已成功**，按 **完成(F)**：

![憑證安裝結果：Web 伺服器 狀態 已成功](/img/iis-13-enroll-success.png)

8. 在 **個人** → **憑證** 會看到新憑證 `www.tyai.com.tw`（發行者 `TYAI-Root-CA`、到期日 2028/12/22、使用目的 伺服器驗證）；IIS 管理員的 **伺服器憑證** 清單也會出現 `www.tyai.com.tw`、發行者 `TYAI-Root-CA`：

![IIS 管理員 → 伺服器憑證：www.tyai.com.tw 由 TYAI-Root-CA 簽發](/img/iis-03-certs.png)

::: warning IIS 的「建立網域憑證」不能設 SAN
IIS 管理員 → **伺服器憑證** → 動作窗格的 **建立網域憑證…** 精靈只有一般名稱（CN）、組織等欄位，不能輸入**主體別名 SAN**；本輪實際開啟後按取消。現代 Edge／Chrome 要求 SAN，缺少 SAN 會出現 `ERR_CERT_COMMON_NAME_INVALID`，所以改用上述 `certlm.msc` 的 **Web 伺服器** 範本＋**憑證內容** 別名，或在考場用文末「指令做法（選用）」的 `certreq`。
:::

## 步驟 4：用 IIS 管理員新增網站 `www`

1. 左側展開 `HOST-01` → 點 **網站**，確認 **Default Web Site** 存在（`C:\inetpub\wwwroot` 保留不要改）。
2. 右側動作窗格點 **新增網站…**。
3. 在「新增網站」對話框填入：
   - **站台名稱(S)**：`www`（輸入後 **應用程式集區(L)** 自動變成 `www`）
   - **實體路徑(P)**：`C:\web\www`
   - **繫結**：**類型(T)** 下拉選 `https`（連接埠自動變 `443`）、**IP 位址(I)** 維持 `(全部未指定)`
   - **主機名稱(H)**：`www.tyai.com.tw`
   - **SSL 憑證(F)**：下拉選 `www.tyai.com.tw`
   - **立即啟動網站(M)** 保持勾選
4. 確認欄位如下圖後按 **確定**：

![IIS 管理員 → 新增網站：站台名稱 www、實體路徑 C:\web\www、https 443、主機名稱 www.tyai.com.tw、SSL 憑證 www.tyai.com.tw](/img/iis-04-add-site.png)

5. 網站清單應出現兩列：`Default Web Site`（ID 1、`*:80 (http)`）與 `www`（ID 2、狀態 **已啟動**、繫結 `www.tyai.com.tw on *:443 (https)`、路徑 `C:\web\www`）：

![IIS 管理員 → 站台：Default Web Site 不變，www 已啟動且繫結 www.tyai.com.tw on *:443 (https)](/img/iis-05-sites.png)

::: tip 115 實測：用 IIS 管理員新增 https 繫結不會多出 http 繫結
114 年用 PowerShell `New-Website ... -Port 443` 會建成 `http *:443`，需要再補 https 繫結與移除 http；115 改以 IIS 管理員「新增網站」精靈直接選 https，一次就只有正確的 https 繫結（站台清單直接顯示 `www.tyai.com.tw on *:443 (https)`）。
:::

## 步驟 5：確認繫結與站台設定

1. 左側點選 `www`，右側動作窗格點 **繫結…**，清單只有一列：類型 `https`、主機名稱 `www.tyai.com.tw`、連接埠 `443`、IP 位址 `*`。
2. 選取該列按 **編輯(E)…**，確認 **類型** `https`、**IP 位址** `全部未指定`、**連接埠** `443`、**主機名稱** `www.tyai.com.tw`、**SSL 憑證** `www.tyai.com.tw`（本輪改綁到步驟 3 GUI 新註冊的憑證；清單若同時有兩張同名 `www.tyai.com.tw`，選取後按 **檢視(V)…** 確認有效期間為 `2026/12/23` 至 `2028/12/22`，確認後已刪除舊的 `certreq` 憑證），再按 **確定**／**關閉**。
3. 右側動作窗格點 **基本設定…** 可再確認站台名稱 `www`、應用程式集區 `www`、實體路徑 `C:\web\www`。

![編輯網站繫結：https、443、主機名稱 www.tyai.com.tw、SSL 憑證 www.tyai.com.tw](/img/iis-06-binding.png)

## 步驟 6：防火牆新增 TCP 443 輸入規則

115 本輪在 **具有進階安全性的 Windows Defender 防火牆** 的輸入規則清單中找不到 `World Wide Web Services (HTTPS Traffic-In)`（與 114 年相同，IIS 角色安裝後未建立該規則），因此手動新增：

1. 開始按鈕搜尋 `wf.msc` → 開啟 **具有進階安全性的 Windows Defender 防火牆**。
2. 左側點 **輸入規則** → 右側動作窗格點 **新增規則(N)…**。
3. **規則類型**：選 **連接埠(O)** → **下一步(N)**。
4. **通訊協定及連接埠**：選 **TCP(T)** → **特定本機連接埠(S)** 輸入 `443` → **下一步(N)**。
5. **動作**：選 **允許連線(A)** → **下一步(N)**。
6. **設定檔**：**網域(D)**、**私人(P)**、**公用(U)** 三個都保持勾選 → **下一步(N)**。
7. **名稱**：輸入 `HTTPS-In` → **完成(F)**。
8. 回到輸入規則清單，最上方應出現 `HTTPS-In`，設定檔 `全部`、已啟用 `是`、動作 `允許`：

![Windows Defender 防火牆輸入規則：HTTPS-In 已啟用，設定檔全部、允許](/img/iis-07-firewall.png)

::: warning `/certsrv` 等 HTTP 80 需求
本輪只新增 TCP 443 規則，`Default Web Site` 的 HTTP 80 未另開規則；若考場需要從其他電腦瀏覽 `http://Host-01/certsrv` 網頁註冊，請用同樣步驟另加 TCP 80 規則（本輪未實測）。
:::

## 步驟 7：驗證

### 在 Host-01 本機（Edge）

1. 開啟 Microsoft Edge，網址列輸入 `https://www.tyai.com.tw` 按 Enter。
2. 應直接顯示藍色 H3 兩行字且**沒有憑證警告**，網址列左側是鎖頭：

![Edge 開啟 https://www.tyai.com.tw：藍色 H3 兩行字、網址列鎖頭、無憑證警告](/img/iis-08-edge-site.png)

3. 點網址列鎖頭 → **連線安全** → **憑證有效**，開啟「憑證檢視器：www.tyai.com.tw」：
   - **發行給**：一般名稱（CN）`www.tyai.com.tw`
   - **發行者**：一般名稱（CN）`TYAI-Root-CA`
   - **有效期間**：2026/12/23 至 2028/12/22
   - **詳細資料(D)** 分頁的憑證階層顯示 `TYAI-Root-CA → www.tyai.com.tw`

![Edge 憑證檢視器：www.tyai.com.tw、發行者 TYAI-Root-CA、有效期間 2026/12/23–2028/12/22](/img/iis-09-edge-cert.png)

4. 在 **詳細資料(D)** 分頁的 **憑證欄位** 清單點選 **憑證主體別名**，下方 **欄位值** 會顯示 `DNS 名稱: www.tyai.com.tw` 與 `DNS 名稱: tyai.com.tw`，確認 SAN 正確：

![Edge 憑證檢視器 詳細資料：憑證主體別名含 DNS 名稱 www.tyai.com.tw 與 tyai.com.tw](/img/iis-14-edge-san.png)

5. 開啟 PowerShell 執行單行檢查（不加 `-SkipCertificateCheck`）：

```powershell
(Invoke-WebRequest -Uri "https://www.tyai.com.tw" -UseBasicParsing).StatusCode
```

本輪實測輸出 `200`：

![PowerShell Invoke-WebRequest 回傳 200](/img/iis-10-http200.png)

### 在三台用戶端（115 已實測 WK-01）

| 用戶端 | 方法與預期 |
| --- | --- |
| WK-01 | 加入網域並套用 GPO 後，Edge 首頁自動開 `https://www.tyai.com.tw`，無憑證警告（115 已實測，見 [WK 章](/guide/wk)） |
| NB-01 | 同上，經 Host WAN `139.223.1.1` 閘道與 DNS 連到 `172.16.1.254`（本實驗室無實體筆電；待 Notebook 章說明） |
| Fedora-01 | 匯入 `C:\certs\ca.cer` 到 `/etc/pki/ca-trust/source/anchors/` 並 `update-ca-trust` 後，`curl https://www.tyai.com.tw/` 回 200（待 Fedora 章實測） |

::: tip 115 實測範圍
115 本輪 Edge 與 PowerShell 已在 Host-01 驗證通過；WK-01 加入網域後已於 2026-12-25 實測 Edge 首頁自動開 `https://www.tyai.com.tw`、藍色 H3 頁面 `HTTP/1.1 200 OK` 且無憑證警告（見 [WK 章](/guide/wk)）。NB-01、Fedora-01 的跨機瀏覽與 NB-01 的 Edge 預設首頁仍為**未實測**。
:::

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 瀏覽出現憑證警告 `ERR_CERT_COMMON_NAME_INVALID` | 憑證缺 SAN 或發行者不受信任 | 在 `certlm.msc` 憑證內容的 **別名 → DNS** 加入 `www.tyai.com.tw`（或用文末 `certreq` 的 `[Extensions] 2.5.29.17`）；確認網域電腦已套用 GPO 根 CA |
| 404 找不到網頁 | 缺少 `index.html` 或路徑錯誤 | 確認 `C:\web\www\index.html` 存在且 IIS 實體路徑為 `C:\web\www` |
| 連不上（逾時） | 防火牆未開或站台沒啟動 | 新增／啟用 TCP 443 規則、IIS 管理員確認 `www` 已啟動；跨網段還要確認 Host 路由已啟用 |
| 新增網站時 SSL 憑證下拉空白 | 尚未簽發並接受憑證 | 先完成步驟 3 的憑證註冊（`certlm.msc` 要求新憑證），關閉重開 IIS 管理員或按 `F5` |
| 中文亂碼 | 檔案不是 UTF-8 | 記事本另存新檔時編碼選 UTF-8，HTML 加 `<meta charset="utf-8">` |
| 顯示預設 IIS 畫面 | 連到 Default Web Site 或 Host 標頭不符 | 確認網址是 `https://www.tyai.com.tw`，主機名稱繫結正確 |

::: details 指令做法（選用）：PowerShell 寫檔與 2026-12-22 實測的 `certreq` 替代做法
以 Base64 寫入 `index.html`（考場可用記事本取代；此為本輪實測指令）：

```powershell
$b=[Convert]::FromBase64String('PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9InpoLUhhbnQiPgo8aGVhZD48bWV0YSBjaGFyc2V0PSJ1dGYtOCI+PHRpdGxlPnd3dy50eWFpLmNvbS50dzwvdGl0bGU+PC9oZWFkPgo8Ym9keSBzdHlsZT0idGV4dC1hbGlnbjpjZW50ZXI7Y29sb3I6Ymx1ZTttYXJnaW4tdG9wOjE1JSI+CiAgPGgzPuW0l+S9jeiZn+eivO+8mjAxPC9oMz4KICA8aDM+6YG45omL5aeT5ZCN77ya546L5bCP5piOPC9oMz4KPC9ib2R5Pgo8L2h0bWw+Cg==');[IO.File]::WriteAllBytes('C:\web\www\index.html',$b)
```

以下為 2026-12-22 以 `certreq` 申請含 SAN 憑證的替代做法（當時實測成功：`certreq -submit` 回 `RequestId: 3`、「發行的憑證(已發行) 已發出」；`certreq -accept` 回「已安裝的憑證」，主體 `CN=www.tyai.com.tw`，SAN 為 `DNS Name=www.tyai.com.tw, DNS Name=tyai.com.tw`，指紋 `7423ca99f81c78c6b5e125512ff7cefebf339c91`。2026-12-23 改用步驟 3 的 GUI 重新註冊後，已從本機刪除此舊憑證，只留 GUI 憑證）。先寫入 `C:\req.inf`（欄位說明見 [AD CS 章](/guide/ad-cs) 步驟 5.1）：

```powershell
$b=[Convert]::FromBase64String('W05ld1JlcXVlc3RdClN1YmplY3QgPSAiQ049d3d3LnR5YWkuY29tLnR3IgpLZXlTcGVjID0gMQpLZXlMZW5ndGggPSAyMDQ4CkV4cG9ydGFibGUgPSBUUlVFCk1hY2hpbmVLZXlTZXQgPSBUUlVFClByb3ZpZGVyTmFtZSA9ICJNaWNyb3NvZnQgUlNBIFNDaGFubmVsIENyeXB0b2dyYXBoaWMgUHJvdmlkZXIiClByb3ZpZGVyVHlwZSA9IDEyClJlcXVlc3RUeXBlID0gUEtDUzEwCktleVVzYWdlID0gMHhhMAoKW0VuaGFuY2VkS2V5VXNhZ2VFeHRlbnNpb25dCk9JRCA9IDEuMy42LjEuNS41LjcuMy4xCgpbRXh0ZW5zaW9uc10KMi41LjI5LjE3ID0gInt0ZXh0fSIKX2NvbnRpbnVlXyA9ICJkbnM9d3d3LnR5YWkuY29tLnR3JmRucz10eWFpLmNvbS50dyIK');[IO.File]::WriteAllBytes('C:\req.inf',$b)
```

依序執行三個單行指令（`-config` 為 `Host-01\TYAI-Root-CA`）：

```powershell
certreq -new C:\req.inf C:\req.req
```

```powershell
certreq -submit -config "Host-01\TYAI-Root-CA" -attrib "CertificateTemplate:WebServer" C:\req.req C:\req.cer
```

```powershell
certreq -accept C:\req.cer
```

![PowerShell certreq -accept：已安裝 CN=www.tyai.com.tw 憑證，SAN 含 www.tyai.com.tw 與 tyai.com.tw](/img/iis-02-certreq.png)

> 以 PowerShell 直接建立站台與繫結的指令屬於 114 舊做法（易多出 `http *:443` 繫結），115 已改用上述 IIS 管理員 GUI，未在本輪重新實測。
:::

## 對應評分

> **第 6 項｜10 分**
> 提供 `https://www.tyai.com.tw`（www）與 `https://internal.tyai.com.tw`（linux），檢查憑證資訊正確，並設為網域內瀏覽器的預設首頁。
