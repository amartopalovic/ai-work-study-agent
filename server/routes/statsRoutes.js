import { Router } from "express";
import {
  getDashboard,
  getWeekly,
  getMonthly,
  getTopics,
  getHabitChart,
  getAchievements,
} from "../controllers/statsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.get("/dashboard", getDashboard);
router.get("/weekly", getWeekly);
router.get("/monthly", getMonthly);
router.get("/topics", getTopics);
router.get("/habits", getHabitChart);
router.get("/achievements", getAchievements);
export default router;
