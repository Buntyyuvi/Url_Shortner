import {createClient} from "redis";
import dotenv from "dotenv";



dotenv.config()

if(!process.env.REDIS_URL){
    throw new Error("Please provide a REDIS URL");
}

export const redisClient = createClient({
    url: process.env.REDIS_URL,
});

redisClient.on("error", (error)=>{
    console.log("Redis Error :0", error)
});


export const connectRedis = async()=>{
    await redisClient.connect();
    console.log("Redis Connected")
}