import { MongoClient } from "mongodb"
import dotenv from "dotenv"

dotenv.config();

const uri = process.env.MONGODB_URI;
const dbname = process.env.DB_NAME;
if(!uri|| !dbname){
    throw new Error("Missing database configuration");

}

export const client = new MongoClient(uri);
export const db= client.db(dbname);


