## 一、啟動方式（Windows / VS Code）

1. 解壓縮後，以 VS Code 開啟 `Web_Programming_Final_Project`。
2. 準備 **Node.js 22 LTS 以上**，終端機執行：

```powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

3. 開啟 backend/.env，填入資料庫組員提供的實際 MongoDB URI、資料庫名稱，以及上一步產生的秘密金鑰，and 不要把真正的 .env 上傳 GitHub。

```dotenv
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/
DB_NAME=YOUR_DATABASE_NAME
JWT_SECRET=貼上你產生的隨機字串
PORT=3000
```

4. 若資料庫 products 已有商品，跳過此步驟；如果 products 為空，可匯入原前端 30 件展示商品：

```powershell
npm run seed
```

5. 啟動網站：

```powershell
npm start
```

瀏覽器開啟 **http://localhost:3000/**，不要直接雙擊 index.html，也不需要開 Live Server。
後端已同時提供 frontend 靜態檔案及 /api 路由。

健康檢查：http://localhost:3000/api/health （應回傳 {"status":"ok"}）。

## 二、建立管理員

先透過網站正常註冊自己的帳號。一般註冊一律是 Customer，不可由註冊 API 指定 role，由擁有資料庫權限的組員在 backend 目錄另外開一個終端機：

```powershell
npm run admin -- your-email@example.com
```

再登出並重新登入，導覽列就會顯示「商品管理」。
原假資料內建的管理員帳號、密碼不再有效，正式角色是 MongoDB users.role 的 Admin。

## 三、目錄

```text
Web_Programming_Final_Project/
├── README.md
├── frontend/                 # 原本 HTML、CSS、JS
│   └── js/
│       ├── api.js            # fetch + Bearer token + 資料欄位轉換
│       ├── common.js         # 登入狀態、購物車同步
│       ├── index.js
│       ├── cart.js
│       ├── checkout.js
│       └── ...
└── backend/
    ├── .env.example          # 複製成 .env 並自行填寫
    ├── package.json
    ├── package-lock.json
    ├── models/               # 原本資料庫組員的 CRUD
    │   ├── user.js
    │   ├── product.js
    │   ├── cart.js
    │   └── order.js
    ├── src/
    │   ├── db.js             # MongoClient 與 db
    │   ├── server.js         # 啟動 Express、連線及建立索引
    │   ├── app.js            # API 路由、驗證、授權、錯誤處理
    │   ├── admin.js          # 指定既有帳號成為管理員
    │   ├── seed.js           # 選用的商品匯入
    │   └── seed-products.json
    └── tests/
        ├── api.test.js       # Express HTTP 路由測試
        └── mongo.test.js     # 真實 MongoDB 交易測試
```

資料流：

```text
Browser HTML/JS
      │ fetch('/api/...')
      ▼
Express app.js
      │ 驗證 JSON、JWT、role
      ▼
原本 models/*.js
      │ MongoDB Driver
      ▼
MongoDB collections
      │ 回傳結果
      ▼
Express JSON → Browser 更新畫面
```

## 四、API 對照

| 方法 | API | 使用的原本函式 | 權限 |
|---|---|---|---|
| GET | /api/health | 啟動後健康檢查 | 公開 |
| POST | /api/auth/register | adduser | 公開 |
| POST | /api/auth/login | loginuser | 公開 |
| GET | /api/auth/me | getuserbyid | 登入 |
| GET | /api/products | getallproducts / searchproduct | 公開 |
| GET | /api/products/:id | getproductbyid | 公開 |
| POST | /api/products | addproducts | Admin |
| PUT | /api/products/:id | updateproduct | Admin |
| DELETE | /api/products/:id | deleteproduct | Admin |
| GET | /api/cart | getcart | 登入 |
| POST | /api/cart | addtocart | 登入 |
| PUT | /api/cart/:productId | updatecart | 登入 |
| DELETE | /api/cart/:productId | removefromcart | 登入 |
| POST | /api/orders | createorder | 登入 |
| GET | /api/orders | getuserorders | 登入 |
| GET | /api/orders/:id | getorderbyid | 訂單本人 |
| PATCH | /api/orders/:id/cancel | cancelorder | 訂單本人 |
| PATCH | /api/orders/:id/status | updateorderstatus | Admin |

最後兩項為原資料庫已有功能的 API，現有前端未添加取消及管理訂單的按鈕，保留原前端功能範圍，不另設計頁面。

### 欄位對照

| 前端 | 後端 / MongoDB |
|---|---|
| name（會員） | username |
| id（商品） | _id（ObjectId JSON 字串） |
| desc | description |
| cart.id | productId |
| cart.qty | quantity |
| order.id | _id |
| order.items[].qty | quantity |
| recipient、phone、address、payment | 同名欄位 |
| total | 由交易內的資料庫商品價格 × 數量加總 |

### 登入後的 HTTP 標頭

```http
Authorization: Bearer <token>
Content-Type: application/json
```

登入成功回傳 `{ token, user }`；token 八小時有效、由伺服器簽名。每次受保護的 API 都重新查詢使用者角色，並從 token 取得 userId，不使用前端傳來的 userId 或 role。

### 結帳 JSON 範例

```json
{
  "recipient": "王小明",
  "phone": "0912345678",
  "address": "台北市測試地址",
  "payment": "cod",
  "items": [
    { "productId": "替換為實際MongoDB商品ID", "qty": 1 }
  ]
}
```

訂單建立時，後端重新讀取該會員購物車、對照商品與數量，驗證庫存，讀取資料庫價格、扣除庫存、建立訂單以及清空購物車，並在同一個 MongoDB transaction 內執行；其中一步失敗即回滾。

付款方式 cod / transfer 為訂單紀錄，並未串接銀行或信用卡真實金流。

## 五、這次修改了什麼

- 新增 Express API 轉接層，呼叫原本的 user、product、cart、order 函式。
- 登入新增 JWT，沿用原 Argon2 密碼驗證；回應不包含密碼或雜湊。
- 前端改為正式 API 模式，同一網域、不依賴假資料或 Live Server。
- 購物車登入後以 MongoDB 為準，訪客暫用 localStorage，登入時合併；合併若庫存不足會提示。
- 結帳擴充 order.js 的 createorder 第三個選用參數，新增收件人、手機、付款方式與核對購物車，不破壞原本 createorder(userId, address) 用法。
- cart.js 修正更新時間欄位、數量上限與已下架商品呈現；product.js 防止刪除尚可能取消的 Pending 訂單商品，刪除時清理對應購物車。
- 保留 backend 內的原始開發測試檔作為參考；不會在 npm start 執行。原 ZIP 根目錄的舊 models 是重複/不同版本，未併入，以 backend/models 為正式版本。

## 六、測試

```powershell
npm test
```

已執行並通過 7 tests（包含主測試及 6 子測試）：靜態前端、註冊登入與 JWT、商品權限及 CRUD、購物車身分隔離、結帳價格及欄位驗證、訂單取消與管理員刪除。

測試使用記憶體 model 替身搭配真實 Express HTTP；原始 models 的 import 與 JavaScript 語法也已確認。

實際資料庫測試需提供**允許建立及刪除測試資料庫的測試環境** URI，不能直接用不具測試授權的正式資料庫，測試會建立隨機名稱的獨立測試 DB，結束後刪除該 DB：

```powershell
$env:MONGODB_TEST_URI="你的測試MongoDB連線字串"
npm run test:mongo
Remove-Item Env:MONGODB_TEST_URI
```

本次未取得資料庫組員的 .env，且執行環境的臨時 MongoDB 啟動受到限制，故真實 DB 整合測試尚未完成，需在組員的環境執行，可依序透過網站：註冊 → 登入 → 加入購物車 → 修改數量 → 結帳 → 訂單 → 登入管理員新增/修改/刪除商品進行確認。

## 七、常見錯誤

- Missing database configuration：確認 backend/.env 的 MONGODB_URI、DB_NAME。
- JWT_SECRET 至少須 32 字元：用上面的 node 指令產生並填入。
- MongoServerSelectionError：檢查 URI、帳密、網路、Atlas IP access list。
- Transaction numbers are only allowed on a replica set member or mongos：資料庫需 Atlas/replica set。
- 401：登出後重新登入。
- 403：資料庫 users.role 必須是 Admin。
- 購物車或商品是空的：檢查 DB_NAME 是否為組員指定的資料庫，而非另一個空 DB。
- npm ci 無法載入 argon2：確認 Node.js 與平台正確、依 npm 的安裝提示允許可信的 argon2 原生模組建置。

此版本為課程專案串接，不含實際金流、正式部署用 HTTPS、限流或完整帳號管理。
