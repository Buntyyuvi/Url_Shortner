import z from "zod";

export const signupSchema = z.object({
    token: z.string().min(1, "Clerk token is required"),
});

export const signinSchema = z.object({
    token: z.string().min(1, "Clerk token is required"),
});
