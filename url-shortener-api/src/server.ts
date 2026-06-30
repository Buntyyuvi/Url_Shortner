import dotenv from "dotenv";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { connectRedis } from "./cache/redis.js";

dotenv.config();



const startServer = async () => {
    try {
        await connectDB();

        await connectRedis();

        app.listen(process.env.PORT, () => {
            console.log(
                `Server Running On Port ${process.env.PORT}`
            );
        });

    } catch (error) {
        console.error(
            "Failed To Start Server",
            error
        );

        process.exit(1);
    }
};

startServer();