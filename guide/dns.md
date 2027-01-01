# DNS 伺服器（第 5、6 項）

::: info 本章對應
升級 AD DS 時，系統已自動安裝 DNS 並建立 `tyai.com.tw` AD 整合區域。本章用 **DNS 管理員** 補上 `www` 與 `internal` 兩筆 A 記錄，讓所有用戶端都能以網域名稱連上網站。
:::

## 需要存在的記錄

| 名稱 | 類型 | 值 | 用途 |
| --- | --- | --- | --- |
| `www.tyai.com.tw` | A | `172.16.1.254` | Host-01 上的 IIS HTTPS 站台（LAN 側） |
| `internal.tyai.com.tw` | A | `139.223.1.100` | Fedora-01 上的 Apache HTTPS 站台（WAN 側） |
| `Host-01.tyai.com.tw` | A | `172.16.1.254`、`139.223.1.1` | 升級 DC 時自動建立（兩張網卡各一筆） |

::: tip 為什麼 Fedora 的記錄叫 internal 而不是 linux
115 試題指定的網址為 `https://internal.tyai.com.tw`（網站名稱仍為 `linux`、實體路徑 `/var/www/linux`，詳見附表 C）。DNS 主機名稱必須建立為 `internal`，瀏覽器才找得到網站。
:::

## 步驟 1：開啟 DNS 管理員

1. 以 `TYAI\Administrator` 登入 Host-01。
2. 開啟 **伺服器管理員** → **工具(T)** → **DNS**。
3. 在左側依序展開 **DNS** → **HOST-01** → **正向對應區域**，再點選 `tyai.com.tw`。
4. 確認右側已列出升級時自動建立的 `Host-01` A 記錄（`172.16.1.254`、`139.223.1.1`），以及 `_msdcs`、`_sites`、`_tcp` 等子資料夾。

## 步驟 2：新增 `www` 主機記錄

1. 在左側對 `tyai.com.tw` 按右鍵 → **新增主機 (A 或 AAAA)…**（也可以在右側空白處按右鍵選取相同項目）。
2. 在「名稱(若使用父系網域，則使用相對名稱)」欄輸入 `www`。**不要**輸入完整的 `www.tyai.com.tw`，否則記錄會變成錯誤的 `www.tyai.com.tw.tyai.com.tw`。
3. 在「IP 位址」欄輸入 `172.16.1.254`。試題沒有指定 `www` 要解析到哪一張網卡，本指南使用 LAN 的 IP，WAN 側的電腦經由 Host-01 路由連線。
4. 按 **新增主機(H)**，出現「主機記錄 www.tyai.com.tw 建立成功。」提示後按 **確定**。
5. 視窗會保持開啟。直接在同一個視窗新增下一筆記錄。

![DNS 新增主機：名稱 www、IP 位址 172.16.1.254](/img/dns-01-add-www.png)

## 步驟 3：新增 `internal` 主機記錄

1. 在名稱欄改填 `internal`，IP 位址欄改填 `139.223.1.100`。
2. 按 **新增主機(H)**，看到「主機記錄 internal.tyai.com.tw 建立成功。」提示後按 **確定**。
3. 按 **完成** 關閉對話框。

![DNS 新增主機：名稱 internal、IP 位址 139.223.1.100](/img/dns-02-add-internal.png)

## 步驟 4：確認記錄

回到 DNS 管理員，右側清單應已出現 `www` 與 `internal` 兩筆 A 記錄。

![DNS 管理員：tyai.com.tw 區域出現 www 與 internal 兩筆 A 記錄](/img/dns-03-records.png)

接著在 Host-01 的 PowerShell 逐行確認：

```powershell
Resolve-DnsName www.tyai.com.tw | Select-Object Name, IPAddress
```

```powershell
Resolve-DnsName internal.tyai.com.tw | Select-Object Name, IPAddress
```

預期分別回傳 `172.16.1.254` 與 `139.223.1.100`。

也可以在用戶端驗證（WK-01 由 DHCP 取得 DNS `172.16.1.254`，NB-01 則將 DNS 設為 `139.223.1.1`）：

```cmd
nslookup www.tyai.com.tw
```

```cmd
nslookup internal.tyai.com.tw
```

## 步驟 5：確認 WAN 側用戶端可查 DNS（防火牆）

DNS Server 預設會監聽所有網路介面。你可能還需要在 Windows Defender 防火牆放行來自 WAN 的連接埠 53 流量。如果 NB-01（139.223.1.200）查詢 DNS 逾時，請在 Host-01 開啟 **具有進階安全性的 Windows Defender 防火牆** 檢查規則：

1. 在伺服器管理員點選 **工具(T)** → **具有進階安全性的 Windows Defender 防火牆**（或執行 `wf.msc`）。
2. 在左側點選 **輸入規則**（Inbound Rules）。
3. 找到現有的 **DNS（TCP，連入）** 與 **DNS（UDP，連入）**（英文介面為 **DNS Server (TCP-In)**／**DNS Server (UDP-In)**，或 **DNS (TCP-In)**／**DNS (UDP-In)**）。本機安裝 DNS 角色後這兩條預設已啟用；只有顯示為停用時才按右鍵 → **啟用規則(E)**。
4. 如果清單中找不到 DNS 規則，請手動新增兩條規則：
   - 點選右側 **新增規則(N)…** → 規則類型選 **連接埠(O)** → 選 TCP、特定本機連接埠填 `53` → 允許連線 → 名稱填 `DNS-TCP-In` → 完成。
   - 重複相同步驟建立 UDP 規則，特定本機連接埠填 `53`，名稱填 `DNS-UDP-In`。

::: tip 115 實測
實驗機安裝 DNS 角色後，Host 本機已可正常解析。WAN 側的 NB-01（DNS 設為 `139.223.1.1`）執行 `nslookup tyai.com.tw` 也能解析出 `172.16.1.254`（見 [NB 章](/guide/notebook)）。若清單中沒有現成的防火牆規則，依上述步驟新增即可。
:::

### 反向對應區域與 PTR（選配）

試題未要求反向查詢。若要建立，請在 DNS 管理員對 **反向對應區域** 按右鍵 → **新增區域** → **主要區域** → **IPv4 反向對應區域**，網路識別碼填入 `172.16.1`。完成後再跑一次精靈，另外建立 `139.223.1` 的區域。接著在兩個區域內各按右鍵 → **新增指標 (PTR)**，主機 IP 分別填 `172.16.1.254` 與 `139.223.1.1`，主機名稱都填 `Host-01.tyai.com.tw`。

115 未實測這一段。

### 轉寄站（選配）

考場環境通常沒有對外網路，不需設定轉寄站。若在練習環境需要對外解析，可在 DNS 管理員對 `HOST-01` 按右鍵 → **內容** → **轉寄站** → **編輯**，加入上游 DNS（例如 `8.8.8.8`、`168.95.1.1`）。

::: details 指令做法（選用）：PowerShell
```powershell
Add-DnsServerResourceRecordA -ZoneName "tyai.com.tw" -Name "www" -IPv4Address "172.16.1.254"
```

```powershell
Add-DnsServerResourceRecordA -ZoneName "tyai.com.tw" -Name "internal" -IPv4Address "139.223.1.100"
```
:::

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| `Resolve-DnsName` 逾時 | DNS 服務尚未啟動 | 檢查 **DNS** 服務狀態，必要時手動啟動 |
| 用戶端查不到 `www` | 用戶端 DNS 位址設錯 | WK 檢查 DHCP 選項 006；NB 確認 DNS 為 `139.223.1.1` |
| 記錄變成 `www.tyai.com.tw.tyai.com.tw` | 新增主機時填入了完整網域名稱 | 刪除該筆記錄後重建，名稱只填 `www` |
| NB 查 DNS 逾時但 Host 本機正常 | 防火牆 53 埠未放行或路由未啟用 | 啟用或新增 TCP／UDP 53 規則，並確認 Host 路由已啟動 |
| `internal` 連到舊名 `linux` | 只建立了 linux 記錄 | 115 試題網址為 `internal.tyai.com.tw`，請建立 `internal` 記錄 |

## 對應評分

> **第 5 項**：網路介面與 IP 設定正確，DNS 解析正常。
> **第 6 項**：`www.tyai.com.tw`、`internal.tyai.com.tw` 可正確解析並以 HTTPS 瀏覽。
