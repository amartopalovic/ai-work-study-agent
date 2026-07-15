import { Router } from "express";
import {
  createNote,
  getNotes,
  getNote,
  updateNote,
  deleteNote,
} from "../controllers/noteController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);
router.route("/").post(createNote).get(getNotes);
router.route("/:id").get(getNote).patch(updateNote).delete(deleteNote);
export default router;
