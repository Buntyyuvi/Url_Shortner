import { Router } from "express";
import { urlcontroller, redirectToOriginalUrl, getStats, getAllController, updateUrlController, deleteUrlController } from "../controllers/url.controller.js";
import { redisRateLimiter } from "../middleware/redisRateLimiter.js";


const router = Router();

/**
 * @swagger
 * /api/url/short:
 *   post:
 *     summary: Create a Short URL
 *     tags:
 *       - URL
 *
 *     requestBody:
 *       required: true
 *
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *
 *             properties:
 *               originalUrl:
 *                 type: string
 *
 *               customAlias:
 *                 type: string
 *
 *               expiresAt:
 *                 type: string
 *
 *     responses:
 *       200:
 *         description: Short URL created successfully
 *
 *       400:
 *         description: Validation Error
 */
router.post("/short", redisRateLimiter, urlcontroller);
/**
 * @swagger
 * /api/url/stats/{shortCode}:
 *   get:
 *     summary: Get URL Statistics
 *
 *     tags:
 *       - URL
 *
 *     parameters:
 *       - in: path
 *         name: shortCode
 *         required: true
 *
 *         schema:
 *           type: string
 *
 *     responses:
 *       200:
 *         description: URL Statistics
 *
 *       404:
 *         description: URL Not Found
 */
router.get("/stats/:shortCode", getStats);


router.get("/allUrl", getAllController);

router.get("/health", (_req, res) => {
    res.json({ success: true, message: "SnapLink API is running" });
});

/**
 * @swagger
 * /api/url/{shortCode}:
 *   get:
 *     summary: Redirect to Original URL
 *
 *     tags:
 *       - URL
 *
 *     parameters:
 *       - in: path
 *         name: shortCode
 *         required: true
 *
 *         schema:
 *           type: string
 *
 *     responses:
 *       302:
 *         description: Redirect
 *
 *       404:
 *         description: URL Not Found
 *
 *       410:
 *         description: URL Expired
 */
router.put("/:shortCode", updateUrlController);

router.delete("/:shortCode", deleteUrlController);

router.get("/:shortCode", redirectToOriginalUrl);


export default router;