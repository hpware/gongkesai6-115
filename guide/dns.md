# DNS 伺服器（第 5、6 項）

::: info 本章對應
AD DS 升級時已自動安裝 DNS 並建立 `tyai.com.tw` AD 整合區域；本章用 **DNS 管理員** 圖形介面補建 `www` 與 `internal` 兩筆 A 記錄，讓三台用戶端都能用名稱連到網站。
:::

## 需要存在的記錄

| 名稱 | 類型 | 值 | 用途 |
| --- | --- | --- | --- |
| `www.tyai.com.tw` | A | `172.16.1.254` | Host-01 上的 IIS HTTPS 站台（LAN 側） |
| `internal.tyai.com.tw` | A | `139.223.1.100` | Fedora-01 上的 Apache HTTPS 站台（WAN 側） |
| `Host-01.tyai.com.tw` | A | `172.16.1.254`、`139.223.1.1` | 升級 DC 時自動建立（兩張網卡各一筆） |

::: tip 為什麼 Fedora 的記錄叫 internal 而不是 linux
115 試題的網址是 `https://internal.tyai.com.tw`（網站名稱仍叫 `linux`、實體路徑 `/var/www/linux`，見附表 C）。DNS 記錄的主機名稱要用 `internal`，否則瀏覽器找不到網站。
:::

## 步驟 1：開啟 DNS 管理員

1. 以 `TYAI\Administrator` 登入 Host-01。
2. **伺服器管理員** → **工具(T)** → **DNS**。
3. 左側展開 **DNS** → **HOST-01** → **正向對應區域** → 點選 `tyai.com.tw`。
4. 右側應看到升級時自動建立的 `Host-01` A 記錄（`172.16.1.254`、`139.223.1.1`）及 `_msdcs`、`_sites`、`_tcp` 等子資料夾。

## 步驟 2：新增 `www` 主機記錄

1. 在左側對 `tyai.com.tw` 按右鍵 → **新增主機 (A 或 AAAA)…**（也可在右側空白處按右鍵選同一項）。
2. 在「名稱(若使用父系網域，則使用相對名稱)」欄輸入 `www`；**不要**輸入完整 `www.tyai.com.tw`，否則記錄會變成 `www.tyai.com.tw.tyai.com.tw`。
3. 在「IP 位址」欄輸入 `172.16.1.254`。
4. 按 **新增主機(A)**；左上／下方出現「主機記錄已建立」提示後按 **確定**。
5. 此時精靈仍開著，可直接在同一視窗繼續新增下一筆。

![DNS 新增主機：名稱 www、IP 位址 172.16.1.254](/img/dns-01-add-www.png)

## 步驟 3：新增 `internal` 主機記錄

1. 名稱欄改輸入 `internal`，IP 位址改輸入 `139.223.1.100`。
2. 按 **新增主機(A)** → 出現「主機記錄已建立」提示後按 **確定**。
3. 按 **完成** 關閉對話框。

![DNS 新增主機：名稱 internal、IP 位址 139.223.1.100](/img/dns-02-add-internal.png)

## 步驟 4：確認記錄

在 DNS 管理員右側清單應看到 `www` 與 `internal` 兩筆 A 記錄。

![DNS 管理員：tyai.com.tw 區域出現 www 與 internal 兩筆 A 記錄](/img/dns-03-records.png)

在 Host-01 的 PowerShell 單行確認：

```powershell
Resolve-DnsName www.tyai.com.tw | Select-Object Name, IPAddress
```

```powershell
Resolve-DnsName internal.tyai.com.tw | Select-Object Name, IPAddress
```

預期分別回 `172.16.1.254` 與 `139.223.1.100`。

在用戶端驗證（WK-01，DNS 由 DHCP 取得 `172.16.1.254`；NB-01 DNS 設 `139.223.1.1`）：

```cmd
nslookup www.tyai.com.tw
```

```cmd
nslookup internal.tyai.com.tw
```

## 步驟 5：確認 WAN 側用戶端可查 DNS（防火牆）

DNS Server 預設監聽所有介面，但 Windows Defender 防火牆可能要允許來自 WAN 的 53 埠。若 NB-01（139.223.1.200）查 DNS 逾時，在 Host-01 開 **具有進階安全性的 Windows Defender 防火牆**：

1. 伺服器管理員 → **工具(T)** → **具有進階安全性的 Windows Defender 防火牆**（或執行 `wf.msc`）。
2. 左側點選 **輸入規則**（Inbound Rules）。
3. 找到現有的 **DNS Server (TCP-In)** 與 **DNS Server (UDP-In)**（或 **DNS (TCP-In)**／**DNS (UDP-In)**），對它按右鍵 → **啟用規則(E)**。
4. 若清單沒有 DNS 規則，點選右側 **新增規則(N)…** → 規則類型選 **連接埠(O)** → TCP → 特定本機連接埠 `53` → 允許連線 → 名稱 `DNS-TCP-In` → 完成；再重複一次 UDP `53`，命名為 `DNS-UDP-In`。

::: tip 115 實測
本實驗機安裝 DNS 角色後已可從 Host 本機解析；WAN 側 NB-01 查詢在後續跨機測試確認（若防火牆規則不存在，用上述新增規則）。114 年實測 DNS 角色不會自動建立 World Wide Web Services 規則，DNS 則需自行確認。
:::

### 反向對應區域與 PTR（選配）

題目未要求反查。若要建：在 DNS 管理員對 **反向對應區域** 按右鍵 → **新增區域** → **主要區域** → **IPv4 反向對應區域**，網路識別碼填 `172.16.1`（及 `139.223.1`），再於區域內右鍵 → **新增指標 (PTR)**。115 這輪未實測（114 年曾建過，`nslookup` 反查仍顯示 UnKnown，原因未查明）。

### 轉寄站（選配）

考場通常沒有對外網路，不需要轉寄站。若需要對外解析：DNS 管理員對 `HOST-01` 按右鍵 → **內容** → **轉寄站** → **編輯** → 加入上游 DNS（如 `8.8.8.8`、`168.95.1.1`）。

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
| `Resolve-DnsName` 逾時 | DNS 服務未啟動 | 檢查 **DNS** 服務狀態，必要時啟動 |
| 用戶端查不到 `www` | 用戶端 DNS 指向錯誤 | WK 確認 DHCP 選項 006；NB 設 `139.223.1.1` |
| 記錄變成 `www.tyai.com.tw.tyai.com.tw` | 新增時輸入了完整名稱 | 刪除後重建，名稱只填 `www` |
| NB 查 DNS 逾時但 Host 本機正常 | 防火牆 53 埠或路由未開 | 啟用或新增 TCP／UDP 53 規則、確認 Host 路由已啟動 |
| `internal` 連到舊名 `linux` | 只建了 linux 記錄 | 115 網址是 `internal.tyai.com.tw`，要建 `internal` |

## 對應評分

> **第 5 項**：網路介面與 IP 設定正確，DNS 解析正常。
> **第 6 項**：`www.tyai.com.tw`、`internal.tyai.com.tw` 可正確解析並以 HTTPS 瀏覽。
