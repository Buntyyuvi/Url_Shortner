import z from "zod";

export const createUrlSchema = z.object({
    originalUrl: z.url({ message: "Invalid URL" }),

    customAlias: z.string().min(3).max(20).optional(),

    expiresAt: z.iso.datetime().optional()

})


