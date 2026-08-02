import Habit from "../models/habitModel.js";
import HabitLog from "../models/habitLogModel.js";
import { catchAsync } from "../utils/catchAsync.js";
import { startOfDay } from "./timeLogController.js";

export const createHabit = catchAsync(async (req, res) => {
  const { name, description, category, targetPerDay, unit } = req.body;
  const habit = await Habit.create({
    user: req.user._id,
    name,
    description,
    category,
    targetPerDay,
    unit,
  });
  res.status(201).json({ status: "success", habit });
});

export const getHabits = catchAsync(async (req, res) => {
  const habits = await Habit.find({ user: req.user._id }).sort("createdAt");
  const todayLogs = await HabitLog.find({
    user: req.user._id,
    date: { $gte: startOfDay() },
  });

  const withProgress = habits.map((h) => {
    const logs = todayLogs.filter((l) => String(l.habit) === String(h._id));
    const todayValue = logs.reduce((s, l) => s + l.value, 0);
    return {
      ...h.toObject(),
      todayValue,
      completedToday: todayValue >= h.targetPerDay,
    };
  });

  res.json({ status: "success", results: habits.length, habits: withProgress });
});

export const logHabit = catchAsync(async (req, res) => {
  const { habitId, value, note, date } = req.body;
  const habit = await Habit.findOne({ _id: habitId, user: req.user._id });
  if (!habit) return res.status(404).json({ status: "fail", message: "Habit not found." });

  const log = await HabitLog.create({
    user: req.user._id,
    habit: habitId,
    value: value ?? 1,
    note,
    date: date || Date.now(),
  });
  res.status(201).json({ status: "success", habitLog: log });
});

export const getTodayLogs = catchAsync(async (req, res) => {
  const logs = await HabitLog.find({
    user: req.user._id,
    date: { $gte: startOfDay() },
  }).populate("habit", "name unit targetPerDay");
  res.json({ status: "success", results: logs.length, habitLogs: logs });
});

const UPDATABLE_FIELDS = ["name", "description", "category", "targetPerDay", "unit"];

export const updateHabit = catchAsync(async (req, res) => {
  const updates = {};
  for (const key of UPDATABLE_FIELDS) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!habit) return res.status(404).json({ status: "fail", message: "Habit not found." });
  res.json({ status: "success", habit });
});

export const deleteHabit = catchAsync(async (req, res) => {
  const habit = await Habit.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!habit) return res.status(404).json({ status: "fail", message: "Habit not found." });
  await HabitLog.deleteMany({ habit: req.params.id });
  res.status(204).send();
});
