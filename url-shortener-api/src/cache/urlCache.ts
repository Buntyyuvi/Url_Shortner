import { CACHE_TTL } from "../utils/constants.ts";
import { redisClient } from "./redis.ts";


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
