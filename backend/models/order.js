import { db, client } from "../src/db.js";
import { ObjectId } from "mongodb";

const orders = db.collection("orders");
const carts = db.collection("carts");
const products = db.collection("products");
const users = db.collection("users");

export async function initializeorder() {
    await orders.createIndex({
        userId: 1,
        createdAt: -1
    });

    

}

export async function createorder(userId, address, details = {}) {
    if(!ObjectId.isValid(userId)){
        return null;
    }

    if (typeof address !== "string" || address.trim() === "") {
        throw new Error("Address is required");
    }

    const uid=  new ObjectId(userId);

    const session = client.startSession();

    try{
        const orderId = await session.withTransaction(async () =>{
            const user = await users.findOne(
                {_id:uid},
                {session}

            );
            if (!user){
                throw new Error("User not found");

                
            }
            const cartItems = await carts.find(
                {userId: uid},
                {session}

            ).toArray();
            if(cartItems.length === 0){
                throw new Error ("Cart is empty");

            }
            // 結帳內容必須與資料庫購物車一致，防止同步失敗而誤下單。
            if (details.expectedItems) {
                const expected = new Map(details.expectedItems.map(item => [item.productId, item.quantity]));
                if (expected.size !== cartItems.length || cartItems.some(item =>
                    expected.get(String(item.productId)) !== item.quantity)) {
                    throw new Error("Cart changed");
                }
            }
            const items =[];
            let total= 0;
            for (const item of cartItems){
                if (!Number.isInteger(item.quantity)||item.quantity<=0){
                    throw new Error("Invalid quantity");
                }

                const product= await products.findOne({
                    _id: item.productId
                },
                {session}
            );

            if(!product){
                throw new Error("Product not found");

            }
            if(!Number.isFinite(product.price)||product.price<0){
                throw new Error("Invalid product price");
            }
            const stockresult= await products.updateOne({
                _id: item.productId,
                stock: {$gte: item.quantity}
            },
        {
            $inc:{
                stock: -item.quantity
            }
        },
    
    {session});
        if(stockresult.modifiedCount===0){
            throw new Error("Insufficient stock");
        }
        const subtotal=product.price*item.quantity;
        total+= subtotal;
        items.push({
            productId: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: item.quantity,
            subtotal: subtotal
        });
            }
        const order = {
            userId: uid,
            items: items,
            total: total,
            address: address.trim(),
            ...(details.recipient !== undefined && { recipient: details.recipient }),
            ...(details.phone !== undefined && { phone: details.phone }),
            ...(details.payment !== undefined && { payment: details.payment }),
            status: "Pending",
            createdAt: new Date(),
            updatedAt: new Date()
            };
            const result = await orders.insertOne(
                order,
                { session });
            await carts.deleteMany(
                {
                    userId:uid,
                    _id: {
                        $in: cartItems.map(item=>item._id)
                    }
                },
                {session}
            );
            
            return result.insertedId;
        });
        return orderId;
    }
    finally{
        await session.endSession();
    }

    
}

export async function getuserorders(userId) {
    if(!ObjectId.isValid(userId)){
        return [];

    }
    const result = await orders.find({
        userId: new ObjectId(userId)
    })
    .sort({createdAt: -1})
    .toArray();

    return result;
    
}

export async function getorderbyid(userId, orderId) {
    if (!ObjectId.isValid(userId) ||
        !ObjectId.isValid(orderId)) {
        return null;
    }
    const result = await orders.findOne({
        _id: new ObjectId(orderId),
        userId: new ObjectId(userId)
    });
    return result;
    
}

//for admin
export async function updateorderstatus(orderId, status) {
    if (!ObjectId.isValid(orderId)) {
        return false;
    }
    const previousStatus = {
        Processing: "Pending",
        Shipped: "Processing",
        Completed: "Shipped"
    };
    if (!Object.hasOwn(previousStatus, status)) {
        return false;
    }
    const result = await orders.updateOne(
        {
            _id: new ObjectId(orderId),
            status: previousStatus[status]
        },
        {
            $set: {
                status: status,
                updatedAt: new Date()
            }
        }
    );
    return result.modifiedCount>0;

}

export async function cancelorder(userId, orderId) {
    if (!ObjectId.isValid(userId) ||!ObjectId.isValid(orderId)) {
        return false;
    }
    const session = client.startSession();

    try{
        return await session.withTransaction(async()=>{
            const order= await orders.findOne({
                _id: new ObjectId(orderId), 
                userId: new ObjectId(userId),
                status: "Pending"
            },
        {session}
    );

    if(!order){
        return false;
    }
    for (const item of order.items){
        const result= await products.updateOne(
            {
                _id: item.productId
            },
            {
                $inc: {
                    stock: item.quantity
                }

            },
            {session}
        );

        if (result.matchedCount === 0){
            throw new Error("Product not found");
        }

    }
    const result = await orders.updateOne({
        _id: order._id,
        status: "Pending"
    },
    {
        $set: {
            status:"Cancelled",
            updatedAt: new Date()
        }

    },
    {session}
);
if (result.modifiedCount!==1){
    throw new Error("Cancellation failed");
}
return true;
        });
    }finally{
        await session.endSession();
    }
}