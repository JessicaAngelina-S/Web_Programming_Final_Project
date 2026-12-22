# 小舖｜Web Programming Final Project

> 互動式全端網路購物平台

---

## 一、專案簡介

「小舖」是一個使用 HTML、CSS、JavaScript、Node.js、Express.js 與 MongoDB Atlas 製作的全端網路購物平台。

### 核心功能

- 商品列表、搜尋、分類與價格排序
- 商品詳細資料與庫存顯示
- 會員註冊、登入與登出
- JWT 身分驗證與角色權限控制
- 購物車新增、修改數量與移除商品
- 填寫收件資料、建立訂單與查詢歷史訂單
- 管理員新增、修改與刪除商品
- RWD 響應式排版與前端表單驗證
- 使用 Fetch API 非同步更新資料

### 線上資源

- Render：<https://web-programming-final-project-vh1z.onrender.com>
- GitHub：<https://github.com/JessicaAngelina-S/Web_Programming_Final_Project>

---

## 二、系統架構

```mermaid
flowchart LR
    U["使用者瀏覽器"] --> F["Frontend<br>HTML / CSS / JavaScript"]
    F -->|"Fetch API / JSON"| B["Backend<br>Node.js / Express.js"]
    B -->|"JWT 驗證與權限控制"| M["Models / Business Logic"]
    M -->|"MongoDB Driver"| D[("MongoDB Atlas")]
    D --> C["Users / Products<br>Carts / Orders"]
    B -->|"JSON Response"| F
    R["Render Cloud"] -.-> F
    R -.-> B
```

### 各層職責

| 層級 | 使用技術 | 主要職責 |
|---|---|---|
| Frontend | HTML、CSS、JavaScript | 顯示頁面、表單驗證、RWD、使用者互動 |
| API | Fetch API、JSON | 非同步傳送請求與接收結果 |
| Backend | Node.js、Express.js | RESTful API、商業邏輯、身分驗證與權限控制 |
| Database | MongoDB Atlas | 儲存會員、商品、購物車與訂單資料 |
| Cloud | Render | 部署前端靜態檔案與 Express 後端服務 |

前端與後端由同一個 Render Web Service 提供，前端使用同網域的 `/api` 呼叫後端，因此不需要額外的跨網域設定。

---

## 三、系統 Demo 流程

```mermaid
flowchart TD
    A["開啟 Render 網站"] --> B["瀏覽、搜尋與分類商品"]
    B --> C["註冊新帳號"]
    C --> D["登入並取得 JWT"]
    D --> E["加入商品至購物車"]
    E --> F["修改數量或移除商品"]
    F --> G["填寫收件資料並結帳"]
    G --> H["建立及查詢訂單"]
    H --> I["重新整理後確認資料仍存在"]
    I --> J["管理員展示商品 CRUD"]
```

### Demo 操作清單

1. 開啟 Render 網站並展示首頁。
2. 使用商品搜尋、分類與價格排序。
3. 點擊商品，展示詳細資料與庫存。
4. 註冊新帳號並重新登入。
5. 加入兩項商品至購物車。
6. 修改商品數量並移除其中一項商品。
7. 重新整理頁面，確認購物車資料仍存在。
8. 填寫收件資料並建立訂單。
9. 開啟「我的訂單」，確認訂單紀錄。
10. 使用管理員帳號展示商品新增、修改與刪除。

### 資料庫連動驗證

即使不開啟 MongoDB Atlas Dashboard，仍可透過下列操作確認資料已保存：

| 操作 | 可驗證的資料 |
|---|---|
| 註冊後登出並重新登入 | `users` 已儲存會員資料 |
| 重新整理後購物車仍存在 | `carts` 已儲存購物車資料 |
| 商品列表可正常讀取 | `products` 具有商品資料 |
| 建立後可查詢歷史訂單 | `orders` 已儲存訂單資料 |

---

## 四、RESTful API 設計

### CRUD 對應

```mermaid
flowchart LR
    GET["GET<br>讀取資料"] --> API["Express RESTful API"]
    POST["POST<br>建立資料"] --> API
    PUT["PUT / PATCH<br>修改資料"] --> API
    DELETE["DELETE<br>刪除資料"] --> API
```

### Authentication API

| Method | Endpoint | 功能 | 權限 |
|---|---|---|---|
| POST | `/api/auth/register` | 註冊會員 | 公開 |
| POST | `/api/auth/login` | 登入並取得 JWT | 公開 |
| GET | `/api/auth/me` | 取得目前會員資料 | 登入 |

### Products API

| Method | Endpoint | 功能 | 權限 |
|---|---|---|---|
| GET | `/api/products` | 取得商品列表 | 公開 |
| GET | `/api/products/:id` | 取得單一商品 | 公開 |
| POST | `/api/products` | 新增商品 | Admin |
| PUT | `/api/products/:id` | 修改商品 | Admin |
| DELETE | `/api/products/:id` | 刪除商品 | Admin |

### Cart API

| Method | Endpoint | 功能 | 權限 |
|---|---|---|---|
| GET | `/api/cart` | 取得自己的購物車 | 登入 |
| POST | `/api/cart` | 加入商品 | 登入 |
| PUT | `/api/cart/:productId` | 修改商品數量 | 登入 |
| DELETE | `/api/cart/:productId` | 移除商品 | 登入 |

### Orders API

| Method | Endpoint | 功能 | 權限 |
|---|---|---|---|
| POST | `/api/orders` | 建立訂單 | 登入 |
| GET | `/api/orders` | 取得自己的訂單 | 登入 |
| GET | `/api/orders/:id` | 取得自己的單一訂單 | 訂單本人 |
| PATCH | `/api/orders/:id/cancel` | 取消待處理訂單 | 訂單本人 |
| PATCH | `/api/orders/:id/status` | 更新訂單狀態 | Admin |

### 身分驗證與安全設計

- 密碼使用 Argon2 雜湊後儲存，不保存明文密碼。
- 登入成功後由後端產生 JWT。
- 受保護的 API 使用 `Authorization: Bearer <token>`。
- 管理員功能由後端重新查詢資料庫角色，不信任前端顯示的角色。
- 建立訂單時，由後端重新查詢商品價格並計算總金額。
- 購物車及訂單依登入者 ID 隔離，使用者只能讀取自己的資料。

---

## 五、資料庫 Schema

```mermaid
erDiagram
    USERS ||--o{ CARTS : owns
    USERS ||--o{ ORDERS : creates
    PRODUCTS ||--o{ CARTS : referenced_by
    PRODUCTS ||--o{ ORDER_ITEMS : referenced_by

    USERS {
        ObjectId _id
        string name
        string email
        string passwordHash
        string role
    }

    PRODUCTS {
        ObjectId _id
        string name
        number price
        number stock
        string category
        string description
        string image
    }

    CARTS {
        ObjectId userId
        ObjectId productId
        number quantity
    }

    ORDERS {
        ObjectId _id
        ObjectId userId
        array items
        string status
        number total
        object shipping
    }
```

### Collections 與引用關係

| Collection | 主要內容 | 引用關係 |
|---|---|---|
| `users` | 姓名、Email、密碼雜湊與角色 | 由 `carts.userId`、`orders.userId` 引用 |
| `products` | 名稱、價格、庫存、分類、說明與圖片 | 由 `carts.productId`、`orders.items[].productId` 引用 |
| `carts` | 使用者、商品與數量 | 引用 `users` 與 `products` |
| `orders` | 訂購者、訂單項目、總金額、狀態及收件資料 | 引用 `users` 與 `products` |

### 關聯說明

- 一位使用者可以擁有多筆購物車資料。
- 一位使用者可以建立多筆訂單。
- 同一項商品可以出現在多位使用者的購物車中。
- 同一項商品可以被多筆訂單項目引用。
- 使用 ObjectId 引用可以避免重複儲存完整的會員及商品資料。

---

## 六、GitHub 協作流程

```mermaid
flowchart LR
    A["建立 Feature Branch"] --> B["開發與 Commit"]
    B --> C["建立 Pull Request"]
    C --> D["Files changed / Code Review"]
    D --> E["Merge 至 main"]
    E --> F["Render 自動部署"]
```

### 協作方式

- 前端、後端、資料庫及文件分別於不同 Feature Branch 開發。
- 透過 Pull Request 檢查 Commit 與 Files changed。
- 合併後由 `main` 作為最終整合版本。
- GitHub Repository 保留 Commit、PR 與 Merge 紀錄。

### 報告時展示

- Repository 首頁與 `main` 分支內容
- Pull Requests 清單
- 已合併 PR 的 Conversation、Commits 與 Files changed
- 各成員的 Commit 紀錄
- README 的啟動、API、部署及 AI 使用說明

---

## 七、AI 工具使用方式

本專案使用 ChatGPT 協助：

- 比對前端 API 規格與既有 MongoDB Models
- 建立 Express 路由與 JWT 權限驗證
- 處理前端與資料庫欄位名稱差異
- 檢查購物車同步及訂單流程
- 建立 HTTP API 自動測試
- 排查 MongoDB Atlas Network Access 與 TLS 問題
- 整理 README、環境設定及 Render 部署方式

AI 提供的程式碼與建議皆依專案實際資料結構調整，並透過語法檢查、HTTP API 測試及實際操作確認後採用。組員仍負責功能確認、版本控制、Code Review 與最終部署。

---

## 八、測試與驗收

### 已完成項目

- [x] 前端頁面與 RWD 排版
- [x] Fetch API 非同步串接
- [x] RESTful API 完整 CRUD
- [x] 會員註冊與登入
- [x] JWT 身分驗證
- [x] Argon2 密碼雜湊
- [x] 商品、購物車與訂單資料操作
- [x] HTTP API 自動測試 7/7 通過
- [x] README 與 Render Blueprint
- [ ] MongoDB Atlas 加入 Render Outbound IP
- [ ] Render 最終成功部署與線上功能測試

### Render 連線設定

MongoDB Atlas 的 Network Access 需加入 Render Outbound IP 範圍：

```text
74.220.48.0/24
74.220.56.0/24
```

加入並顯示為 `Active` 後，在 Render 執行：

```text
Manual Deploy → Deploy latest commit
```

---

## 九、報告前檢查

- [ ] Render 部署狀態顯示 `Live`
- [ ] 報告前先開啟網站暖機
- [ ] 測試註冊與重新登入
- [ ] 測試商品搜尋、分類與排序
- [ ] 測試購物車新增、修改及刪除
- [ ] 測試訂單建立與查詢
- [ ] 準備一般會員與 Admin 帳號
- [ ] 預先開啟 Render、GitHub 與 HackMD 分頁
- [ ] 準備網站操作錄影作為備援
- [ ] 確認簡報與網站網址正確

