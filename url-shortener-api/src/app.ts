import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import compression from "compression";
import helmet from "helmet";
import urlRouter from "./routes/url.routes.js";
import authRouter from "./routes/auth.routes.js";
import { swaggerSpec } from "./docs/swagger.js";
import swaggerUi from "swagger-ui-express";
import cors from "cors"

dotenv.config();

const app = express();

app.set("trust proxy", true);

app.use(compression());
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));
app.use(express.json());
app.use(cookieParser());

const corsOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",")
    : ["http://localhost:5173", "http://localhost:5174"];

app.use(cors({
    origin: corsOrigins,
    credentials: true,
}));

app.use("/api/url", urlRouter)
app.use("/api/auth", authRouter)
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


export default app;