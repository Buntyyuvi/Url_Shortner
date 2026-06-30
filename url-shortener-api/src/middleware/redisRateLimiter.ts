import type { Request, Response, NextFunction } from "express";
import { redisClient } from "../cache/redis.js";
import { MAX_REQUESTS, RATE_LIMIT_WINDOW } from "../utils/constants.js";
import { success } from "zod";






export const redisRateLimiter = async (req: Request, res: Response, next: NextFunction) => {

    try {

        const ip = req.ip || req.socket.remoteAddress || "Unknown";

        const key = `rate_limiter:${ip}`;

        const currentCount = await redisClient.incr(key);

        if (currentCount === 1) {
            await redisClient.expire(
                key,
                RATE_LIMIT_WINDOW
            );
        }

        if (currentCount > MAX_REQUESTS) {
            return res.status(429).json({
                success: false,
                message: "To many Requests"
            })
        }

        res.setHeader(
            "X-RateLimit-Limit",
            MAX_REQUESTS
        );

        res.setHeader(
            "X-RateLimit-Remaining",
            Math.max(
                0,
                MAX_REQUESTS - currentCount
            )
        );

        next();

    } catch (error) {
        next(error)
    }


}