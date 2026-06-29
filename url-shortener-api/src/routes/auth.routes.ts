import { Router } from "express";
import { signup, signin, getMe, logout } from "../controllers/auth.controller.ts";
import { authenticate } from "../middleware/auth.ts";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.get("/me", authenticate, getMe);
router.post("/logout", authenticate, logout);

export default router;
