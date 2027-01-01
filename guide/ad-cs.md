# 企業根 CA 與憑證（第 6 項，10 分）

::: info 本章對應
第 6 項：建置 CA 並核發網頁憑證，讓網頁伺服器能以 HTTPS 正常連線。所有加入 `tyai.com.tw` 網域的電腦都會自動信任這個根憑證授權單位。CA 須同時提供**網頁伺服器**（IIS `www`、Fedora `internal`）與**遠端服務**（Fedora 遠端桌面 TLS）憑證。
:::

::: tip 本章操作方式
115 版的操作順序如下：

1. 透過 **伺服器管理員「新增角色及功能」** 安裝 AD CS，再點選上方旗幟圖示的 **「設定目的伺服器上的 Active Directory 憑證服務」** 精靈建置企業根 CA `TYAI-Root-CA`。
2. （選用）在 **憑證範本主控台** 建立遠端服務範本 `RemoteService` 並在 CA 啟用。
3. 透過 `certlm.msc` 將根 CA 匯出至 `C:\certs\ca.cer`。
4. 在 **Default Domain Policy** 匯入根 CA，讓所有網域電腦自動信任。

實測範圍：本章步驟 1–4 與步驟 6 為 115 GUI 實測；步驟 5 的憑證在 IIS 與 Fedora 章申請，也已實測（含 Fedora 遠端桌面 TLS 憑證，2026-12-25 已由 NB-01 遠端桌面連線驗證）。
:::

## 前提

- 已依照 [AD DS 章](/guide/ad-ds) 升級為網域控制站（**切勿在升級 DC 之前安裝 AD CS**，否則升級將失敗並跳出「已安裝憑證伺服器」）。
- 已使用 `TYAI\Administrator` 登入。

## 步驟 1：用「新增角色及功能」安裝 AD CS

1. 開啟伺服器管理員 → **管理(M)** → **新增角色及功能(A)**。
2. 依序通過前置畫面：「開始之前」按 **下一步**；「安裝類型」維持 **角色型或功能型安裝** → 下一步；「伺服器選擇」確認選取 `Host-01.tyai.com.tw` → 下一步。
3. 「伺服器角色」勾選 **Active Directory 憑證服務**，跳出「新增 Active Directory 憑證服務 所需的功能?」時按 **新增功能** → 下一步。
4. 「功能」頁與「AD CS」說明頁皆直接按下一步。
5. 「角色服務」頁勾選以下兩項：
   - **憑證授權單位**（CA 本體）
   - **憑證授權單位網頁註冊**（`/certsrv`，Fedora-01 申請憑證時會用到，請勿略過）

   勾選「憑證授權單位網頁註冊」會跳出「新增 憑證授權單位網頁註冊 所需的功能?」，按 **新增功能**。
6. 按下一步 → 在「確認安裝選項」點選 **安裝(I)** → 安裝完成後按 **關閉**。

![角色服務：勾選「憑證授權單位」與「憑證授權單位網頁註冊」](/img/ad-cs-01-role-services.png)

![安裝完成：Active Directory 憑證服務安裝成功，需要設定](/img/ad-cs-02-role-done.png)

## 步驟 2：用設定精靈建立企業根 CA

1. 點選伺服器管理員上方的 **旗幟圖示** → **設定目的伺服器上的 Active Directory 憑證服務**。
2. 「認證」頁確認為 `TYAI\Administrator` → 下一步。
3. 「角色服務」勾選 **憑證授權單位** 與 **憑證授權單位網頁註冊** → 下一步。
4. 「安裝類型」選 **企業 CA(E)**（主機已加入網域，預設已勾選）→ 下一步。
5. 「CA 類型」選 **根 CA(R)** → 下一步。
6. 「私密金鑰」選 **建立新的私密金鑰(R)** → 下一步。
7. 「CA 的密碼編譯」維持預設值：密碼編譯提供者 **RSA#Microsoft Software Key Storage Provider**、金鑰長度 **2048**、雜湊演算法 **SHA256** → 下一步。
8. 「CA 名稱」：**這個 CA 的一般名稱(C)** 預設為 `tyai-HOST-01-CA`，請全選改為 `TYAI-Root-CA`；辨別名稱尾碼維持預設 `DC=tyai,DC=com,DC=tw` → 下一步。
9. 「有效期間」維持預設 **5 年** → 下一步。
10. 「CA 資料庫」維持預設 `C:\Windows\system32\CertLog` → 下一步。
11. 「確認」頁核對各項設定：CA 類型 **企業根**、密碼編譯提供者、SHA256、2048、有效期間 5 年、辨別名稱 `CN=TYAI-Root-CA,DC=tyai,DC=com,DC=tw` → 按 **設定**。
12. 「結果」頁顯示 **憑證授權單位 設定成功** 與 **憑證授權單位網頁註冊 設定成功** 後，按 **關閉**。

![AD CS 設定精靈：安裝類型選「企業 CA」](/img/ad-cs-03-enterprise.png)

![CA 類型：選「根 CA」](/img/ad-cs-04-root-ca.png)

![CA 的密碼編譯：RSA#Microsoft Software Key Storage Provider、2048、SHA256](/img/ad-cs-05-crypto.png)

![CA 名稱：一般名稱填 TYAI-Root-CA](/img/ad-cs-06-name.png)

![設定結果：憑證授權單位與憑證授權單位網頁註冊皆設定成功](/img/ad-cs-07-result.png)

## 步驟 3：確認 CA 運作與憑證範本

1. 開啟伺服器管理員 → **工具(T)** → **憑證授權單位**，展開 `TYAI 的憑證授權單位 (本機)` → `TYAI-Root-CA`，確認底下有 **已撤銷的憑證**、**已發出的憑證**、**擱置要求**、**失敗的要求** 與 **憑證範本**。
2. 在 Host-01 的 PowerShell 逐行驗證服務狀態：

```powershell
Get-Service CertSvc | Format-Table Name, Status
```

```powershell
certutil -ping
```

預期輸出：`CertSvc` 狀態為 `Running`，`certutil -ping` 顯示已連線至 `Host-01.tyai.com.tw\TYAI-Root-CA`、伺服器 `"TYAI-Root-CA" ICertRequest2 介面執行中`，且命令成功完成。

![憑證授權單位主控台：TYAI-Root-CA 已啟動](/img/ad-cs-08-console.png)

![PowerShell 驗證：CertSvc Running、certutil -ping 成功](/img/ad-cs-12-verify.png)

### 3.1 憑證範本：Web 伺服器（必要）與 RemoteService（選用）

CA 的 **憑證範本** 資料夾預設已啟用 **Web 伺服器**（使用目的為 **伺服器驗證**），可直接簽發 IIS `www` 與 Fedora `internal` 的 HTTPS 憑證。

不過 Windows Server 2022 zh-TW 未安裝 RDS 角色時，預設範本清單中沒有「遠端桌面」範本。本指南的 Fedora 遠端桌面直接使用 **Web 伺服器** 範本簽發的憑證，**時間不夠可以略過以下步驟，直接到步驟 4**。若想另外準備一個遠端服務專用範本，可在 **憑證範本主控台** 複製「Web 伺服器」建立 `RemoteService`：

1. 開啟開始功能表 → 搜尋 `certtmpl.msc` → 按 Enter 開啟 **憑證範本主控台**。
2. 在清單中對 **Web 伺服器** 按右鍵 → **複製範本(U)**。
3. 在「新範本 的內容」的 **一般** 分頁中設定：
   - **範本顯示名稱(E)**：輸入 `RemoteService`（範本名稱會同步更新）
   - 有效期間維持預設 **2 年**
4. 按 **確定**，確認清單最下方出現 `RemoteService`（版本 100.2、使用目的為伺服器驗證）。
5. 切回 **憑證授權單位** 主控台，對 **憑證範本** 按右鍵 → **新增(N)** → **要發出的憑證範本(T)**。
6. 在「啟用憑證範本」清單選取 `RemoteService` → 按 **確定**，確認 **憑證範本** 中同時列出 `RemoteService` 與 **Web 伺服器**。

![憑證授權單位 → 憑證範本：已啟用 RemoteService 與 Web 伺服器](/img/ad-cs-09-templates.png)

![憑證範本主控台：複製 Web 伺服器，範本名稱改為 RemoteService](/img/ad-cs-10-template-new.png)

![啟用憑證範本：選取 RemoteService 後按確定](/img/ad-cs-11-enable-template.png)

::: tip 115 實測：本機根憑證存放區可能有兩張相同根憑證
使用 `certlm.msc` 或 `Get-ChildItem Cert:\LocalMachine\Root` 查詢時，`受信任的根憑證授權單位` 中可能同時看到兩張指紋相同的 `TYAI-Root-CA`（主體皆為 `CN=TYAI-Root-CA, DC=tyai, DC=com, DC=tw`）。以 PowerShell 匯出或比對時加上 `Select-Object -First 1` 即可；使用 `certlm.msc` 圖形介面時任選其中一張匯出即可。
:::

## 步驟 4：匯出根 CA 憑證到 `C:\certs\ca.cer`

Fedora-01 未加入網域，因此需要手動帶入根 CA 憑證檔；已加入網域的電腦則會透過步驟 6 的 GPO 自動取得。

1. 開啟開始功能表 → 搜尋 `certlm.msc` → 按 Enter 開啟 **certlm - [憑證 - 本機電腦]**。
2. 在左側展開 **憑證 - 本機電腦** → **受信任的根憑證授權單位** → **憑證**。
3. 對清單中的 **TYAI-Root-CA** 按右鍵 → **所有工作(K)** → **匯出(E)…**。
4. 在憑證匯出精靈按「下一步」→ 選 **Base-64 編碼 X.509 (.CER)(S)** → 下一步。
5. 點選 **瀏覽(R)…**，在另存新檔視窗的「檔案名稱」欄輸入 `C:\` 後按 Enter。點選 **新增資料夾** 建立 `certs`（若已存在可略過），進入 `certs` 資料夾後輸入檔名 `ca.cer`，按 **存檔(S)**。
6. 回到精靈確認路徑為 `C:\certs\ca.cer` → 下一步 → **完成(F)**，看到「匯出成功」後按 **確定**。
7. 可開啟檔案總管確認 `C:\certs\ca.cer` 已成功建立。

![憑證匯出精靈完成頁：檔名 C:\certs\ca.cer、格式 Base64 編碼 X.509 (.CER)](/img/ad-cs-13-export-done.png)

## 步驟 5：簽發網站與遠端服務憑證（115 已在 IIS、Fedora 章實測）

試題要求企業根 CA「負責提供網頁伺服器及遠端服務憑證」。CA 建好後，憑證是在用到它的章節申請的，115 都以圖形介面實測過：

| 憑證 | 在哪裡申請 | 方法（115 實測） |
| --- | --- | --- |
| `www.tyai.com.tw`（IIS） | [IIS 章](/guide/iis) 步驟 3 | Host-01 的 `certlm.msc` →「要求新憑證」，範本選 **Web 伺服器**，在內容加入 SAN |
| `internal.tyai.com.tw`（Fedora Apache） | [Fedora 章](/guide/linux) 4.3 | Fedora-01 產生私鑰與 CSR，再用 Firefox 開 `http://172.16.1.254/certsrv` 的「進階憑證要求」貼上 CSR，範本選 **Web 伺服器** |
| Fedora 遠端桌面（GNOME RDP） | [Fedora 章](/guide/linux) 5.5 | 以 `grdctl --system rdp set-tls-cert`／`set-tls-key` 改用 `TYAI-Root-CA` 簽發的 `internal.crt`／`internal.key`（SAN `DNS:internal.tyai.com.tw`），改擁有者並重啟 `gnome-remote-desktop`；NB-01 以 `internal.tyai.com.tw:3389` 連線無憑證警告 |

IIS 管理員內建的「建立網域憑證」只能填一般名稱（CN），不能加**主體別名 SAN**；現代 Edge 與 Chrome 要求憑證含 SAN，否則會出現 `ERR_CERT_COMMON_NAME_INVALID`。所以 `www` 的憑證要用 `certlm.msc`（或下方的 `certreq`）申請，不要用 IIS 的「建立網域憑證」。

步驟 3.1 建立的 `RemoteService` 範本是給遠端服務憑證用的備用範本；使用 **Web 伺服器** 範本簽發的憑證同樣是「伺服器驗證」用途，也可以用在遠端桌面。

::: details 指令做法（選用）：用 `certreq` 申請 `www` 憑證
**① 建立請求檔 `C:\req.inf`**

使用記事本（或 PowerShell 的 `@'...'@ | Set-Content`）建立以下內容並儲存為 `C:\req.inf`：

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
| `MachineKeySet = TRUE` | 將私鑰存於電腦帳戶存放區，IIS 才能讀取 |
| `OID 1.3.6.1.5.5.7.3.1` | 伺服器驗證 EKU（TLS server auth） |
| `2.5.29.17` + `_continue_` | 主體別名 SAN（包含 `www.tyai.com.tw` 與 `tyai.com.tw`） |

**② 產生、送出與接受憑證（Host-01 PowerShell，每個區塊一條）**

```powershell
certreq -new C:\req.inf C:\req.req
```

```powershell
certreq -submit -config "Host-01\TYAI-Root-CA" -attrib "CertificateTemplate:WebServer" C:\req.req C:\req.cer
```

```powershell
certreq -accept C:\req.cer
```

`-config` 的格式為 `<CA 主機>\<CA 名稱>`；如果不確定名稱，可查看 `certutil -ping` 的輸出或憑證授權單位主控台。

成功時，`certreq -submit` 會回傳「發行的憑證(已發行) 已發出」。`RequestId` 由 CA 依序編號，每次不同。

申請完成後，到 IIS 管理員點選伺服器節點 `HOST-01` →「伺服器憑證」，清單應有 `www.tyai.com.tw`、簽發者 `TYAI-Root-CA`。
:::

## 步驟 6：讓網域電腦自動信任根 CA（Default Domain Policy）

企業根 CA 會經由 Active Directory 發佈根憑證，網域電腦通常會自動信任。本章再把 `TYAI-Root-CA` 匯入 `Default Domain Policy`，讓設定看得見，也方便向評審說明。匯入後，WK-01 與 NB-01 在下次登入或執行 `gpupdate /force` 後就會套用這項原則。

1. 開啟開始功能表 → 搜尋 `gpmc.msc` → 按 Enter 開啟 **群組原則管理**。
2. 依序展開 **樹系: tyai.com.tw** → **網域** → **tyai.com.tw**。
3. 對 **Default Domain Policy** 按右鍵 → **編輯(E)…**，開啟 **群組原則管理編輯器**。
4. 展開 **電腦設定 → 原則 → Windows 設定 → 安全性設定 → 公開金鑰原則**。
5. 在右側對 **受信任的根憑證授權單位** 按右鍵 → **匯入(I)…**。
6. 在憑證匯入精靈依序操作：存放位置選 **本機電腦(L)** → 下一步 → **檔案名稱(F)** 輸入 `C:\certs\ca.cer` → 下一步 → 憑證存放區維持 **受信任的根憑證授權單位** → 下一步 → **完成(F)** → 跳出「匯入執行成功」時按 **確定**。
7. 確認「受信任的根憑證授權單位」中出現 **TYAI-Root-CA**（簽發者 `TYAI-Root-CA`、到期日為核發日 5 年後，你的日期會和截圖不同），且狀態列顯示存放區包含 1 個憑證。

![憑證匯入精靈完成頁：匯入 C:\certs\ca.cer 到受信任的根憑證授權單位](/img/ad-cs-14-gpo-import.png)

![憑證匯入精靈：匯入執行成功](/img/ad-cs-15-gpo-import-ok.png)

![Default Domain Policy：受信任的根憑證授權單位含 TYAI-Root-CA](/img/ad-cs-16-gpo-root-cert.png)

最後在用戶端（WK-01／NB-01）套用原則並驗證：

```powershell
gpupdate /force
```

```powershell
Get-ChildItem Cert:\LocalMachine\Root | Where-Object Subject -match 'TYAI-Root-CA' | Select-Object Subject, Thumbprint
```

### 網頁註冊 `/certsrv`（選配）

步驟 1 已勾選「憑證授權單位網頁註冊」並於步驟 2 完成設定。你可在瀏覽器開啟 `http://localhost/certsrv/` 確認頁面已上線（114 年實測未登入時會回傳 401）。

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| 設定精靈找不到「企業」選項 | 伺服器尚未升級為 DC | 先完成 AD DS 網域控制站升級 |
| 升級 DC 失敗：已安裝憑證伺服器 | 在升級前先安裝了 AD CS | 移除 AD CS 角色後再重新升級 |
| 瀏覽 HTTPS 出現憑證警告 | 用戶端尚未信任根 CA 或憑證缺少 SAN | 確認 Default Domain Policy 已匯入根 CA 並執行 `gpupdate /force`，並檢查請求檔中的 `2.5.29.17` SAN |
| `certreq -submit` 找不到 CA | `-config` 的主機或 CA 名稱錯誤 | 先執行 `certutil -ping` 查看 CA 名稱，主機名稱可用 `Host-01` |
| 憑證授權單位主控台顯示紅色停止 | CA 服務未啟動 | 對 CA 按右鍵 → 所有工作 → 啟動 |
| 網域電腦看不到 TYAI-Root-CA | 尚未套用 GPO | 在用戶端執行 `gpupdate /force` 後重新開機，或檢查 Default Domain Policy → 受信任的根憑證授權單位 |
| 啟用憑證範本找不到遠端服務範本 | 尚未建立自訂範本 | 依步驟 3.1 使用 `certtmpl.msc` 複製 Web 伺服器為 `RemoteService`，再回到 CA 啟用 |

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
> 提供 https 網站（www、internal）並檢查憑證資訊正確；Linux 站台啟用基本驗證，且僅限 WK-xx 使用 root 帳戶登入瀏覽。
