import {db} from "../src/db.js";
import { ObjectId } from "mongodb";
import argon2 from "argon2";

const users = db.collection("users");

export async function adduser(username, email, password) {
    const hashedpassword = await argon2.hash(password);
    const user = {
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password: hashedpassword,
        role: "Customer",
        createdAt: new Date(),
        updatedAt: new Date()
    };
    const result = await users.insertOne(user)

    return result.insertedId
}


