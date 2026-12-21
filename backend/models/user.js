import {db} from "../src/db.js";
import { ObjectId } from "mongodb";
import argon2 from "argon2";

const users = db.collection("users");

export async function initializeuser() {
    await users.createIndex({email:1}, {unique: true});
    
}




export async function adduser(username, email, password) {
    if(typeof username !==  "string" || username.trim() === ""){
        throw new Error("Username is required");
    }


    if (typeof email !=="string" || email.trim()===""){
        throw new Error ("Email is required");
    }
     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {

        throw new Error("Invalid email format");
    }

    if (typeof password !== "string" || password.length <8){
        throw new Error("Password must contain at least 8 characters");
    }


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


export async function loginuser(email, password) {
    if (typeof email !== "string" || typeof password !=="string"){
        return null;
    }
    
    const user= await users.findOne({
        email: email.trim().toLowerCase()
    });

    if(!user){
        return null;
    }

    const validpass = await argon2.verify(user.password, password);

    if(!validpass){
        return null;
    }

    return{
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
    }
}


export async function getuserbyid(id) {
    if(!ObjectId.isValid(id)){
        return null;
    }

    const result = await users.findOne(
        {
            _id: new ObjectId(id)
        },
        {
            projection:{
                password: 0
            }
        }
    );

    return result;
    
}


export async function updateuser(id, username, email) {

    if(!ObjectId.isValid(id)){
        return false;
    }

    if (typeof username !== "string" || username.trim()===""){
        throw new Error("Username is required");
    }

    if (typeof email !== "string" || email.trim()=== ""){
        throw new Error("Email is required");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        throw new Error("Invalid email format");
    }

    const result = await users.updateOne(
        {
            _id: new ObjectId(id)
        },
        {
            $set: {
                username: username.trim(),
                email :email.trim().toLowerCase(),
                updatedAt: new Date()
            }
        }
    );

    return result.matchedCount >0;
}

export async function deleteuser(id) {
    if(!ObjectId.isValid(id)){
        return false;
    }

    const result = await users.deleteOne({
        _id: new ObjectId(id)
    });
    return result.deletedCount >0;
}
