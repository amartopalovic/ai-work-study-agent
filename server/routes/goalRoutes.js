import { Router } from "express";
import { createGoal, getGoals, updateGoal, deleteGoal } from "../controllers/goalController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").post(createGoal).get(getGoals);
router.route("/:id").patch(updateGoal).delete(deleteGoal);
export default router;
