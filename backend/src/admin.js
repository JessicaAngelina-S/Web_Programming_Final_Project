import { client, db } from "./db.js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
    console.error("使用方式：npm run admin -- 已註冊的Email");
    process.exitCode = 1;
} else {
    try {
        await client.connect();
        const result = await db.collection("users").updateOne({ email }, { $set: { role: "Admin", updatedAt: new Date() } });
        if (!result.matchedCount) throw new Error("請先在網站註冊此帳號");
        console.log("已將此帳號設為 Admin；請登出再登入。");
    } catch (err) {
        console.error(err.message);
        process.exitCode = 1;
    } finally {
        await client.close();
    }
}
