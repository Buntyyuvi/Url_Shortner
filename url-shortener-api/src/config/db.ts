import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

export const connectDB = async () => {

    if (!process.env.MONGO_URL) {
        throw new Error("Please provide MONGO_URL in .env file")
    }

    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("DB connected Successfully")
    } catch (error) {
        console.log(error)
    }

}
