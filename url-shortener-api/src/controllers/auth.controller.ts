import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { signupSchema, signinSchema } from "../validations/user.validation.js";

const CLERK_JWT_PUBLIC_KEY = process.env.CLERK_JWT_PUBLIC_KEY || "";

const verifyClerkToken = async (token: string) => {
    try {
        const decoded = jwt.decode(token) as any;
        if (!decoded || !decoded.sub || !decoded.email) {
            return null;
        }
        return {
            clerkId: decoded.sub,
            email: decoded.email,
            firstName: decoded.given_name || decoded.firstName || "",
            lastName: decoded.family_name || decoded.lastName || "",
            profileImageUrl: decoded.picture || decoded.profileImageUrl || "",
        };
    } catch {
        return null;
    }
};

const generateSessionToken = (payload: { userId: string; clerkId: string; email: string }) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET not configured");
    return jwt.sign(payload, secret, { expiresIn: "7d" });
};

export const signup = async (req: Request, res: Response): Promise<void> => {
    try {
        const validationResult = signupSchema.safeParse(req.body);
        if (!validationResult.success) {
            res.status(400).json({
                success: false,
                errors: validationResult.error.flatten(),
            });
            return;
        }

        const { token } = validationResult.data;
        const clerkUser = await verifyClerkToken(token);
        if (!clerkUser) {
            res.status(401).json({
                success: false,
                message: "Invalid Clerk token",
            });
            return;
        }

        const existingUser = await User.findOne({ email: clerkUser.email });
        if (existingUser) {
            res.status(409).json({
                success: false,
                message: "User already exists. Please sign in instead.",
            });
            return;
        }

        const user = await User.create({
            clerkId: clerkUser.clerkId,
            email: clerkUser.email,
            firstName: clerkUser.firstName,
            lastName: clerkUser.lastName,
            profileImageUrl: clerkUser.profileImageUrl,
        });

        const sessionToken = generateSessionToken({
            userId: user._id.toString(),
            clerkId: user.clerkId,
            email: user.email,
        });

        res.cookie("session_token", sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.status(201).json({
            success: true,
            message: "Account created successfully",
            data: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                profileImageUrl: user.profileImageUrl,
            },
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message,
        });
    }
};

export const signin = async (req: Request, res: Response): Promise<void> => {
    try {
        const validationResult = signinSchema.safeParse(req.body);
        if (!validationResult.success) {
            res.status(400).json({
                success: false,
                errors: validationResult.error.flatten(),
            });
            return;
        }

        const { token } = validationResult.data;
        const clerkUser = await verifyClerkToken(token);
        if (!clerkUser) {
            res.status(401).json({
                success: false,
                message: "Invalid Clerk token",
            });
            return;
        }

        const user = await User.findOne({ email: clerkUser.email });
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found. Please sign up first.",
            });
            return;
        }

        const sessionToken = generateSessionToken({
            userId: user._id.toString(),
            clerkId: user.clerkId,
            email: user.email,
        });

        res.cookie("session_token", sessionToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.status(200).json({
            success: true,
            message: "Signed in successfully",
            data: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                profileImageUrl: user.profileImageUrl,
            },
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error.message,
        });
    }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
    try {
        const user = await User.findById(req.user?.userId).select("-__v");
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                profileImageUrl: user.profileImageUrl,
            },
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export const logout = async (_req: Request, res: Response): Promise<void> => {
    res.clearCookie("session_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    });
    res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
};
