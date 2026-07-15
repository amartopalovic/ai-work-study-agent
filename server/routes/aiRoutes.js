import { Router } from "express";
import { handleMessage, weeklyReport, generateRoadmap } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.post("/message", handleMessage);
router.get("/weekly-report", weeklyReport);
router.post("/roadmap", generateRoadmap);
export default router;
