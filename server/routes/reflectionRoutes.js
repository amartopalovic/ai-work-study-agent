import { Router } from "express";
import {
  createReflection,
  getReflections,
  deleteReflection,
} from "../controllers/reflectionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").post(createReflection).get(getReflections);
router.delete("/:id", deleteReflection);
export default router;
