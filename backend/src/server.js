import { fileURLToPath } from "node:url";
import { client, db } from "./db.js";
import * as users from "../models/user.js";
import * as products from "../models/product.js";
import * as carts from "../models/cart.js";
import * as orders from "../models/order.js";
import { createApp } from "./app.js";

try {
    const app = createApp({
        models: { users, products, carts, orders },
        jwtSecret: process.env.JWT_SECRET,
        frontendDir: fileURLToPath(new URL("../../frontend/", import.meta.url))
    });
    const port = Number(process.env.PORT || 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT 設定不正確");
    await client.connect();
    await db.command({ ping: 1 });
    await users.initializeuser();
    await carts.initializecart();
    await orders.initializeorder();
    console.log("MongoDB connected");
    const server = app.listen(port, () => console.log("網站：http://localhost:" + port));
    server.on("error", async err => {
        console.error("HTTP 伺服器啟動失敗:", err.message);
        await client.close();
        process.exitCode = 1;
    });
    for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () =>
        server.close(async () => { await client.close(); process.exit(0); }));
} catch (err) {
    console.error("啟動失敗:", err.message);
    await client.close().catch(() => {});
    process.exitCode = 1;
}
