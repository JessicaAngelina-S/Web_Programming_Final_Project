import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { ObjectId } from "mongodb";
import { fileURLToPath } from "node:url";

// 此檔用記憶體替身測真實 Express HTTP、JWT、欄位與權限，不會碰組員的 MongoDB。
// 實際 MongoDB 交易的測試另見 mongo.test.js。
function fakeModels() {
    const allUsers = [], allProducts = [], allOrders = [], allCarts = [];
    const oid = () => String(new ObjectId());
    const find = (list, id) => list.find(row => row._id === id);
    const cart = uid => allCarts.filter(row => row.userId === uid);
    const models = {
        users: {
            async adduser(username, email, password) {
                if (allUsers.some(u => u.email === email)) throw Object.assign(new Error("duplicate"), { code: 11000 });
                const _id = oid();
                allUsers.push({ _id, username, email, password, role: "Customer" });
                return _id;
            },
            async loginuser(email, password) { return allUsers.find(u => u.email === email && u.password === password); },
            async getuserbyid(id) { return find(allUsers, id); }
        },
        products: {
            async getallproducts() { return allProducts; },
            async searchproduct(q) { return allProducts.filter(p => p.name.includes(q)); },
            async getproductbyid(id) { return find(allProducts, id); },
            async addproducts(name, price, stock, category, description, image) {
                const _id = oid();
                allProducts.push({ _id, name, price, stock, category, description, image });
                return _id;
            },
            async updateproduct(id, name, price, stock, category, description, image) {
                const p = find(allProducts, id);
                if (!p) return false;
                Object.assign(p, { name, price, stock, category, description, image });
                return true;
            },
            async deleteproduct(id) {
                const index = allProducts.findIndex(p => p._id === id);
                if (index === -1) return false;
                allProducts.splice(index, 1); return true;
            }
        },
        carts: {
            async getcart(uid) { return cart(uid); },
            async addtocart(uid, pid, quantity) {
                const p = find(allProducts, pid);
                const c = cart(uid).find(c => c.productId === pid);
                if (!p || (c?.quantity || 0) + quantity > p.stock) return false;
                if (c) c.quantity += quantity;
                else allCarts.push({ _id: oid(), userId: uid, productId: pid, quantity });
                return true;
            },
            async updatecart(uid, pid, quantity) {
                const c = cart(uid).find(c => c.productId === pid);
                if (!c || quantity > find(allProducts, pid)?.stock) return false;
                c.quantity = quantity; return true;
            },
            async removefromcart(uid, pid) {
                const i = allCarts.findIndex(c => c.userId === uid && c.productId === pid);
                if (i < 0) return false;
                allCarts.splice(i, 1); return true;
            }
        },
        orders: {
            async createorder(uid, address, details) {
                const rows = cart(uid);
                if (!rows.length) throw new Error("Cart is empty");
                if (rows.length !== details.expectedItems.length || rows.some(row =>
                    !details.expectedItems.some(item => item.productId === row.productId && item.quantity === row.quantity)))
                    throw new Error("Cart changed");
                const items = rows.map(row => {
                    const product = find(allProducts, row.productId);
                    if (row.quantity > product.stock) throw new Error("Insufficient stock");
                    return { productId: row.productId, name: product.name, price: product.price, quantity: row.quantity, subtotal: product.price * row.quantity };
                });
                for (const item of items) find(allProducts, item.productId).stock -= item.quantity;
                const _id = oid();
                allOrders.push({ _id, userId: uid, address, recipient: details.recipient, phone: details.phone, payment: details.payment, items,
                    total: items.reduce((n, i) => n + i.subtotal, 0), status: "Pending" });
                for (const row of rows) await models.carts.removefromcart(uid, row.productId);
                return _id;
            },
            async getuserorders(uid) { return allOrders.filter(o => o.userId === uid); },
            async getorderbyid(uid, id) { return allOrders.find(o => o._id === id && o.userId === uid); },
            async cancelorder(uid, id) {
                const o = await models.orders.getorderbyid(uid, id);
                if (!o || o.status !== "Pending") return false;
                for (const item of o.items) find(allProducts, item.productId).stock += item.quantity;
                o.status = "Cancelled"; return true;
            },
            async updateorderstatus(id, status) {
                const o = find(allOrders, id);
                if (!o || { Processing: "Pending", Shipped: "Processing", Completed: "Shipped" }[status] !== o.status) return false;
                o.status = status; return true;
            }
        }
    };
    return { models, allUsers };
}
test("Express HTTP routes and frontend contract", async t => {
    const { models, allUsers } = fakeModels();
    const app = createApp({ models, jwtSecret: "test-secret-0123456789abcdef-0123456789abcdef",
        frontendDir: fileURLToPath(new URL("../../frontend/", import.meta.url)) });
    const server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const base = "http://127.0.0.1:" + server.address().port;
    const call = async (method, path, status, body, token) => {
        const res = await fetch(base + "/api" + path, { method, headers: {
            ...(body !== undefined && { "Content-Type": "application/json" }),
            ...(token && { Authorization: "Bearer " + token })
        }, body: body !== undefined ? JSON.stringify(body) : undefined });
        const data = res.status === 204 ? null : await res.json();
        assert.equal(res.status, status, method + " " + path + " " + JSON.stringify(data));
        return data;
    };
    let customer, admin, outsider, pid, orderId;
    const account = (email) => ({ username: "Test", email, password: "Test12345" });
    const product = { name: "Test Bear", category: "Toy", price: 100, stock: 5, description: "Test", image: "" };
    await t.test("static frontend and health", async () => {
        const page = await fetch(base + "/");
        assert.equal(page.status, 200);
        assert.match(await page.text(), /js\/api.js/);
        assert.match(await (await fetch(base + "/js/api.js")).text(), /API_URL = "\/api"/);
        assert.deepEqual(await call("GET", "/health", 200), { status: "ok" });
        await call("GET", "/missing", 404);
    });
    await t.test("registration, duplicate email, login, invalid token", async () => {
        await call("POST", "/auth/register", 400, { ...account("a@example.com"), password: "short" });
        for (const email of ["a@example.com", "admin@example.com", "b@example.com"])
            await call("POST", "/auth/register", 201, { ...account(email), role: "Admin" });
        await call("POST", "/auth/register", 409, account("A@example.com"));
        allUsers.find(u => u.email === "admin@example.com").role = "Admin";
        await call("POST", "/auth/login", 401, { email: "a@example.com", password: "wrongpass" });
        customer = (await call("POST", "/auth/login", 200, account("a@example.com"))).token;
        admin = (await call("POST", "/auth/login", 200, account("admin@example.com"))).token;
        outsider = (await call("POST", "/auth/login", 200, account("b@example.com"))).token;
        const me = await call("GET", "/auth/me", 200, undefined, customer);
        assert.equal(me.role, "Customer");
        assert.equal(me.password, undefined);
        await call("GET", "/auth/me", 401, undefined, customer + "tampered");
    });
    await t.test("product CRUD and role enforcement", async () => {
        await call("POST", "/products", 401, product);
        await call("POST", "/products", 403, product, customer);
        await call("POST", "/products", 400, { ...product, stock: -1 }, admin);
        pid = (await call("POST", "/products", 201, product, admin))._id;
        assert.equal((await call("GET", "/products", 200)).length, 1);
        assert.equal((await call("GET", "/products?q=Bear", 200)).length, 1);
        await call("GET", "/products/not-valid", 400);
        assert.equal((await call("GET", "/products/" + pid, 200)).description, "Test");
        await call("PUT", "/products/" + pid, 403, product, customer);
        await call("PUT", "/products/" + pid, 200, { ...product, price: 120 }, admin);
    });
    await t.test("cart validation and ownership", async () => {
        await call("GET", "/cart", 401);
        await call("POST", "/cart", 400, { productId: pid, quantity: 0 }, customer);
        await call("POST", "/cart", 409, { productId: pid, quantity: 6 }, customer);
        await call("POST", "/cart", 201, { productId: pid, quantity: 1 }, customer);
        assert.deepEqual(await call("GET", "/cart", 200, undefined, outsider), []);
        await call("PUT", "/cart/" + pid, 200, { quantity: 2 }, customer);
        await call("DELETE", "/cart/" + pid, 204, undefined, outsider);
        assert.equal((await call("GET", "/cart", 200, undefined, customer))[0].quantity, 2);
        await call("DELETE", "/cart/" + pid, 204, undefined, customer);
        assert.deepEqual(await call("GET", "/cart", 200, undefined, customer), []);
        await call("POST", "/cart", 201, { productId: pid, quantity: 2 }, customer);
    });
    await t.test("checkout uses server price and rejects stale cart", async () => {
        const order = { recipient: "Name", phone: "0912345678", address: "Taipei", payment: "cod", total: 1, items: [{ productId: pid, qty: 2, price: 1 }] };
        await call("POST", "/orders", 400, { ...order, phone: "1" }, customer);
        await call("POST", "/orders", 409, { ...order, items: [{ productId: pid, qty: 1 }] }, customer);
        orderId = (await call("POST", "/orders", 201, order, customer))._id;
        const [o] = await call("GET", "/orders", 200, undefined, customer);
        assert.equal(o.total, 240); assert.equal(o.recipient, "Name"); assert.equal(o.phone, "0912345678"); assert.equal(o.payment, "cod");
        assert.deepEqual(await call("GET", "/cart", 200, undefined, customer), []);
        assert.equal((await call("GET", "/products/" + pid, 200)).stock, 3);
        assert.deepEqual(await call("GET", "/orders", 200, undefined, outsider), []);
        await call("GET", "/orders/" + orderId, 404, undefined, outsider);
        await call("PATCH", "/orders/" + orderId + "/cancel", 409, undefined, outsider);
        await call("PATCH", "/orders/" + orderId + "/status", 403, { status: "Processing" }, customer);
        await call("PATCH", "/orders/" + orderId + "/cancel", 200, undefined, customer);
        assert.equal((await call("GET", "/products/" + pid, 200)).stock, 5);
        await call("PATCH", "/orders/" + orderId + "/cancel", 409, undefined, customer);
    });
    await t.test("admin deletion", async () => {
        await call("DELETE", "/products/" + pid, 403, undefined, customer);
        await call("DELETE", "/products/" + pid, 204, undefined, admin);
        await call("GET", "/products/" + pid, 404);
    });
});
