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

export const updateGoal = catchAsync(async (req, res) => {
  const goal = await Goal.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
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
