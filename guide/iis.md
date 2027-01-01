# IIS 與 HTTPS 網站（第 6 項，10 分）

::: info 本章對應
第 6 項（Windows 部分）：架設 `https://www.tyai.com.tw`，讓 Fedora-xx、WK-xx 與 NB-xx 皆能正常瀏覽，並確認網頁憑證資訊正確。首頁須為藍色字體、H3 字級並置中對齊，第一列顯示 `崗位號碼：XX`，第二列顯示 `選手姓名：XXX`。Edge 預設首頁的群組原則與 `internal.tyai.com.tw`（Fedora）設定分別說明於 [登入設定章](/guide/logon) 與 [Fedora 章](/guide/linux)。
:::

::: tip 本章操作方式
115 版的操作順序如下：

1. 用 **檔案總管** 建立 `C:\web\www` 並準備 UTF-8 編碼的 `index.html`（考場直接使用記事本輸入即可；本實驗室遠端主控台無法直接輸入中文，改用 PowerShell 寫入）。
2. 在 **憑證 - 本機電腦（`certlm.msc`）→ 要求新憑證** 選取 **Web 伺服器** 範本申請含 SAN 的憑證（2026-12-22 實測的 `certreq` 指令做法已移至文末「指令做法（選用）」）。
3. 透過 **IIS 管理員** 的「新增網站」與「編輯網站繫結」建立 HTTPS 站台。
4. 用 Edge 與 PowerShell 驗證。

以下所有按鈕名稱皆為 115 本輪 zh-TW 介面實際操作所見。
:::

## 兩個站台的分工

| 站台 | 實體路徑 | 通訊協定 | 說明 |
| --- | --- | --- | --- |
| Default Web Site | `C:\inetpub\wwwroot` | HTTP（80） | 保留不動（附表 C 明列） |
| www | `C:\web\www` | HTTPS（443） | 評分目標，主機名稱為 `www.tyai.com.tw` |

## 步驟 1：用檔案總管建立 `C:\web\www`

1. 點選工作列的檔案總管（黃色資料夾圖示）→ 在左側點選 **本機** → 連按兩下 **System (C:)**。
2. 在右側空白處按右鍵 → **新增(W)** → **資料夾(F)**，輸入 `web` 後按 Enter。
3. 進入 `web` 資料夾，再次於空白處按右鍵 → **新增(W)** → **資料夾(F)**，輸入 `www` 後按 Enter。
4. 確認網址列顯示 `C:\web\www`（此時資料夾為空）。

::: warning 本機輸入法需在英文模式
本實驗室遠端主控台預設為中文注音模式。輸入路徑或英文前，請先按一次 `Shift` 切換成工作列顯示「英」，避免注音輸入法攔截按鍵，造成漏字。
:::

## 步驟 2：建立 `C:\web\www\index.html`

開啟 **記事本**，輸入以下內容（將 `01` 換成自己的崗位號碼、`王小明` 換成自己的姓名）。再按 **檔案(F)** → **另存為…(A)**，在 **另存新檔** 視窗設定：位置選 `C:\web\www`、**存檔類型(T)** 選 **所有檔案**、**檔案名稱(N)** 輸入 `index.html`、**編碼(E)** 選 `UTF-8`，按 **存檔**。

存檔後，在檔案總管的 **檢視** 分頁勾選 **副檔名**，確認檔名是 `index.html`，不是 `index.html.txt`；檔名錯誤時網站會找不到首頁。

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

115 實測備註：因遠端主控台無法直接送出中文按鍵，實驗室改用 PowerShell 將同一份 UTF-8 HTML 以 Base64 解碼寫入 `C:\web\www\index.html`（詳見文末「指令做法（選用）」）。寫入後在檔案總管對 `index.html` 按右鍵 → **開啟檔案(H)** → **選擇其他應用程式(C)** → **記事本**，確認中文顯示正常且右下角狀態列編碼為 `UTF-8`：

![記事本開啟 C:\web\www\index.html：中文正常顯示、狀態列 UTF-8](/img/iis-01-index-notepad.png)

::: tip 藍色 H3 兩行字
試題要求「網頁內容選用藍色字體，字體大小 H3，須包含第一列崗位號碼：XX，第二列選手姓名：XXX，置中對齊」。其中 `body style="text-align:center;color:blue"` 控制置中與藍色，`<h3>` 對應 H3 字級。注意 114 年為四行紅字，115 年已改為兩行藍字，請勿照抄 114 年範例。記事本存檔時編碼務必選 `UTF-8`，並保留 HTML 內的 `<meta charset="utf-8">`。
:::

## 步驟 3：用 `certlm.msc` 的「要求新憑證」申請含 SAN 的網站憑證

115 版（2026-12-23 實測）改用 **憑證 - 本機電腦** 的 AD CS 註冊原則圖形介面申請憑證，步驟如下：

::: warning 清單沒有 Web 伺服器或顯示「無法使用」時
`certlm.msc` 的 **要求新憑證** 清單若看不到 **Web 伺服器**，先勾選清單下方的 **顯示所有範本(A)**；若 **Web 伺服器** 狀態為 **無法使用**（訊息「憑證範本上的權限不允許目前的使用者註冊這類型的憑證」），代表網域控制站電腦帳戶沒有此範本的註冊權限。請開啟 `certtmpl.msc` → 對 **Web 伺服器** 按右鍵 → **內容** → **安全性** 分頁 → **新增(D)…** → 輸入 `Domain Controllers` → **確定**，在權限清單勾選 **讀取** 與 **註冊** 的 **允許** → **確定**。完成後重新開啟 **要求新憑證** 精靈，即可看到 **Web 伺服器** 狀態為 **可用**（本次 2026-12-28 實測）。
:::

1. 在開始功能表搜尋 `certlm.msc` → 開啟 **憑證 - 本機電腦**，在左側展開 **個人** → 點選 **憑證**。
2. 對左側的 **憑證** 資料夾按右鍵 → **所有工作(K)** → **要求新憑證(R)…**。
3. **選取憑證註冊原則**：維持預設 **Active Directory 註冊原則** → **下一步(N)**。
4. **要求憑證**：勾選清單中的 **Web 伺服器**（即 Web Server 範本）。勾選後下方會出現黃色驚嘆號連結「需要更多資訊才能註冊此憑證。請按一下此處以設定設定值。」，點選此連結開啟 **憑證內容**。
5. 進入 **憑證內容** 的 **主體** 分頁：
   - **主體名稱**：**類型(T)** 下拉選 **一般名稱**，**值(V)** 輸入 `www.tyai.com.tw`，按主體名稱右側的 **新增 >**（右側清單出現 `CN=www.tyai.com.tw`）。
   - **別名**：**類型(Y)** 下拉選 **DNS**，**值(U)** 先輸入 `www.tyai.com.tw` 按別名右側的 **新增 >**，再輸入 `tyai.com.tw` 按 **新增 >**。確認右側清單已有 `DNS www.tyai.com.tw` 與 `DNS tyai.com.tw`。
   - 核對畫面如下圖後，按 **確定**：

![憑證內容：主體 CN=www.tyai.com.tw、別名 DNS www.tyai.com.tw 與 tyai.com.tw](/img/iis-12-cert-props.png)

6. 回到 **要求憑證** 頁面，此時 **Web 伺服器** 已勾選且 **註冊(E)** 變成可點選狀態，按下 **註冊(E)**：

![要求憑證：勾選 Web 伺服器、下方設定連結已完成，按註冊](/img/iis-11-enroll-template.png)

7. 等待進度畫面「正在要求憑證。請稍候...」完成後，出現 **憑證安裝結果**，確認 **Web 伺服器** 狀態為 **已成功**，按 **完成(F)**：

![憑證安裝結果：Web 伺服器 狀態 已成功](/img/iis-13-enroll-success.png)

8. 回到 **個人** → **憑證** 可看到新憑證 `www.tyai.com.tw`（發行者 `TYAI-Root-CA`、到期日為核發日 2 年後，本次為 2028/12/27、使用目的為伺服器驗證）；開啟 IIS 管理員的 **伺服器憑證** 清單時，也會同步列出 `www.tyai.com.tw`（發行者 `TYAI-Root-CA`）：

![IIS 管理員 → 伺服器憑證：www.tyai.com.tw 由 TYAI-Root-CA 簽發](/img/iis-03-certs.png)

::: warning IIS 的「建立網域憑證」不能設 SAN
IIS 管理員 → **伺服器憑證** → 動作窗格中的 **建立網域憑證…** 精靈只提供一般名稱（CN）、組織等欄位，無法設定**主體別名 SAN**（本輪實際開啟確認後即取消）。現代 Edge 與 Chrome 瀏覽器要求憑證必含 SAN，否則會顯示 `ERR_CERT_COMMON_NAME_INVALID`，因此請採用上述 `certlm.msc` 的 **Web 伺服器** 範本加 **憑證內容** 別名，或在考場使用文末「指令做法（選用）」的 `certreq`。
:::

## 步驟 4：用 IIS 管理員新增網站 `www`

1. 在左側展開 `HOST-01` → 點選 **網站**，確認 **Default Web Site** 仍在清單中（`C:\inetpub\wwwroot` 請保持不動）。
2. 點選右側動作窗格的 **新增網站…**。
3. 在「新增網站」視窗填寫以下設定：
   - **站台名稱(S)**：`www`（輸入後 **應用程式集區(L)** 會自動帶入 `www`）
   - **實體路徑(P)**：`C:\web\www`
   - **繫結**：**類型(T)** 下拉選 `https`（連接埠自動改為 `443`）、**IP 位址(I)** 維持 `(全部未指定)`
   - **主機名稱(H)**：`www.tyai.com.tw`
   - **SSL 憑證(F)**：下拉選取 `www.tyai.com.tw`
   - **立即啟動網站(M)**：維持勾選
4. 確認設定如下圖後按 **確定**：

![IIS 管理員 → 新增網站：站台名稱 www、實體路徑 C:\web\www、https 443、主機名稱 www.tyai.com.tw、SSL 憑證 www.tyai.com.tw](/img/iis-04-add-site.png)

5. 確認網站清單共有兩列：`Default Web Site`（ID 1、`*:80 (http)`）與 `www`（ID 2、狀態 **已啟動**、繫結 `www.tyai.com.tw on *:443 (https)`、路徑 `C:\web\www`）：

![IIS 管理員 → 站台：Default Web Site 不變，www 已啟動且繫結 www.tyai.com.tw on *:443 (https)](/img/iis-05-sites.png)

::: tip 115 實測：用 IIS 管理員新增 https 繫結不會多出 http 繫結
114 年以 PowerShell 執行 `New-Website ... -Port 443` 時會誤建出 `http *:443`，必須再手動補建 https 並移除 http。115 改由 IIS 管理員「新增網站」精靈直接選擇 https，建立後即只有正確的 https 繫結（站台清單直接顯示 `www.tyai.com.tw on *:443 (https)`）。
:::

## 步驟 5：確認繫結與站台設定

1. 在左側點選 `www`，再點右側動作窗格的 **繫結…**，確認清單只有一列：類型 `https`、主機名稱 `www.tyai.com.tw`、連接埠 `443`、IP 位址 `*`。
2. 選取該列後點 **編輯(E)…**，逐項確認 **類型** 為 `https`、**IP 位址** 為 `全部未指定`、**連接埠** 為 `443`、**主機名稱** 為 `www.tyai.com.tw`、**SSL 憑證** 為 `www.tyai.com.tw`，確認無誤後按 **確定** 與 **關閉**。
   - 實測備註：本輪改繫結步驟 3 以 GUI 新註冊的憑證；如果下拉清單同時出現兩張同名 `www.tyai.com.tw`，可選取後按 **檢視(V)…** 確認有效期間為核發日 2 年後（本次 `2026/12/28` 至 `2028/12/27`；確認完成後已刪除先前以 `certreq` 簽發的舊憑證）。
3. 也可點選右側動作窗格的 **基本設定…**，再次確認站台名稱 `www`、應用程式集區 `www` 與實體路徑 `C:\web\www`。

![編輯網站繫結：https、443、主機名稱 www.tyai.com.tw、SSL 憑證 www.tyai.com.tw](/img/iis-06-binding.png)

## 步驟 6：防火牆新增 TCP 443 輸入規則

先看輸入規則清單是否已有啟用的 **全球資訊網服務（HTTPS輸入流量）**（TCP 443）。115 實驗機上已有這條規則，也有 HTTP 的 TCP 80 規則；另外仍手動新增了 `HTTPS-In`，兩者並存沒有問題。若清單中沒有，或想確保 443 已放行，請手動新增：

1. 在開始功能表搜尋 `wf.msc` → 開啟 **具有進階安全性的 Windows Defender 防火牆**。
2. 在左側點選 **輸入規則** → 點選右側動作窗格的 **新增規則(N)…**。
3. **規則類型**：選 **連接埠(O)** → **下一步(N)**。
4. **通訊協定及連接埠**：選 **TCP(T)** → 在 **特定本機連接埠(S)** 輸入 `443` → **下一步(N)**。
5. **動作**：選 **允許連線(A)** → **下一步(N)**。
6. **設定檔**：保持 **網域(D)**、**私人(P)**、**公用(U)** 三項全勾 → **下一步(N)**。
7. **名稱**：輸入 `HTTPS-In` → **完成(F)**。
8. 回到輸入規則清單，確認最上方已出現 `HTTPS-In`，且設定檔為 `全部`、已啟用為 `是`、動作為 `允許`：

![Windows Defender 防火牆輸入規則：HTTPS-In 已啟用，設定檔全部、允許](/img/iis-07-firewall.png)

::: warning `/certsrv` 等 HTTP 80 需求
Fedora-01 申請憑證時，要用 HTTP 80 開啟 `http://172.16.1.254/certsrv`（見 [Fedora 章](/guide/linux) 4.3）。請確認輸入規則中有啟用的 **全球資訊網服務（HTTP輸入流量）**（TCP 80）。115 實驗機上已有這條規則；若考場沒有，請比照上述步驟新增 TCP 80 規則。
:::

## 步驟 7：驗證

### 在 Host-01 本機（Edge）

::: tip 首次開啟 Edge 的設定畫面
全新安裝的 Windows Server 第一次開啟 Microsoft Edge 時，會先出現歡迎與資料匯入設定畫面（本輪 2026-12-28 實測依序為「在沒有您的資料的情況下開始」→「確認並繼續」→「在沒有 Google 資料的情況下繼續」→「確認並繼續」→取消開機自動啟動後「確認並開始瀏覽」共 5 頁），依序完成後才會進入瀏覽器；之後再於網址列輸入 `https://www.tyai.com.tw`。
:::

1. 開啟 Microsoft Edge，在網址列輸入 `https://www.tyai.com.tw` 並按 Enter。
2. 畫面應直接顯示藍色 H3 兩行字，**沒有任何憑證警告**，且網址列左側顯示鎖頭圖示：

![Edge 開啟 https://www.tyai.com.tw：藍色 H3 兩行字、網址列鎖頭、無憑證警告](/img/iis-08-edge-site.png)

3. 點選網址列鎖頭 → **連線安全** → **憑證有效**，開啟「憑證檢視器：www.tyai.com.tw」核對以下資訊：
   - **發行給**：一般名稱（CN）為 `www.tyai.com.tw`
   - **發行者**：一般名稱（CN）為 `TYAI-Root-CA`
   - **有效期間**：核發日 2 年後（本次 2026/12/28 至 2028/12/27）
   - **詳細資料(D)** 分頁中的憑證階層顯示 `TYAI-Root-CA → www.tyai.com.tw`

![Edge 憑證檢視器：www.tyai.com.tw、發行者 TYAI-Root-CA、有效期間為核發日 2 年後（圖為 2026/12/23–2028/12/22 實測）](/img/iis-09-edge-cert.png)

4. 切換至 **詳細資料(D)** 分頁，在 **憑證欄位** 清單點選 **憑證主體別名**，確認下方 **欄位值** 顯示 `DNS 名稱: www.tyai.com.tw` 與 `DNS 名稱: tyai.com.tw`，代表 SAN 設定正確：

![Edge 憑證檢視器 詳細資料：憑證主體別名含 DNS 名稱 www.tyai.com.tw 與 tyai.com.tw](/img/iis-14-edge-san.png)

5. 開啟 PowerShell 執行單行驗證（不加 `-SkipCertificateCheck`）：

```powershell
(Invoke-WebRequest -Uri "https://www.tyai.com.tw" -UseBasicParsing).StatusCode
```

實測結果回傳 `200`：

![PowerShell Invoke-WebRequest 回傳 200](/img/iis-10-http200.png)

### 在三台用戶端（115 已實測 WK-01、NB-01）

| 用戶端 | 方法與預期 |
| --- | --- |
| WK-01 | 加入網域並套用 GPO 後，開啟 Edge 首頁自動載入 `https://www.tyai.com.tw` 且無憑證警告（115 已實測，詳見 [WK 章](/guide/wk)） |
| NB-01 | 同上，透過 Host WAN `139.223.1.1` 閘道與 DNS 連線至 `172.16.1.254`（115 以 VirtualBox 的 NB-01 實測：Edge 首頁自動開啟、無憑證警告，詳見 [NB 章](/guide/notebook) 第 5 節） |
| Fedora-01 | 將根 CA 憑證匯入 `/etc/pki/ca-trust/source/anchors/` 並執行 `update-ca-trust` 後，以 `curl https://www.tyai.com.tw/` 驗證回傳 200（115 已實測，詳見 [Fedora 章](/guide/linux) 第 4 節） |

::: tip 115 實測範圍
實測結果：Host-01 本機的 Edge 與 PowerShell 驗證皆已通過；WK-01 加入網域後亦於 2026-12-25 實測通過，Edge 首頁自動開啟 `https://www.tyai.com.tw`、顯示藍色 H3 頁面並回傳 `HTTP/1.1 200 OK` 且無憑證警告（見 [WK 章](/guide/wk)）。NB-01（VirtualBox 虛擬機）也於 2026-12-25 實測通過：`IT02` 第一次開 Edge 完成歡迎精靈後自動開啟 `https://www.tyai.com.tw`，無憑證警告，憑證 Issued by `TYAI-Root-CA`，`curl.exe` 回 `HTTP/1.1 200 OK`（見 [NB 章](/guide/notebook) 第 5 節）。Fedora-01 以 `curl` 驗證 `www=200` 見 [Fedora 章](/guide/linux) 第 4 節。
:::

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 瀏覽出現憑證警告 `ERR_CERT_COMMON_NAME_INVALID` | 憑證缺少 SAN，或 SAN 不含 `www.tyai.com.tw` | 在 `certlm.msc` 憑證內容的 **別名 → DNS** 加入 `www.tyai.com.tw`（或確認文末 `certreq` 的 `[Extensions] 2.5.29.17`） |
| 瀏覽出現憑證警告 `ERR_CERT_AUTHORITY_INVALID` | 電腦尚未信任 `TYAI-Root-CA` | 確認已匯入根 CA 的 GPO，執行 `gpupdate /force` 後重新開啟瀏覽器 |
| 404 找不到網頁 | 缺少 `index.html` 或路徑設錯 | 確認 `C:\web\www\index.html` 存在，且 IIS 站台實體路徑為 `C:\web\www` |
| 連不上（逾時） | 防火牆未放行或站台未啟動 | 新增或啟用 TCP 443 規則，在 IIS 管理員確認 `www` 已啟動；跨網段連線也需確認 Host 路由已啟用 |
| 新增網站時 SSL 憑證下拉為空 | 尚未簽發並安裝憑證 | 先完成步驟 3（`certlm.msc` 要求新憑證），再重開 IIS 管理員或按 `F5` 重新整理 |
| 中文顯示亂碼 | 檔案編碼不是 UTF-8 | 用記事本另存新檔時將編碼選為 UTF-8，並確認 HTML 含有 `<meta charset="utf-8">` |
| 顯示預設 IIS 歡迎畫面 | 連到 Default Web Site 或主機名稱繫結不符 | 確認瀏覽網址為 `https://www.tyai.com.tw`，且主機名稱繫結設定正確 |

::: details 指令做法（選用）：PowerShell 寫檔與 2026-12-22 實測的 `certreq` 替代做法
以 Base64 寫入 `index.html`（考場直接使用記事本即可；以下為本輪實測指令）：

```powershell
$b=[Convert]::FromBase64String('PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9InpoLUhhbnQiPgo8aGVhZD48bWV0YSBjaGFyc2V0PSJ1dGYtOCI+PHRpdGxlPnd3dy50eWFpLmNvbS50dzwvdGl0bGU+PC9oZWFkPgo8Ym9keSBzdHlsZT0idGV4dC1hbGlnbjpjZW50ZXI7Y29sb3I6Ymx1ZTttYXJnaW4tdG9wOjE1JSI+CiAgPGgzPuW0l+S9jeiZn+eivO+8mjAxPC9oMz4KICA8aDM+6YG45omL5aeT5ZCN77ya546L5bCP5piOPC9oMz4KPC9ib2R5Pgo8L2h0bWw+Cg==');[IO.File]::WriteAllBytes('C:\web\www\index.html',$b)
```

如果偏好以 `certreq` 指令申請含 SAN 憑證，可參考以下替代做法。

實測（2026-12-22）成功時，`certreq -submit` 回傳「發行的憑證(已發行) 已發出」，`certreq -accept` 回傳「已安裝的憑證」。請核對主體為 `CN=www.tyai.com.tw`、SAN 含 `www.tyai.com.tw` 與 `tyai.com.tw`；`RequestId` 和指紋每次都不同。

先寫入 `C:\req.inf`（各欄位說明詳見 [AD CS 章](/guide/ad-cs) 步驟 5 的 `certreq` 折疊區塊）：

```powershell
$b=[Convert]::FromBase64String('W05ld1JlcXVlc3RdClN1YmplY3QgPSAiQ049d3d3LnR5YWkuY29tLnR3IgpLZXlTcGVjID0gMQpLZXlMZW5ndGggPSAyMDQ4CkV4cG9ydGFibGUgPSBUUlVFCk1hY2hpbmVLZXlTZXQgPSBUUlVFClByb3ZpZGVyTmFtZSA9ICJNaWNyb3NvZnQgUlNBIFNDaGFubmVsIENyeXB0b2dyYXBoaWMgUHJvdmlkZXIiClByb3ZpZGVyVHlwZSA9IDEyClJlcXVlc3RUeXBlID0gUEtDUzEwCktleVVzYWdlID0gMHhhMAoKW0VuaGFuY2VkS2V5VXNhZ2VFeHRlbnNpb25dCk9JRCA9IDEuMy42LjEuNS41LjcuMy4xCgpbRXh0ZW5zaW9uc10KMi41LjI5LjE3ID0gInt0ZXh0fSIKX2NvbnRpbnVlXyA9ICJkbnM9d3d3LnR5YWkuY29tLnR3JmRucz10eWFpLmNvbS50dyIK');[IO.File]::WriteAllBytes('C:\req.inf',$b)
```

依序執行以下三個單行指令（`-config` 為 `Host-01\TYAI-Root-CA`）：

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

> 以 PowerShell 直接建立站台與繫結屬於 114 年舊做法（容易多出 `http *:443` 繫結），115 年已改用上述 IIS 管理員圖形介面，未於本輪重新實測。
:::

## 對應評分

> **第 6 項｜10 分**
> 提供 `https://www.tyai.com.tw`（www）與 `https://internal.tyai.com.tw`（linux），確認憑證資訊正確，並設為網域內瀏覽器的預設首頁。
