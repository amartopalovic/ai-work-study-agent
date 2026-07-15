import { Router } from "express";
import {
  createHabit,
  getHabits,
  logHabit,
  getTodayLogs,
  updateHabit,
  deleteHabit,
} from "../controllers/habitController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").post(createHabit).get(getHabits);
router.post("/log", logHabit);
router.get("/today", getTodayLogs);
router.route("/:id").patch(updateHabit).delete(deleteHabit);
export default router;
