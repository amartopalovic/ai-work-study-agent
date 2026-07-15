import { Router } from "express";
import {
  createTimeLog,
  getTimeLogs,
  updateTimeLog,
  deleteTimeLog,
} from "../controllers/timeLogController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").post(createTimeLog).get(getTimeLogs);
router.route("/:id").patch(updateTimeLog).delete(deleteTimeLog);
export default router;
