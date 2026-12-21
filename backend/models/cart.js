import {db} from "../src/db.js";
import { ObjectId } from "mongodb";
const carts = db.collection("carts");

const products =  db.collection("products");
export async function initializecart() {
    await carts.createIndex(
        {
            userId: 1,
            productId: 1

        },

        {
            unique: true
        }

    );
    
}


export async function addtocart(userId, productId, quantity) {
    if(!ObjectId.isValid(userId)|| !ObjectId.isValid(productId)){
        return false;
    }

    if(!Number.isInteger (quantity)|| quantity<=0){
        return false;
    }
    const product= await products.findOne({
        _id: new ObjectId(productId)
    });

    if(!product || product.stock<quantity){
        return false;
    }

    try{
        const result= await carts.updateOne({
            userId: new ObjectId(userId),
            productId : new ObjectId(productId),
            quantity:{
                $lte: Math.min(product.stock, 99) - quantity
            }
        },
    {
        $inc:{
            quantity:quantity
        },

        $set: {
            updatedAt: new Date()
        },
        $setOnInsert:{
            createdAt: new Date()
        }
    },
    {
        upsert: true
    }
    );

    return result.modifiedCount>0||result.upsertedCount>0;
    }

    catch(error){
        if (error.code ===11000){
            return false;

        }

        throw error;
    }


}


export async function getcart(userId) {

    if(!ObjectId.isValid(userId)){
        return [];

    }

    const result =await carts.aggregate([
        {$match: {
            userId: new ObjectId(userId)
        }
    },
    {
            $lookup: {
                from: "products",
                localField: "productId",
                foreignField: "_id",
                as: "product"
            }},
        {
            $unwind: { path: "$product", preserveNullAndEmptyArrays: true }
        },  
        {
            $project: {
                _id: 1,
                userId: 1,
                productId: 1,
                quantity: 1,

                name: { $ifNull: ["$product.name", "商品已下架"] },
                price: { $ifNull: ["$product.price", 0] },
                image: "$product.image",
                stock: { $ifNull: ["$product.stock", 0] },

                // Menghitung harga per item
                subtotal: {
                    $multiply: [
                        "$quantity",
                        { $ifNull: ["$product.price", 0] }
                    ]
                }
            }
        }
    ]).toArray();

    return result;

    
    
}

export async function updatecart(userId, productId, quantity) {

    if(!ObjectId.isValid(userId)||!ObjectId.isValid(productId)){
        return false;

    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
        return false;
    }
    const product = await products.findOne({
        _id: new ObjectId(productId)
    });
    if (!product || product.stock < quantity) {
        return false;
    }

    const result = await carts.updateOne(
        {
            userId: new ObjectId(userId),
            productId: new ObjectId(productId)
        },
        {
            $set: {
                quantity: quantity,
                updatedAt: new Date()
            }
        }
    );

    return result.matchedCount>0;

}


export async function removefromcart(userId, productId){
    if(!ObjectId.isValid(userId)||!ObjectId.isValid(productId)){
        return false;

    }

    const result= await carts.deleteOne({
        userId: new ObjectId(userId),
        productId: new ObjectId(productId)
    });

    return result.deletedCount>0;

}

export async function clearcart(userId) {
    if(!ObjectId.isValid(userId)){
        return false;
    }

    const result =await carts.deleteMany({
        userId: new ObjectId(userId)

    });

    return result.deletedCount>0;
}
