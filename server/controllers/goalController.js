import Goal from "../models/goalModel.js";
import { catchAsync } from "../utils/catchAsync.js";

export const createGoal = catchAsync(async (req, res) => {
  const { title, description, category, targetHours, deadline } = req.body;
  const goal = await Goal.create({
    user: req.user._id,
    title,
    description,
    category,
    targetHours,
    deadline,
  });
  res.status(201).json({ status: "success", goal });
});

export const getGoals = catchAsync(async (req, res) => {
  const goals = await Goal.find({ user: req.user._id }).sort("-createdAt");
  res.json({ status: "success", results: goals.length, goals });
});

// currentMinutes is intentionally excluded — it's system-managed via
// applyTimeToGoals() and must not be settable directly by the client.
const UPDATABLE_FIELDS = ["title", "description", "category", "targetHours", "deadline", "status"];

export const updateGoal = catchAsync(async (req, res) => {
  const updates = {};
  for (const key of UPDATABLE_FIELDS) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!goal) return res.status(404).json({ status: "fail", message: "Goal not found." });
  res.json({ status: "success", goal });
});

export const deleteGoal = catchAsync(async (req, res) => {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) return res.status(404).json({ status: "fail", message: "Goal not found." });
  res.status(204).send();
});
