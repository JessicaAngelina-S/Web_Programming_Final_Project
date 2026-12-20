import { client, db } from "../src/db.js";
import { ObjectId } from "mongodb";

import {
    initializecart,
    addtocart,
    getcart,
    updatecart,
    removefromcart,
    clearcart
} from "./cart.js";

async function testcart() {

    const userId = new ObjectId();
    const productId = new ObjectId();

    try {
        await client.connect();
        console.log("MongoDB connected");

        await initializecart();

        // Create dummy product
        await db.collection("products").insertOne({
            _id: productId,
            name: "Test Bunny",
            price: 350,
            stock: 10,
            image: "/images/bunny.jpg"
        });

        console.log("Add:", await addtocart(userId, productId, 2));

        console.log("Cart:", await getcart(userId));

        console.log("Add again:", await addtocart(userId, productId, 3));

        console.log("After add:", await getcart(userId));

        console.log("Overstock:", await addtocart(userId, productId, 20));

        console.log("Update:", await updatecart(userId, productId, 4));

        console.log("After update:", await getcart(userId));

        console.log("Remove:", await removefromcart(userId, productId));

        console.log("After remove:", await getcart(userId));

        await addtocart(userId, productId, 2);

        console.log("Clear:", await clearcart(userId));

        console.log("After clear:", await getcart(userId));

    } catch (error) {
        console.error(error);

    } finally {
        try {
            await clearcart(userId);
            await db.collection("products").deleteOne({
                _id: productId
            });
        } finally {
            await client.close();
        }
    }
}

testcart();