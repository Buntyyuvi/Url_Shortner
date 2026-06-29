import type { Request, Response } from "express";
import { createShortUrl, getOriginalUrl, getUrlStats, getAllUrl, updateUrl, deleteUrl } from "../service/url.service.ts";
import { createUrlSchema } from "../validations/url.validation.ts";




export const urlcontroller = async (req: Request, res: Response): Promise<void> => {

    try {

        const validationResult = createUrlSchema.safeParse(req.body);
        if (!validationResult.success) {
            res.status(400).json({
                success: false,
                errors: validationResult.error.flatten(),
            })
            return;
        }

        const { originalUrl, customAlias, expiresAt } = validationResult.data;

        const shortenedUrl = await createShortUrl(originalUrl, customAlias, expiresAt);

        res.status(200).json({
            success: true,
            message: "Short Url is Generated",
            data: shortenedUrl
        })


    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        })
    }
}


export const redirectToOriginalUrl = async (req: Request, res: Response) => {

    try {
        const shortCode = req.params.shortCode as string;

        if (!shortCode) {
            return res.status(400).json({
                success: false,
                message: "Provide the Short Code"
            });
        }

        const originalUrl = await getOriginalUrl(shortCode);

        if (!originalUrl) {
            return res.status(400).json({
                success: false,
                message: "Short Url is not Found"
            });
        }

        console.log(originalUrl);
        return res.redirect(originalUrl.originalUrl);

    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        })
    }
}


export const getStats = async (req: Request, res: Response) => {

    try {
        const shortCode = req.params.shortCode as string;

        const url = await getUrlStats(shortCode)

        if (!url) {
            res.status(400).json({
                success: false,
                message: "Url not Found"
            })
        }

        res.status(200).json({
            success: true,
            data: {
                originalUrl: url?.originalUrl,
                shortCode: url?.shortCode,
                clickCount: url?.clickCount,
                leastAccessed: url?.lastAccessed
            }
        })
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}


export const getAllController = async (req: Request, res: Response) => {
    try {
        const urls = await getAllUrl();

        return res.status(200).json({
            success: true,
            message: "All URLs",
            data: urls
        })
    } catch (error: any) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        })
    }
}

export const updateUrlController = async (req: Request, res: Response) => {
    try {
        const shortCode = req.params.shortCode as string;
        const updateSchema = createUrlSchema.partial();
        const validationResult = updateSchema.safeParse(req.body);
        if (!validationResult.success) {
            res.status(400).json({
                success: false,
                errors: validationResult.error.flatten(),
            });
            return;
        }
        const { originalUrl, expiresAt } = validationResult.data;
        const updatedUrl = await updateUrl(shortCode, originalUrl, expiresAt);
        res.status(200).json({
            success: true,
            message: "URL updated successfully",
            data: updatedUrl
        });
    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        });
    }
}

export const deleteUrlController = async (req: Request, res: Response) => {
    try {
        const shortCode = req.params.shortCode as string;
        await deleteUrl(shortCode);
        res.status(200).json({
            success: true,
            message: "URL deleted successfully"
        });
    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        });
    }
}
