import { Router } from "express";
import { register, login, logout, getMe, updateMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();
router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);
export default router;
