# DHCP 伺服器（第 7 項，10 分）

::: info 本章對應
第 7 項：DHCP 伺服器設定。發送範圍 `172.16.1.100`–`172.16.1.220`，排除保留 `172.16.1.200`–`172.16.1.220`，其中 `172.16.1.220` 指定保留給 WK-01；選項含正確 DNS 與 Gateway。
:::

::: tip 本章操作方式
115 版使用 **伺服器管理員 → 工具 → DHCP** 主控台的圖形精靈：授權伺服器 → 新增領域 → 設定排除範圍與選項 → 新增保留區。所有步驟在 zh-TW 介面點擊並截圖。
:::

## 先釐清「範圍」與「保留」

| 設定 | 內容 | 意義 |
| --- | --- | --- |
| 位址範圍（Scope） | `172.16.1.100` – `172.16.1.220` | DHCP 管理的位址池（121 個） |
| 排除範圍（Exclusion） | `172.16.1.200` – `172.16.1.220` | 這 21 個位址不自動發放 |
| 保留區（Reservation） | `172.16.1.220` → WK-01 的 MAC | 指定給 WK-01 |

一般用戶端會取得 `172.16.1.100`–`199`（100 個可用位址），`172.16.1.220` 固定發給 WK-01。

::: warning 保留區位址在排除範圍內是正常的
題目同時要求保留 `200`–`220` 與把 `.220` 給 WK-01。Microsoft 文件說明「A reservation that falls into an exclusion range will still work.」，照本章設定即可；114 年實測與 115 本輪重新建置都採相同設定。
:::

## 步驟 1：授權 DHCP 伺服器

在 AD 環境中 DHCP 伺服器須先授權才會發放位址。

1. 伺服器管理員 → **工具(T)** → **DHCP**。
2. 左側展開 **DHCP** → 對 `host-01.tyai.com.tw`（或 `HOST-01`）按右鍵。
3. 選 **授權**（Authorize；若已授權會顯示「取消授權」）。
4. 按 `F5` 重新整理，伺服器圖示的紅色向下箭頭應變成綠色／正常。

## 步驟 2：新增領域 TYAI-LAN

1. 展開伺服器 → 對 **IPv4** 按右鍵 → **新增領域(N)…**。
2. 「歡迎使用新增領域精靈」按 **下一步(N)**。
3. 「領域名稱」：名稱輸入 `TYAI-LAN`（可自由命名），下一步。
4. 「IP 位址範圍」：起始 IP 位址 `172.16.1.100`、結束 IP 位址 `172.16.1.220`、子網路遮罩長度選 `24`（`255.255.255.0`）→ 下一步。
5. 「新增排除範圍」：起始 IP 位址 `172.16.1.200`、結束 IP 位址 `172.16.1.220` → 按 **新增(A)** → 下一步。
6. 「租用期限」：維持預設 8 天 → 下一步。
7. 「設定 DHCP 選項」：選 **是，我現在要設定這些選項(Y)** → 下一步。
8. 「路由器（預設閘道）」：IP 位址欄輸入 `172.16.1.254` → **新增** → 下一步。
9. 「網域名稱與 DNS 伺服器」：父系網域輸入 `tyai.com.tw`；IP 位址輸入 `172.16.1.254` → **新增** → 下一步。
10. 「WINS 伺服器」：不需要，直接下一步。
11. 「啟用領域」：選 **是，立即啟用此領域(Y)** → 下一步 → **完成**。

![新增領域精靈：IP 位址範圍 172.16.1.100–172.16.1.220、遮罩 24](/img/dhcp-02-scope-range.png)

![新增領域精靈：排除範圍 172.16.1.200–172.16.1.220](/img/dhcp-03-exclusion.png)

![新增領域精靈：路由器（預設閘道）172.16.1.254](/img/dhcp-04-router.png)

![新增領域精靈：父系網域 tyai.com.tw、DNS 伺服器 172.16.1.254](/img/dhcp-05-dns.png)

![DHCP 主控台：領域 TYAI-LAN 已啟用、位址集區與排除範圍顯示正確](/img/dhcp-06-scope-done.png)

![DHCP 主控台：領域選項 003 路由器、006 DNS 伺服器、015 DNS 網域名稱](/img/dhcp-08-scope-options.png)

## 步驟 3：為 WK-01 新增保留區（115 已實測）

先在 VirtualBox 建立 WK-01 或開機後取得它的網卡 MAC。可從 VirtualBox 管理員的 WK-01 **設定 → 網路 → 介面卡 1 → 進階** 看到 **MAC 位址**（例如 `08-00-27-XX-XX-XX`），或在 WK-01 開命令提示字元執行 `ipconfig /all` 的「Physical Address」。115 本實驗機 WK-01 的 MAC 為 `0800278037FD`（顯示 `08-00-27-80-37-FD`）。

1. 在 DHCP 主控台展開 **領域 → TYAI-LAN → 保留區**。
2. 對 **保留區** 按右鍵 → **新增保留區(N)…**。
3. 「新增保留區」對話框：
   - **保留名稱(R)**：`WK-01`
   - **IP 位址(P)**：前三段 `172.16.1`，最後一段輸入 `220`
   - **MAC 位址(M)**：輸入 WK-01 網卡的 12 碼 MAC（本實驗機輸入 `0800278037FD`）
   - **支援類型**：維持 **兩者皆可(B)**
   - **描述(E)**：可留空
4. 按 **新增(A)**（欄位會清空）→ **關閉(C)**。
5. 展開 **保留區**，確認清單有一列 `172.16.1.220`、名稱為 `WK-01`（加入網域後會隨 DNS 更新為 `WK-01.tyai.com.tw`）。

![115 DHCP 主控台保留區：172.16.1.220 WK-01.tyai.com.tw](/img/dhcp-09-reservation.png)

## 步驟 4：驗證 WK-01 保留位址（115 已實測）

在 WK-01 開命令提示字元或 PowerShell 執行 `ipconfig /all`，115 實測（WK-01 章 `wk-14-ipconfig.png`）顯示：

```text
Host Name . . . . . . . . . . . . : WK-01
Connection-specific DNS Suffix . : tyai.com.tw
Physical Address . . . . . . . . : 08-00-27-80-37-FD
DHCP Enabled . . . . . . . . . . : Yes
IPv4 Address . . . . . . . . . . : 172.16.1.220(Preferred)
Subnet Mask . . . . . . . . . . . : 255.255.255.0
Default Gateway . . . . . . . . . : 172.16.1.254
DHCP Server . . . . . . . . . . . : 172.16.1.254
DNS Servers . . . . . . . . . . . : 172.16.1.254
Lease Obtained . . . . . . . . . : Friday, December 25, 2026 5:42:57 AM
Lease Expires . . . . . . . . . . : Saturday, January 2, 2027 5:42:57 AM
```

在 Host-01 的 DHCP 主控台展開 **領域 → 位址租用**，115 實測看到 WK-01 的租用 `172.16.1.220`、名稱 `WK-01.tyai.com.tw`、租用到期「保留區(使用中)」、類型 `DHCP`、唯一識別碼 `080027803…`；**保留區** 底下有 WK-01 的 `172.16.1.220`（圖 `dhcp-09-reservation.png`）。

![115 Host-01 DHCP 位址租用：WK-01.tyai.com.tw、172.16.1.220、保留區(使用中)](/img/wk-27-dhcp-lease.png)

::: tip 115 實測結果
DHCP 伺服器已授權、領域 `TYAI-LAN` 啟用，位址集區 `172.16.1.100`–`220`、排除範圍 `172.16.1.200`–`220`，選項 003／006 為 `172.16.1.254`、015 為 `tyai.com.tw`。115 依上述 GUI 建立保留區後，WK-01 開機的 `ipconfig /all` 直接取得保留的 `172.16.1.220`（不必 release／renew）；加入網域後租用名稱自動變成 `WK-01.tyai.com.tw`。保留位址在排除範圍 `200`–`220` 內仍會正常發放，見本章前面的警告。
:::

## 常見問題

| 症狀 | 原因 | 處理 |
| --- | --- | --- |
| WK-01 拿不到 IP | DHCP 伺服器未授權 | 在 DHCP 主控台對伺服器按右鍵「授權」，重新整理 |
| 拿到 `169.254.x.x` | 沒有 DHCP 回應 | 檢查服務、防火牆與 Host-Only 網卡、確認 WK 網路為「僅限主機」 |
| 拿到 `.100`–`.199` 但不是 `.220` | 保留區未建或 MAC 不符 | 在 WK-01 查 `ipconfig /all` 實體位址，修正保留區後 `ipconfig /release`、`ipconfig /renew` |
| 用戶端無法加入網域 | 選項 006 DNS 未設定 | 在「領域選項」確認 006 DNS 伺服器 `172.16.1.254` |
| 保留區建不起來 | MAC 格式錯誤或 IP 不在範圍內 | MAC 用 12 碼十六進位，IP 須在 `172.16.1.100`–`220` 內 |
| 排除範圍沒出現 | 在精靈忘了按「新增」 | 對領域按右鍵 → 位址集區新增排除範圍，或重建領域 |

::: details 指令做法（選用）：PowerShell
```powershell
Add-DhcpServerInDC -DnsName "Host-01.tyai.com.tw" -IPAddress 172.16.1.254
```

```powershell
Add-DhcpServerv4Scope -Name "TYAI-LAN" -StartRange 172.16.1.100 -EndRange 172.16.1.220 -SubnetMask 255.255.255.0 -State Active
```

```powershell
Add-DhcpServerv4ExclusionRange -ScopeId 172.16.1.0 -StartRange 172.16.1.200 -EndRange 172.16.1.220
```

```powershell
Set-DhcpServerv4OptionValue -ScopeId 172.16.1.0 -Router 172.16.1.254 -DnsServer 172.16.1.254 -DnsDomain "tyai.com.tw"
```

```powershell
Add-DhcpServerv4Reservation -ScopeId 172.16.1.0 -IPAddress 172.16.1.220 -ClientId "AA-BB-CC-DD-EE-FF" -Description "WK-01"
```
:::

## 對應評分

> **第 7 項｜DHCP 伺服器設定｜10 分**
> 配發範圍及細項資訊（DNS、Gateway）正確，保留 IP 範圍 172.16.xx.200–220 正確，WK-xx 保留 172.16.xx.220 正確。
