import express from "express";
import jwt from "jsonwebtoken";

// API 層：只負責 HTTP、輸入驗證、權限、資料格式；實際資料處理由原本 models 負責。
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
const fail = (status, message) => { throw new HttpError(status, message); };
const id = (value) => {
    if (typeof value !== "string" || !/^[0-9a-f]{24}$/i.test(value)) fail(400, "ID 格式不正確");
    return value;
};
const str = (value, label, max = 255, required = true) => {
    if (typeof value !== "string" || (required && !value.trim()) || value.length > max)
        fail(400, label + "格式不正確");
    return value.trim();
};
const qty = value => {
    if (!Number.isSafeInteger(value) || value < 1 || value > 99) fail(400, "數量必須為 1 至 99 的整數");
    return value;
};
const emailValue = value => {
    const email = str(value, "Email", 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, "Email 格式不正確");
    return email;
};
const passwordValue = value => {
    if (typeof value !== "string" || value.length < 8 || value.length > 128)
        fail(400, "密碼須為 8 至 128 碼");
    return value;
};
function productData(body) {
    const { name, price, stock, category, description = "", image = "" } = body ?? {};
    if (!Number.isFinite(price) || price <= 0 || price > 1e9) fail(400, "價格須為大於 0 的有效數字");
    if (!Number.isSafeInteger(stock) || stock < 0 || stock > 1e9) fail(400, "庫存須為非負整數");
    const picture = str(image, "圖片網址", 2048, false);
    if (picture && !/^https?:\/\//i.test(picture) && !/^\/(?!\/)/.test(picture)) fail(400, "圖片須為 HTTP(S) 或站內路徑");
    return [str(name, "商品名稱", 120), price, stock, str(category, "分類", 80),
        str(description, "商品說明", 2000, false), picture];
}
const tokenOptions = { algorithm: "HS256", issuer: "shop-api", audience: "shop-frontend" };
const userShape = user => ({ _id: user._id, username: user.username, email: user.email, role: user.role });

export function createApp({ models, jwtSecret, frontendDir }) {
    if (!jwtSecret || jwtSecret.length < 32) throw new Error("JWT_SECRET 至少須 32 字元");
    const { users, products, carts, orders } = models;
    const app = express();
    app.disable("x-powered-by");
    app.use(express.json({ limit: "64kb" }));
    const api = express.Router();
    app.use("/api", api);
    api.use((_req, res, next) => { res.set("Cache-Control", "no-store"); next(); });

    // 由 token 取得 userId，再查詢資料庫最新角色，不信任前端傳來的 userId / role。
    async function auth(req, _res, next) {
        const match = /^Bearer (\S+)$/i.exec(req.get("Authorization") || "");
        if (!match) fail(401, "請先登入");
        let payload;
        try {
            payload = jwt.verify(match[1], jwtSecret, {
                algorithms: ["HS256"], issuer: tokenOptions.issuer, audience: tokenOptions.audience
            });
            if (typeof payload !== "object" || !/^[0-9a-f]{24}$/i.test(payload.sub || "")) throw new Error();
        } catch {
            fail(401, "登入已失效，請重新登入");
        }
        const user = await users.getuserbyid(payload.sub);
        if (!user) fail(401, "帳號不存在，請重新登入");
        req.user = userShape(user);
        req.userId = String(user._id);
        next();
    }
    function admin(req, _res, next) {
        if (req.user.role !== "Admin") fail(403, "需要管理員權限");
        next();
    }
    api.get("/health", (_req, res) => res.json({ status: "ok" }));

    // Auth
    api.post("/auth/register", async (req, res) => {
        const body = req.body ?? {};
        const userId = await users.adduser(str(body.username, "姓名", 80), emailValue(body.email), passwordValue(body.password));
        res.status(201).json({ _id: userId, message: "註冊成功" });
    });
    api.post("/auth/login", async (req, res) => {
        const body = req.body ?? {};
        const user = await users.loginuser(emailValue(body.email), passwordValue(body.password));
        if (!user) fail(401, "Email 或密碼錯誤");
        const token = jwt.sign({}, jwtSecret, { ...tokenOptions, subject: String(user._id), expiresIn: "8h" });
        res.json({ token, user: userShape(user) });
    });
    api.get("/auth/me", auth, (req, res) => res.json(req.user));

    // Products：讀取開放，寫入必須是管理員。
    api.get("/products", async (req, res) => {
        const q = req.query.q;
        res.json(q === undefined ? await products.getallproducts() : await products.searchproduct(str(q, "搜尋關鍵字", 120, false)));
    });
    api.get("/products/:id", async (req, res) => {
        const product = await products.getproductbyid(id(req.params.id));
        if (!product) fail(404, "找不到商品");
        res.json(product);
    });
    api.post("/products", auth, admin, async (req, res) => {
        const created = await products.addproducts(...productData(req.body));
        res.status(201).json({ _id: created, message: "新增商品成功" });
    });
    api.put("/products/:id", auth, admin, async (req, res) => {
        if (!await products.updateproduct(id(req.params.id), ...productData(req.body))) fail(404, "找不到商品");
        res.json({ message: "修改商品成功" });
    });
    api.delete("/products/:id", auth, admin, async (req, res) => {
        if (!await products.deleteproduct(id(req.params.id))) fail(404, "找不到商品");
        res.status(204).end();
    });

    // Cart：只能操作自己的購物車，購物車的商品名稱/價格由資料庫聚合取得。
    api.get("/cart", auth, async (req, res) => res.json(await carts.getcart(req.userId)));
    api.post("/cart", auth, async (req, res) => {
        const { productId, quantity } = req.body ?? {};
        if (!await carts.addtocart(req.userId, id(productId), qty(quantity))) fail(409, "商品不存在或庫存不足");
        res.status(201).json(await carts.getcart(req.userId));
    });
    api.put("/cart/:productId", auth, async (req, res) => {
        if (!await carts.updatecart(req.userId, id(req.params.productId), qty(req.body?.quantity)))
            fail(409, "商品不存在、庫存不足或購物車沒有該商品");
        res.json(await carts.getcart(req.userId));
    });
    api.delete("/cart/:productId", auth, async (req, res) => {
        await carts.removefromcart(req.userId, id(req.params.productId));
        // 刪除採冪等設計：商品已不在購物車也算成功。
        res.status(204).end();
    });

    // Orders：不使用前端傳入的價格或總額；交易內重新核對購物車、扣庫存、建立訂單、清空購物車。
    api.post("/orders", auth, async (req, res) => {
        const body = req.body ?? {};
        const recipient = str(body.recipient, "收件人", 80);
        const phone = str(body.phone, "手機", 10);
        if (!/^09\d{8}$/.test(phone)) fail(400, "手機格式不正確");
        const address = str(body.address, "收件地址", 300);
        if (!["cod", "transfer"].includes(body.payment)) fail(400, "付款方式不正確");
        if (!Array.isArray(body.items) || !body.items.length || body.items.length > 500) fail(400, "購物車是空的或商品數量過多");
        const expectedItems = body.items.map(item => ({ productId: id(item?.productId), quantity: qty(item?.qty) }));
        if (new Set(expectedItems.map(item => item.productId)).size !== expectedItems.length) fail(400, "購物車商品重複");
        const orderId = await orders.createorder(req.userId, address, { recipient, phone, payment: body.payment, expectedItems });
        if (!orderId) fail(409, "無法建立訂單");
        res.status(201).json({ _id: orderId, message: "訂單建立成功" });
    });
    api.get("/orders", auth, async (req, res) => res.json(await orders.getuserorders(req.userId)));
    api.get("/orders/:id", auth, async (req, res) => {
        const order = await orders.getorderbyid(req.userId, id(req.params.id));
        if (!order) fail(404, "找不到訂單");
        res.json(order);
    });
    api.patch("/orders/:id/cancel", auth, async (req, res) => {
        if (!await orders.cancelorder(req.userId, id(req.params.id))) fail(409, "訂單不存在或已不能取消");
        res.json({ message: "訂單已取消" });
    });
    api.patch("/orders/:id/status", auth, admin, async (req, res) => {
        const status = req.body?.status;
        if (!["Processing", "Shipped", "Completed"].includes(status)) fail(400, "訂單狀態不正確");
        if (!await orders.updateorderstatus(id(req.params.id), status)) fail(409, "訂單不存在或無法轉換至此狀態");
        res.json({ message: "訂單狀態已更新" });
    });
    api.use((_req, res) => res.status(404).json({ message: "API 不存在" }));

    // 同一個 Express 伺服器提供原前端，避免跨來源及 Live Server 連線問題。
    if (frontendDir) app.use(express.static(frontendDir));
    app.use((_req, res) => res.status(404).json({ message: "找不到頁面" }));
    app.use((err, _req, res, _next) => {
        if (res.headersSent) return _next(err);
        if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
        if (err.type === "entity.parse.failed") return res.status(400).json({ message: "JSON 格式不正確" });
        if (err.type === "entity.too.large") return res.status(413).json({ message: "請求內容太大" });
        if (err.code === 11000) return res.status(409).json({ message: "資料已存在（例如 Email 已註冊）" });
        const known = {
            "Cart is empty": "購物車是空的",
            "Cart changed": "購物車內容已變動，請回購物車重新確認",
            "Invalid quantity": "購物車數量不正確",
            "Insufficient stock": "庫存不足",
            "Product not found": "商品已不存在",
            "Product has pending orders": "商品仍有待處理訂單，暫時無法刪除",
            "Invalid product price": "商品價格不正確",
            "User not found": "帳號不存在",
            "Cancellation failed": "取消訂單失敗"
        };
        if (Object.hasOwn(known, err.message)) return res.status(409).json({ message: known[err.message] });
        console.error("API error:", err.name, err.code || "", err.message);
        res.status(500).json({ message: "伺服器發生錯誤，請稍後再試" });
    });
    return app;
}
