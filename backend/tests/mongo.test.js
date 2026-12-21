import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createApp } from "../src/app.js";

// 明確傳入測試用 replica set / Atlas URI 才執行。
// 只在隨機名稱的測試資料庫建資料；完成後只刪除該測試資料庫。
test("real MongoDB integration (requires MONGODB_TEST_URI)", { skip: !process.env.MONGODB_TEST_URI }, async t => {
    process.env.MONGODB_URI = process.env.MONGODB_TEST_URI;
    process.env.DB_NAME = "shop_api_test_" + randomUUID().replaceAll("-", "");
    const { client, db } = await import("../src/db.js");
    const users = await import("../models/user.js");
    const products = await import("../models/product.js");
    const carts = await import("../models/cart.js");
    const orders = await import("../models/order.js");
    t.after(async () => { try { await db.dropDatabase(); } finally { await client.close(); } });
    await client.connect();
    await db.command({ ping: 1 });
    await users.initializeuser();
    await carts.initializecart();
    await orders.initializeorder();
    const app = createApp({ models: { users, products, carts, orders }, jwtSecret: "mongo-test-0123456789abcdef-0123456789abcdef" });
    const server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    t.after(() => new Promise(resolve => server.close(resolve)));
    const call = async (method, path, status, body, token) => {
        const res = await fetch("http://127.0.0.1:" + server.address().port + "/api" + path, {
            method, headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
            body: body === undefined ? undefined : JSON.stringify(body)
        });
        const data = res.status === 204 ? null : await res.json();
        assert.equal(res.status, status, method + " " + path + " " + JSON.stringify(data));
        return data;
    };
    const email = "test@example.test", password = "password123";
    await call("POST", "/auth/register", 201, { username: "測試使用者", email, password });
    const row = await db.collection("users").findOne({ email });
    assert.notEqual(row.password, password);
    assert.match(row.password, /^\$argon2/);
    const { token, user } = await call("POST", "/auth/login", 200, { email, password });
    assert.equal(user.password, undefined);
    const pid = String(await products.addproducts("Test A", 100, 5, "test", "", ""));
    const pid2 = String(await products.addproducts("Test B", 50, 2, "test", "", ""));
    await call("POST", "/cart", 201, { productId: pid, quantity: 2 }, token);
    await call("POST", "/cart", 201, { productId: pid2, quantity: 2 }, token);
    await products.updateproduct(pid2, "Test B", 50, 1, "test", "", "");
    const order = { recipient: "測試", phone: "0912345678", address: "測試地址", payment: "cod", total: 1,
        items: [{ productId: pid, qty: 2 }, { productId: pid2, qty: 2 }] };
    // 其中一件庫存不足時，不得留下部分扣庫存或部分訂單。
    await call("POST", "/orders", 409, order, token);
    assert.equal((await products.getproductbyid(pid)).stock, 5);
    assert.equal(await db.collection("orders").countDocuments(), 0);
    assert.equal((await call("GET", "/cart", 200, undefined, token)).length, 2);
    await products.updateproduct(pid2, "Test B", 50, 2, "test", "", "");
    const { _id } = await call("POST", "/orders", 201, order, token);
    const [saved] = await call("GET", "/orders", 200, undefined, token);
    assert.equal(saved.total, 300);
    assert.equal(saved.phone, "0912345678");
    assert.equal(saved.recipient, "測試");
    assert.equal(saved.payment, "cod");
    assert.equal((await products.getproductbyid(pid)).stock, 3);
    assert.deepEqual(await call("GET", "/cart", 200, undefined, token), []);
    await call("PATCH", "/orders/" + _id + "/cancel", 200, undefined, token);
    assert.equal((await products.getproductbyid(pid)).stock, 5);
    await db.collection("users").updateOne({ email }, { $set: { role: "Admin" } });
    await call("DELETE", "/products/" + pid, 204, undefined, token);
    await call("GET", "/products/" + pid, 404);
});
