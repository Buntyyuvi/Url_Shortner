import { CACHE_TTL } from "../utils/constants.js";
import { redisClient } from "./redis.js";


export const getCachedUrl = async (shortCode: string) => {

    return await redisClient.get(
        `url:${shortCode}`
    )
}

export const setCacheUrl = async (shortCode: string, originalUrl: string) => {


    await redisClient.set(
        `url${shortCode}`,
        originalUrl,
        {
            EX: CACHE_TTL
        }
    )
}
