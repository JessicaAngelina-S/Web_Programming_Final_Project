import { readFile } from "node:fs/promises";
import { client, db } from "./db.js";

try {
    await client.connect();
    const products = db.collection("products");
    if (await products.countDocuments() > 0) {
        console.log("products 已有資料，為避免覆蓋，略過匯入。");
    } else {
        const data = JSON.parse(await readFile(new URL("./seed-products.json", import.meta.url), "utf8"));
        const result = await products.insertMany(data);
        console.log("已匯入 " + result.insertedCount + " 件原前端展示商品。");
    }
} catch (err) {
    console.error(err.message);
    process.exitCode = 1;
} finally {
    await client.close();
}
