# 企業根 CA 與憑證（第 6 項，10 分）

::: info 本章對應
第 6 項：建立 CA 並提供網頁憑證，網頁伺服器透過 HTTPS 正常連線；所有加入 `tyai.com.tw` 網域的電腦自動信任此根憑證授權單位。CA 要提供**網頁伺服器**（IIS `www`、Fedora `internal`）及**遠端服務**（Fedora 遠端桌面 TLS）憑證。
:::

::: tip 本章操作方式
115 版以 **伺服器管理員「新增角色及功能」** 加裝 AD CS，再用上方旗幟圖示的 **「設定目的伺服器上的 Active Directory 憑證服務」** 精靈建立企業根 CA `TYAI-Root-CA`；以 **憑證範本主控台** 建立遠端服務範本 `RemoteService` 並在 CA 啟用；用 `certlm.msc` 匯出根 CA 到 `C:\certs\ca.cer`；最後在 **Default Domain Policy** 匯入根 CA，讓所有網域電腦自動信任。本章步驟 1–4 與步驟 6 為 115 GUI 實測；步驟 5 的憑證申請待 IIS／Fedora 章節實測（標示未實測）。
:::

## 前提

- 已依 [AD DS 章](/guide/ad-ds) 完成網域控制站升級（**切勿在升級 DC 前安裝 AD CS**，否則升級會失敗並顯示「已安裝憑證伺服器」）。
- 以 `TYAI\Administrator` 登入。

## 步驟 1：用「新增角色及功能」安裝 AD CS

1. 伺服器管理員 → **管理(M)** → **新增角色及功能(A)**。
2. 「開始之前」按 **下一步**；「安裝類型」維持 **角色型或功能型安裝** → 下一步；「伺服器選擇」確認 `Host-01.tyai.com.tw` → 下一步。
3. 「伺服器角色」勾選 **Active Directory 憑證服務**，跳出「新增 Active Directory 憑證服務 所需的功能?」時按 **新增功能** → 下一步。
4. 「功能」頁直接下一步；「AD CS」說明頁下一步。
5. 「角色服務」頁勾選：
   - **憑證授權單位**（CA 本體）
   - **憑證授權單位網頁註冊**（`/certsrv`，選配）

   勾選「憑證授權單位網頁註冊」會跳出「新增 憑證授權單位網頁註冊 所需的功能?」，按 **新增功能**。
6. 下一步 → 「確認安裝選項」按 **安裝(I)** → 完成後按 **關閉**。

![角色服務：勾選「憑證授權單位」與「憑證授權單位網頁註冊」](/img/ad-cs-01-role-services.png)

![安裝完成：Active Directory 憑證服務安裝成功，需要設定](/img/ad-cs-02-role-done.png)

## 步驟 2：用設定精靈建立企業根 CA

1. 點選伺服器管理員上方的 **旗幟圖示** → **設定目的伺服器上的 Active Directory 憑證服務**。
2. 「認證」頁確認 `TYAI\Administrator` → 下一步。
3. 「角色服務」勾選 **憑證授權單位** 與 **憑證授權單位網頁註冊** → 下一步。
4. 「安裝類型」選 **企業 CA(E)**（已在網域中，預設已選）→ 下一步。
5. 「CA 類型」選 **根 CA(R)** → 下一步。
6. 「私密金鑰」選 **建立新的私密金鑰(R)** → 下一步。
7. 「CA 的密碼編譯」維持預設：密碼編譯提供者 **RSA#Microsoft Software Key Storage Provider**、金鑰長度 **2048**、雜湊演算法 **SHA256** → 下一步。
8. 「CA 名稱」：**這個 CA 的一般名稱(C)** 預設是 `tyai-HOST-01-CA`，全選後輸入 `TYAI-Root-CA` → 下一步。辨別名稱尾碼維持 `DC=tyai,DC=com,DC=tw`。
9. 「有效期間」維持預設 **5 年** → 下一步。
10. 「CA 資料庫」維持預設 `C:\Windows\system32\CertLog` → 下一步。
11. 「確認」頁核對：CA 類型 **企業根**、密碼編譯提供者、SHA256、2048、有效期間 5 年、別名 `CN=TYAI-Root-CA,DC=tyai,DC=com,DC=tw` → 按 **設定**。
12. 「結果」頁顯示 **憑證授權單位 設定成功** 與 **憑證授權單位網頁註冊 設定成功** → 按 **關閉**。

![AD CS 設定精靈：安裝類型選「企業 CA」](/img/ad-cs-03-enterprise.png)

![CA 類型：選「根 CA」](/img/ad-cs-04-root-ca.png)

![CA 的密碼編譯：RSA#Microsoft Software Key Storage Provider、2048、SHA256](/img/ad-cs-05-crypto.png)

![CA 名稱：一般名稱填 TYAI-Root-CA](/img/ad-cs-06-name.png)

![設定結果：憑證授權單位與憑證授權單位網頁註冊皆設定成功](/img/ad-cs-07-result.png)

## 步驟 3：確認 CA 運作與憑證範本

1. 伺服器管理員 → **工具(T)** → **憑證授權單位**，展開 `TYAI 的憑證授權單位 (本機)` → `TYAI-Root-CA`，應看到 **已撤銷的憑證**、**已發出的憑證**、**擱置要求**、**失敗的要求**、**憑證範本**。
2. 在 Host-01 的 PowerShell 單行驗證：

```powershell
Get-Service CertSvc | Format-Table Name, Status
```

```powershell
certutil -ping
```

預期 `CertSvc` 為 `Running`，`certutil -ping` 顯示連線到 `Host-01.tyai.com.tw\TYAI-Root-CA`，伺服器 `"TYAI-Root-CA" ICertRequest2 介面執行中`，命令成功完成。

![憑證授權單位主控台：TYAI-Root-CA 已啟動](/img/ad-cs-08-console.png)

![PowerShell 驗證：CertSvc Running、certutil -ping 成功](/img/ad-cs-12-verify.png)

### 3.1 憑證範本：Web 伺服器與遠端服務（RemoteService）

CA 的 **憑證範本** 資料夾預設已啟用 **Web 伺服器**（使用目的 **伺服器驗證**），可用來簽發 IIS `www` 與 Fedora `internal` 的 HTTPS 憑證。Windows Server 2022 zh-TW 預設範本清單沒有「遠端桌面」範本（未安裝 RDS 角色時），本指南以 **憑證範本主控台** 複製「Web 伺服器」建立遠端服務範本 `RemoteService`（同樣是伺服器驗證，供 Fedora GNOME 遠端桌面 TLS 使用）。

1. 開始按鈕 → 搜尋 `certtmpl.msc` → Enter 開啟 **憑證範本主控台**。
2. 在清單對 **Web 伺服器** 按右鍵 → **複製範本(U)**。
3. 在「新範本 的內容」的 **一般** 頁：
   - **範本顯示名稱(E)**：輸入 `RemoteService`（範本名稱會同步更新）
   - 有效期間維持預設 **2 年**
4. 按 **確定**，清單最下方出現 `RemoteService`（版本 100.2、使用目的 伺服器驗證）。
5. 回到 **憑證授權單位** 主控台，對 **憑證範本** 按右鍵 → **新增(N)** → **要發出的憑證範本(T)**。
6. 在「啟用憑證範本」清單選取 `RemoteService` → **確定**；**憑證範本** 清單應同時看到 `RemoteService` 與 **Web 伺服器**。

![憑證授權單位 → 憑證範本：已啟用 RemoteService 與 Web 伺服器](/img/ad-cs-09-templates.png)

![憑證範本主控台：複製 Web 伺服器，範本名稱改為 RemoteService](/img/ad-cs-10-template-new.png)

![啟用憑證範本：選取 RemoteService 後按確定](/img/ad-cs-11-enable-template.png)

::: tip 115 實測：本機根憑證存放區可能有兩張相同根憑證
用 `certlm.msc` 或 `Get-ChildItem Cert:\LocalMachine\Root` 查看時，`受信任的根憑證授權單位` 可能出現兩張相同指紋的 `TYAI-Root-CA`（主體 `CN=TYAI-Root-CA, DC=tyai, DC=com, DC=tw`）。用 PowerShell 匯出或比對時加 `Select-Object -First 1`；用 `certlm.msc` 圖形介面任選一張匯出即可。
:::

## 步驟 4：匯出根 CA 憑證到 `C:\certs\ca.cer`

Fedora-01 不在網域，需要拿到根 CA 檔案（網域電腦則由步驟 6 的 GPO 自動取得）。

1. 開始按鈕 → 搜尋 `certlm.msc` → Enter 開啟 **certlm - [憑證 - 本機電腦]**。
2. 左側展開 **憑證 - 本機電腦** → **受信任的根憑證授權單位** → **憑證**。
3. 對清單中的 **TYAI-Root-CA** 按右鍵 → **所有工作(K)** → **匯出(E)…**。
4. 憑證匯出精靈：下一步 → 選 **Base-64 編碼 X.509 (.CER)(S)** → 下一步。
5. 按 **瀏覽(R)…** → 在另存新檔對話框的「檔案名稱」欄輸入 `C:\` 後按 Enter → 按 **新增資料夾** 建立 `certs`（若已存在可略過）→ 進入 `certs` → 檔名輸入 `ca.cer` → **存檔(S)**。
6. 回到精靈確認檔名 `C:\certs\ca.cer` → 下一步 → **完成(F)** → 顯示「匯出成功」按 **確定**。
7. 確認 `C:\certs\ca.cer` 存在（可用檔案總管查看）。

![憑證匯出精靈完成頁：檔名 C:\certs\ca.cer、格式 Base64 編碼 X.509 (.CER)](/img/ad-cs-13-export-done.png)

## 步驟 5：簽發網站與遠端服務憑證（本輪未實測）

::: warning 本輪進度
115 本輪 GUI 重建到 AD CS 章時尚未建立 IIS 與 Fedora-01，以下申請步驟保留自 114 年實測與 cmd-build 狀態，待 IIS 章與 Linux 章補測截圖。
:::

IIS 管理員的「建立網域憑證」精靈只能輸入一般名稱（CN），無法輸入**主體別名 SAN**；現代 Edge／Chrome 要求 SAN，缺少 SAN 會出現 `ERR_CERT_COMMON_NAME_INVALID`。因此用 `certreq` 建立含 SAN 的請求並向企業 CA 申請，完成後憑證會出現在 **IIS 管理員 → 伺服器憑證**（[IIS 章](/guide/iis) 綁定）。

### 5.1 建立請求檔 `C:\req.inf`

以記事本（或 PowerShell `@'...'@ | Set-Content`）建立下列內容並存成 `C:\req.inf`：

```ini
[NewRequest]
Subject = "CN=www.tyai.com.tw"
KeySpec = 1
KeyLength = 2048
Exportable = TRUE
MachineKeySet = TRUE
ProviderName = "Microsoft RSA SChannel Cryptographic Provider"
ProviderType = 12
RequestType = PKCS10
KeyUsage = 0xa0

[EnhancedKeyUsageExtension]
OID = 1.3.6.1.5.5.7.3.1

[Extensions]
2.5.29.17 = "{text}"
_continue_ = "dns=www.tyai.com.tw&dns=tyai.com.tw"
```

| 欄位 | 作用 |
| --- | --- |
| `MachineKeySet = TRUE` | 私鑰存到電腦帳戶，IIS 才讀得到 |
| `OID 1.3.6.1.5.5.7.3.1` | 伺服器驗證 EKU（TLS server auth） |
| `2.5.29.17` + `_continue_` | 主體別名 SAN（含 `www.tyai.com.tw`、`tyai.com.tw`） |

### 5.2 產生、送出與接受憑證（在 Host-01 PowerShell 單行）

```powershell
certreq -new C:\req.inf C:\req.req
```

```powershell
certreq -submit -config "Host-01\TYAI-Root-CA" -attrib "CertificateTemplate:WebServer" C:\req.req C:\req.cer
```

```powershell
certreq -accept C:\req.cer
```

`-config` 格式為 `<CA 主機>\<CA 名稱>`；不確定時看 `certutil -ping` 輸出或憑證授權單位主控台。實測 `certreq -submit` 回 `RequestId: 3`、「發行的憑證(已發行) 已發出」。

### 5.3 在 IIS 管理員確認憑證

伺服器管理員 → **工具(T)** → **Internet Information Services (IIS) 管理員** → 點伺服器節點 `HOST-01` → 功能檢視點 **伺服器憑證**，清單應看到 `www.tyai.com.tw`、簽發者 `TYAI-Root-CA`。

### 5.4 Fedora 的 `internal.tyai.com.tw` 憑證（網頁＋遠端桌面共用）

在 Fedora-01 產生私鑰與含 SAN 的 CSR（私鑰不離開 Fedora），把 CSR 經 VirtualBox 共用資料夾 `C:\certs` 交給 Host-01 的 CA 簽發，再把簽好的 `.cer` 與根 CA `.cer` 帶回 Fedora。詳細 Fedora 端指令見 [Fedora 章](/guide/linux#_4-https-站台-internal-tyai-com-tw)。

Fedora 端（終端機，Linux 設定檔／命令允許）：

```bash
sudo openssl req -new -newkey rsa:2048 -nodes -keyout /etc/pki/tls/private/internal.key -out /tmp/internal.csr -subj "/C=TW/ST=Kaohsiung/O=TYAI/CN=internal.tyai.com.tw" -addext "subjectAltName=DNS:internal.tyai.com.tw,DNS:Fedora-01.tyai.com.tw"
```

在 Host-01 用同一個 CA 簽發（單行；網頁憑證用 `WebServer` 範本，遠端桌面服務可用步驟 3.1 建立的 `RemoteService` 範本）：

```powershell
certreq -submit -config "Host-01\TYAI-Root-CA" -attrib "CertificateTemplate:WebServer" C:\certs\internal.csr C:\certs\internal.cer
```

同一張 CA 憑證（`internal.crt`／`internal.key`）也作為 GNOME 遠端桌面的 TLS 憑證，符合第 6 項「遠端服務憑證」的要求。

## 步驟 6：讓網域電腦自動信任根 CA（Default Domain Policy）

115 本輪檢查 `Default Domain Policy` 時尚未包含 `TYAI-Root-CA`（PowerShell `Get-GPOReport -Name "Default Domain Policy" -ReportType Xml | Select-String TYAI-Root-CA` 無輸出），因此在 Default Domain Policy 明確匯入根 CA，加入網域的 WK-01／NB-01 下次登入或 `gpupdate /force` 後會自動信任。

1. 開始按鈕 → 搜尋 `gpmc.msc` → Enter 開啟 **群組原則管理**。
2. 展開 **樹系: tyai.com.tw** → **網域** → **tyai.com.tw**。
3. 對 **Default Domain Policy** 按右鍵 → **編輯(E)…** 開啟 **群組原則管理編輯器**。
4. 展開 **電腦設定 → 原則 → Windows 設定 → 安全性設定 → 公開金鑰原則**。
5. 在右側對 **受信任的根憑證授權單位** 按右鍵 → **匯入(I)…**。
6. 憑證匯入精靈：存放位置選 **本機電腦(L)** → 下一步 → **檔案名稱(F)** 輸入 `C:\certs\ca.cer` → 下一步 → 憑證存放區維持 **受信任的根憑證授權單位** → 下一步 → **完成(F)** → 顯示「匯入執行成功」按 **確定**。
7. 在「受信任的根憑證授權單位」應看到一筆 **TYAI-Root-CA**（簽發者 `TYAI-Root-CA`、到期日 2031/12/22），狀態列顯示存放區包含 1 個憑證。

![憑證匯入精靈完成頁：匯入 C:\certs\ca.cer 到受信任的根憑證授權單位](/img/ad-cs-14-gpo-import.png)

![憑證匯入精靈：匯入執行成功](/img/ad-cs-15-gpo-import-ok.png)

![Default Domain Policy：受信任的根憑證授權單位含 TYAI-Root-CA](/img/ad-cs-16-gpo-root-cert.png)

在用戶端（WK-01／NB-01）套用後確認：

```powershell
gpupdate /force
```

```powershell
Get-ChildItem Cert:\LocalMachine\Root | Where-Object Subject -match 'TYAI-Root-CA' | Select-Object Subject, Thumbprint
```

### 網頁註冊 `/certsrv`（選配）

角色安裝精靈已勾選「憑證授權單位網頁註冊」並在步驟 2 設定成功；可在瀏覽器開 `http://localhost/certsrv/` 驗證頁面存在（未登入回 401；114 年實測）。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 設定精靈找不到「企業」選項 | 尚未升級為 DC | 先完成 AD DS 升級 |
| 升級 DC 失敗：已安裝憑證伺服器 | 先裝了 AD CS | 移除 AD CS 角色後重新升級 |
| 瀏覽 HTTPS 出現憑證警告 | 用戶端不信任根 CA 或缺少 SAN | 確認 Default Domain Policy 已匯入根 CA 並執行 `gpupdate /force`；確認請求檔的 `2.5.29.17` SAN |
| `certreq -submit` 找不到 CA | `-config` 主機或 CA 名稱錯 | 先 `certutil -ping` 看 CA 名稱，主機可用 `Host-01` |
| 憑證授權單位主控台顯示紅色停止 | CA 尚未啟動 | 對 CA 按右鍵 → 所有工作 → 啟動 |
| 網域電腦看不到 TYAI-Root-CA | 尚未套用 GPO | 用戶端 `gpupdate /force` 後重開，或檢查 Default Domain Policy → 受信任的根憑證授權單位 |
| 啟用憑證範本找不到遠端服務範本 | 尚未建立範本 | 依步驟 3.1 用 `certtmpl.msc` 複製 Web 伺服器為 `RemoteService` 並在 CA 啟用 |

::: details 指令做法（選用）：PowerShell
```powershell
Install-WindowsFeature -Name ADCS-Cert-Authority,ADCS-Web-Enrollment -IncludeManagementTools
```

```powershell
Install-AdcsCertificationAuthority -CAType EnterpriseRootCA -CryptoProviderName "RSA#Microsoft Software Key Storage Provider" -KeyLength 2048 -HashAlgorithmName SHA256 -CACommonName "TYAI-Root-CA" -ValidityPeriod Years -ValidityPeriodUnits 5 -Force
```

```powershell
Install-AdcsWebEnrollment -Force
```
:::

## 對應評分

> **第 6 項｜建立 CA 並提供網頁憑證，網頁伺服器透過 https 正常連線｜10 分**
> 提供 https 網站（www、internal）並檢查憑證資訊正確；Linux 站台基本驗證，僅 WK-xx 使用 root 帳戶可登入瀏覽。
