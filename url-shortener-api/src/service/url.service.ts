
import { generateShortCode } from "../utils/generateShortCode.ts"
import { Url } from "../models/Url.ts";
import type { RedirectResponse } from "../types/url.types.ts";
import { AppError } from "../utils/AppError.ts";
import { getCachedUrl, setCacheUrl } from "../cache/urlCache.ts";



export const createShortUrl = async (
    originalUrl: string,
    customAlias?: string,
    expiresAt?: string
) => {

    let shortCode = customAlias || generateShortCode();

    if (customAlias) {
        const existAlias = await Url.exists({ shortCode: customAlias })
        if (existAlias) {
            return "Alias Already Exits"
        }
    } else {
        while (await Url.exists({ shortCode })) {
            shortCode = generateShortCode();
        }
    }

    const url = await Url.create({
        originalUrl: originalUrl,
        shortCode: shortCode,
        expiresAt: expiresAt ? new Date(expiresAt) : null
    });

    return url;
}

export const getOriginalUrl = async (shortCode: string): Promise<RedirectResponse> => {
    try {

        // First Check Redis
        const cachedUrl = await getCachedUrl(shortCode);

        if (cachedUrl) {

            const url = await Url.findOne({ shortCode });

            if (!url) {
                throw new AppError(
                    "Url Not Found",
                    404
                )
            }
            if (
                url?.expiresAt &&
                new Date() > url.expiresAt
            ) {
                throw new AppError(
                    "This short URL has expired",
                    403
                );
            }
            url.clickCount += 1;
            url.lastAccessed = new Date();
            await url.save();
            return {
                originalUrl: cachedUrl || url.originalUrl,
                shortCode: url.shortCode,
                clickCount: url.clickCount,
                expiresAt: url.expiresAt ?? new Date(),
            };
        }

        //Cache Miss
        const url = await Url.findOne({
            shortCode
        })

        if (!url) {
            throw new AppError(
                "URL not Found",
                404
            )
        }

        if (url.expiresAt && new Date() > url.expiresAt) {

            throw new AppError(
                "This Short URL is Expired",
                403
            )
        }

        url.clickCount += 1;
        url.lastAccessed = new Date();
        await url.save();

        await setCacheUrl(
            shortCode,
            url.originalUrl
        )

        return {
            originalUrl: url.originalUrl,
            shortCode: url.shortCode,
            clickCount: url.clickCount,
            expiresAt: url.expiresAt ?? new Date()
        }


    } catch (error: any) {
        throw error;
    }
}


export const getUrlStats = async (shortCode: string) => {
    return await Url.findOne({ shortCode })
}


export const getAllUrl = async () => {
    const urls = await Url.find();

    console.log(urls)
    return urls;
}

export const updateUrl = async (shortCode: string, originalUrl?: string, expiresAt?: string) => {
    const url = await Url.findOne({ shortCode });
    if (!url) {
        throw new AppError("URL not found", 404);
    }
    if (originalUrl) {
        url.originalUrl = originalUrl;
    }
    if (expiresAt !== undefined) {
        url.expiresAt = expiresAt ? new Date(expiresAt) : null;
    }
    await url.save();
    return url;
}

export const deleteUrl = async (shortCode: string) => {
    const url = await Url.findOneAndDelete({ shortCode });
    if (!url) {
        throw new AppError("URL not found", 404);
    }
    return url;
}
