import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import urlRouter from "./routes/url.routes.ts";
import authRouter from "./routes/auth.routes.ts";
import { swaggerSpec } from "./docs/swagger.ts";
import swaggerUi from "swagger-ui-express";
import cors from "cors"

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
}));

app.use("/api/url", urlRouter)
app.use("/api/auth", authRouter)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


export default app;