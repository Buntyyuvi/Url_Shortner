import express from "express";
// import { connectDB } from "./config/db.ts";
import dotenv from "dotenv";
import router from "./routes/url.routes.ts";
// import { connectRedis } from "./cache/redis.ts";
import { swaggerSpec } from "./docs/swagger.ts";
import swaggerUi from "swagger-ui-express";
import cors from "cors"

dotenv.config();

const app = express();

app.use(express.json());
// connectDB()
// await connectRedis();


// app.listen(process.env.PORT, ()=>{
//     console.log(`Server is Running on ${process.env.PORT}`)
// })

app.use(cors({
    origin: "http://localhost:5173",
}));

app.use("/api/url", router)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


export default app;