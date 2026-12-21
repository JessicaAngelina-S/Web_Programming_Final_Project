# 小舖：購物網站前端

## 執行方式
直接用瀏覽器打開 index.html（或用 VS Code 的 Live Server）。

## 頁面
首頁（搜尋、分類）、商品詳情、購物車、登入／註冊、商品管理（CRUD）、結帳、我的訂單

## 目前狀態
使用假資料（js/api.js 的 USE_MOCK = true），資料存在瀏覽器的 localStorage。

## 後端 API 約定（對應 backend/models 的 functions，需和後端組員確認）
| 方法 | 路徑 | 傳送內容 | function |
|---|---|---|---|
| POST | /api/auth/register | username, email, password(8碼以上) | adduser |
| POST | /api/auth/login | email, password；回傳 { token, user } | loginuser |
| GET | /api/products | | getallproducts |
| GET | /api/products/:id | | getproductbyid |
| POST | /api/products | name, price, stock, category, description, image | addproducts |
| PUT | /api/products/:id | 同上 | updateproduct |
| DELETE | /api/products/:id | | deleteproduct |
| GET | /api/cart | 回傳陣列 | getcart |
| POST | /api/cart | productId, quantity | addtocart |
| PUT | /api/cart/:productId | quantity | updatecart |
| DELETE | /api/cart/:productId | | removefromcart |
| POST | /api/orders | recipient, phone, address, payment | createorder |
| GET | /api/orders | 回傳陣列 | getuserorders |

- userId 由後端從 Authorization: Bearer <token> 取得，不要讓前端傳。
- function 回傳 false / null 時，API 要回錯誤狀態碼和 { message }。
- 商品新增、修改、刪除要檢查管理員權限。

## 權限
- users.role 為 "Admin" 才顯示商品管理（一般註冊是 "Customer"）。
- 假資料模式：唯一管理員是內建帳號 admin0@gmail.com（展示用密碼 00000000，不需註冊）。
- 後端的商品新增、修改、刪除 API 必須驗證 token 和 role，否則回 403。
