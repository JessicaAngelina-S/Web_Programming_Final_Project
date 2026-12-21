import { db, client } from "../src/db.js";
import{ObjectId}  from "mongodb";
const products =db.collection("products");


export async function addproducts(name, price, stock, category, description, image){
    const product ={
        name,
        price,
        stock,
        category,
        description,
        image
    };
    const result = await products.insertOne(product);
    return result.insertedId;

}

export async function getallproducts(){
    const result = await products.find({}).toArray();
    return result;

}

export async function getproductbyid(id) {
    if(!ObjectId.isValid(id)){
        return null;
    }

    const result= await products.findOne({
        _id:new ObjectId(id)
    });


    return result;

    
}

export async function updateproduct(id, name, price, stock, category, description, image){
    if(!ObjectId.isValid(id)){
        return false;
    }

    const result =await products.updateOne({
        _id:new ObjectId(id)},
    {
        $set:{
            name,
            price,
            stock,
            category,
            description,
            image
        }
    }

    );

    return result.matchedCount>0;

}

export async function deleteproduct(id) {
    if (!ObjectId.isValid(id)) return false;
    const productId = new ObjectId(id);
    const session = client.startSession();
    try {
        return await session.withTransaction(async () => {
            // 待處理訂單可能取消而需要回補庫存，因此不允許永久刪除此商品。
            const pending = await db.collection("orders").findOne({
                "items.productId": productId,
                status: "Pending"
            }, { session });
            if (pending) throw new Error("Product has pending orders");
            const result = await products.deleteOne({ _id: productId }, { session });
            if (!result.deletedCount) return false;
            await db.collection("carts").deleteMany({ productId }, { session });
            return true;
        });
    } finally {
        await session.endSession();
    }
}

export async function searchproduct(keyword) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const result = await products.find({
        name:{
            $regex : escaped,
            $options: "i"

        }

    }).toArray();
    return result;
    
}

export async function  reducestock(id, quantity) {

    if (!ObjectId.isValid(id)){
        return false;
    }

    if(!Number.isInteger(quantity)||quantity<= 0){
        return false;
    }
    


    const result = await products.updateOne(
        {
        _id: new ObjectId(id), 
        stock: {$gte: quantity}
    },

    {$inc: {
        stock: -quantity
    }
}
    );
    return result.modifiedCount>0;
}
