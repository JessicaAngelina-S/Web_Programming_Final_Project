# 小舖｜Web Programming Final Project

一個使用 HTML、CSS、JavaScript、Node.js、Express 與 MongoDB Atlas 製作的網路購物平台。

使用者可以瀏覽及搜尋商品、註冊登入、管理購物車、結帳及查看訂單；管理員可以新增、修改與刪除商品。前端透過 Fetch API 呼叫 RESTful API，後端使用 JWT 驗證身分，密碼則以 Argon2 雜湊後儲存。

## 線上網站

- Render：部署完成後填入網址
- GitHub：填入 repository 網址

## 核心功能

### 一般使用者

- 商品列表、搜尋、分類與價格排序
- 商品詳細資料與庫存顯示
- 會員註冊、登入與登出
- 訪客購物車與登入後購物車同步
- 修改商品數量及移除商品
- 填寫收件資訊並建立訂單
- 查詢自己的歷史訂單

### 管理員

- 新增、修改與刪除商品
- 後端重新驗證 JWT 與資料庫中的 Admin 角色

## 使用技術

| 類別 | 技術 |
|---|---|
| 前端 | HTML、CSS、JavaScript、Fetch API |
| 後端 | Node.js、Express.js |
| 資料庫 | MongoDB Atlas、MongoDB Native Driver |
| 驗證 | JWT、Argon2 |
| 部署 | Render |
| 協作 | Git、GitHub、Feature Branch、Pull Request |

## 系統架構

```mermaid
flowchart LR
    U[使用者瀏覽器] -->|HTML / CSS / JavaScript| F[前端頁面]
    F -->|Fetch / JSON / Bearer Token| A[Express REST API]
    A -->|JWT 與權限驗證| M[Models]
    M -->|MongoDB Driver| D[(MongoDB Atlas)]
    D --> U1[users]
    D --> P1[products]
    D --> C1[carts]
    D --> O1[orders]
```

目前由同一個 Express Web Service 同時提供前端靜態檔案與 `/api` 後端路由，因此前端與後端會一起部署至 Render，並避免額外的跨網域設定。

## 資料庫關聯

```mermaid
erDiagram
    USERS ||--o{ CARTS : owns
    USERS ||--o{ ORDERS : creates
    PRODUCTS ||--o{ CARTS : referenced_by
    PRODUCTS ||--o{ ORDER_ITEMS : referenced_by
```

- `carts.userId` 引用 `users._id`
- `carts.productId` 引用 `products._id`
- `orders.userId` 引用 `users._id`
- `orders.items[].productId` 引用 `products._id`

## 專案目錄

```text
Web_Programming_Final_Project/
├── frontend/                 # HTML、CSS、瀏覽器 JavaScript
├── backend/
│   ├── models/               # users、products、carts、orders 資料操作
│   ├── src/                  # Express、MongoDB 連線、seed、admin
│   ├── tests/                # HTTP API 與 MongoDB 整合測試
│   ├── .env.example
│   └── package.json
├── CONTRIBUTING.md
└── render.yaml
```

## 本機環境設定

### 系統需求

- Node.js 24 LTS
- 可連線的 MongoDB Atlas 資料庫

### 安裝

```powershell
cd backend
npm.cmd ci
```

### 建立環境變數

```powershell
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
notepad .env
```

`backend/.env`：

```dotenv
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/
DB_NAME=YOUR_DATABASE_NAME
JWT_SECRET=至少32字元的隨機字串
PORT=3000
```

`.env` 含有資料庫帳密，不得 commit 或上傳至 GitHub。

### 啟動

```powershell
npm.cmd start
```

- 網站：<http://localhost:3000/>
- 健康檢查：<http://localhost:3000/api/health>

不要直接雙擊 HTML，也不需要另外啟動 Live Server。

### 匯入展示商品

只有在 `products` collection 為空時執行一次：

```powershell
npm.cmd run seed
```

### 建立管理員

先在網站正常註冊，再執行：

```powershell
npm.cmd run admin -- your-email@example.com
```

登出並重新登入後即可看到商品管理功能。

## API 文件摘要

### Authentication

| Method | Endpoint | 說明 | 權限 |
|---|---|---|---|
| POST | `/api/auth/register` | 註冊會員 | 公開 |
| POST | `/api/auth/login` | 登入並取得 JWT | 公開 |
| GET | `/api/auth/me` | 取得目前會員 | 登入 |

### Products

| Method | Endpoint | 說明 | 權限 |
|---|---|---|---|
| GET | `/api/products` | 取得商品 | 公開 |
| GET | `/api/products/:id` | 取得單一商品 | 公開 |
| POST | `/api/products` | 新增商品 | Admin |
| PUT | `/api/products/:id` | 修改商品 | Admin |
| DELETE | `/api/products/:id` | 刪除商品 | Admin |

### Cart

| Method | Endpoint | 說明 | 權限 |
|---|---|---|---|
| GET | `/api/cart` | 取得自己的購物車 | 登入 |
| POST | `/api/cart` | 加入商品 | 登入 |
| PUT | `/api/cart/:productId` | 修改數量 | 登入 |
| DELETE | `/api/cart/:productId` | 移除商品 | 登入 |

### Orders

| Method | Endpoint | 說明 | 權限 |
|---|---|---|---|
| POST | `/api/orders` | 建立訂單 | 登入 |
| GET | `/api/orders` | 取得自己的訂單 | 登入 |
| GET | `/api/orders/:id` | 取得自己的單一訂單 | 訂單本人 |
| PATCH | `/api/orders/:id/cancel` | 取消待處理訂單 | 訂單本人 |
| PATCH | `/api/orders/:id/status` | 更新訂單狀態 | Admin |

受保護的 API 使用：

```http
Authorization: Bearer <token>
Content-Type: application/json
```

## 測試

```powershell
cd backend
npm.cmd test
```

測試涵蓋靜態前端、健康檢查、註冊登入、無效 JWT、商品 CRUD、Admin 權限、購物車資料隔離、訂單價格重算、訂單取消及庫存回補。

真實 MongoDB 測試只可使用允許建立及刪除獨立測試資料庫的測試 URI：

```powershell
$env:MONGODB_TEST_URI="測試用MongoDB連線字串"
npm.cmd run test:mongo
Remove-Item Env:MONGODB_TEST_URI
```

## Git 與 Pull Request 規範

本專案採用 Feature Branch 工作流，不得直接對 `main` commit。

分支命名範例：

```text
frontend/product-pages
frontend/forms-rwd
database/users-products
database/cart-orders
backend/auth-products-api
backend/cart-orders-api
docs/readme-deployment
```

每位成員至少提出 2 個有實質內容的 PR。每個 PR 必須由另一位組員完成 Code Review 並 Approve，才可以合併至 `main`。詳細流程請見 [CONTRIBUTING.md](CONTRIBUTING.md)。

## Render 部署

專案根目錄包含 `render.yaml`，可在 Render 使用 Blueprint 建立 Web Service。

部署時需設定：

```text
MONGODB_URI
DB_NAME
```

`JWT_SECRET` 由 Render 自動產生。部署完成後以 `/api/health` 確認後端，再測試註冊、登入、購物車及訂單。

## AI 工具使用說明

本專案使用 ChatGPT 協助：

- 比對前端 API 規格與既有 MongoDB models
- 建立 Express 路由與 JWT 權限驗證
- 處理前端與資料庫欄位名稱差異
- 檢查購物車同步及訂單交易流程
- 建立 API 自動測試
- 整理 README、啟動方式與部署設定

AI 提供的程式碼與建議均依照專案原有資料結構進行調整，並經過組員閱讀、語法檢查、HTTP API 測試及實際 MongoDB Atlas 註冊測試後才採用。組員仍負責功能確認、版本控制、Code Review 與最終部署。

## 組員分工

| 組員 | 學號 | 負責內容 | GitHub |
|---|---|---|---|
| 請填入 | 01457137 | 後端／依實際分工修正 | 請填入 |
| 請填入 | 01457058 | 資料庫／依實際分工修正 | 請填入 |
| 請填入 | 請填入 | 前端／依實際分工修正 | 請填入 |

## 安全注意事項

- 不得上傳 `.env`、MongoDB URI、資料庫密碼或 JWT secret。
- 前端顯示的角色不能作為授權依據，後端會重新查詢使用者角色。
- 訂單金額由後端依資料庫商品價格重新計算。
- 訂單建立使用 MongoDB transaction，因此需 MongoDB Atlas 或 replica set。

