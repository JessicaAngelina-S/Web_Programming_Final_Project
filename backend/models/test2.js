import { client } from "../src/db.js";

import {
    initializeuser,
    adduser,
    loginuser,
    getuserbyid,
    updateuser,
    deleteuser
} from "./user.js";

async function testuser() {
    let id;
    const email = `chicken${Date.now()}@example.com`;

    try {
        await client.connect();
        console.log("MongoDB connected");

        await initializeuser();

        id = await adduser("Chicken", email, "Chicken123");
        console.log("Created ID:", id);

        console.log("Login:", await loginuser(email, "Chicken123"));

        console.log("Wrong password:", await loginuser(email, "123"));

        console.log("Get user:", await getuserbyid(id));

        console.log("Update:", await updateuser(id, "Duck", email));

        console.log("After update:", await getuserbyid(id));

        console.log("Delete:", await deleteuser(id));

        console.log("After delete:", await getuserbyid(id));

    } catch (error) {
        console.error(error);
    } finally {
        if (id) await deleteuser(id);
        await client.close();
    }
}

testuser();