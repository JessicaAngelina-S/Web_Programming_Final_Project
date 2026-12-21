import { client, db } from "../src/db.js";
import { ObjectId } from "mongodb";
import { initializecart, addtocart, getcart } from "./cart.js";
import { adduser } from "./user.js";

import {
    initializeorder,
    createorder,
    getuserorders,
    getorderbyid,
    updateorderstatus,
    cancelorder
} from "./order.js";

async function testorder() {

    let userId;
    const productId = new ObjectId();

    try {
        await client.connect();
        console.log("MongoDB connected");

        await initializecart();
        await initializeorder();

        // Create dummy user
        userId = await adduser(
            "Chicken",
            `chicken${Date.now()}@example.com`,
            "Chicken123"
        );

        // Create dummy product
        await db.collection("products").insertOne({
            _id: productId,
            name: "Test Bunny",
            price: 350,
            stock: 10,
            image: "/images/bunny.jpg"
        });

        // Check product stock
        async function getstock() {
            const product = await db.collection("products")
                .findOne({ _id: productId });

            return product.stock;
        }

        console.log("Initial stock:", await getstock());

        // Add to cart
        await addtocart(userId, productId, 2);

        // Checkout
        const orderId = await createorder(
            userId,
            "Keelung, Taiwan"
        );

        console.log("Order ID:", orderId);

        console.log("Order detail:",
            await getorderbyid(userId, orderId));

        console.log("Order history:",
            await getuserorders(userId));

        console.log("Stock after checkout:",
            await getstock());

        console.log("Cart after checkout:",
            await getcart(userId));

        // Cancel order
        console.log("Cancel:",
            await cancelorder(userId, orderId));

        console.log("Stock after cancel:",
            await getstock());

        // Create second order
        await addtocart(userId, productId, 3);

        const orderId2 = await createorder(
            userId,
            "Keelung, Taiwan"
        );

        // Test order status
        console.log("Processing:",
            await updateorderstatus(orderId2, "Processing"));

        console.log("Shipped:",
            await updateorderstatus(orderId2, "Shipped"));

        console.log("Completed:",
            await updateorderstatus(orderId2, "Completed"));

        // Completed orders cannot be cancelled
        console.log("Cancel completed order:",
            await cancelorder(userId, orderId2));

        console.log("Final stock:", await getstock());

    } catch (error) {
        console.error(error);

    } finally {

        // Remove dummy data
        try {
            if (userId) {
                await db.collection("orders").deleteMany({ userId });
                await db.collection("carts").deleteMany({ userId });
                await db.collection("users").deleteOne({ _id: userId });
            }

            await db.collection("products").deleteOne({
                _id: productId
            });

        } finally {
            await client.close();
        }
    }
}

testorder();