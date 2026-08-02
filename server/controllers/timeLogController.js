import TimeLog from "../models/timeLogModel.js";
import Goal from "../models/goalModel.js";
import { catchAsync } from "../utils/catchAsync.js";
import { escapeRegex, safeRegex } from "../utils/escapeRegex.js";

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function startOfWeek(d = new Date()) {
  const x = startOfDay(d);
  const day = (x.getDay() + 6) % 7; // Monday = 0
  x.setDate(x.getDate() - day);
  return x;
}
function startOfMonth(d = new Date()) {
  const x = startOfDay(d);
  x.setDate(1);
  return x;
}

// When time is logged, also advance any active goal in the same category/topic.
export async function applyTimeToGoals(userId, topic, minutes) {
  // An empty topic would compile to a match-everything regex and credit every
  // active goal, so bail out instead.
  if (!topic || !String(topic).trim()) return;
  await Goal.updateMany(
    {
      user: userId,
      status: "active",
      $or: [
        { category: new RegExp(`^${escapeRegex(topic)}$`, "i") },
        { title: safeRegex(topic) },
      ],
    },
    { $inc: { currentMinutes: minutes } }
  );
}

export const createTimeLog = catchAsync(async (req, res) => {
  const { type, topic, description, durationMinutes, date, startTime, endTime } = req.body;
  const log = await TimeLog.create({
    user: req.user._id,
    type,
    topic,
    description,
    durationMinutes,
    date: date || Date.now(),
    startTime,
    endTime,
  });
  await applyTimeToGoals(req.user._id, log.topic, log.durationMinutes);
  res.status(201).json({ status: "success", timeLog: log });
});

export const getTimeLogs = catchAsync(async (req, res) => {
  const filter = { user: req.user._id };
  const { period, type, topic } = req.query;
  if (type) filter.type = type;
  if (topic) filter.topic = safeRegex(topic);
  if (period === "today") filter.date = { $gte: startOfDay() };
  if (period === "week") filter.date = { $gte: startOfWeek() };
  if (period === "month") filter.date = { $gte: startOfMonth() };

  const logs = await TimeLog.find(filter).sort("-date").limit(500);
  const totalMinutes = logs.reduce((sum, l) => sum + l.durationMinutes, 0);
  res.json({ status: "success", results: logs.length, totalMinutes, timeLogs: logs });
});

const UPDATABLE_FIELDS = [
  "type",
  "topic",
  "description",
  "durationMinutes",
  "date",
  "startTime",
  "endTime",
];

export const updateTimeLog = catchAsync(async (req, res) => {
  const updates = {};
  for (const key of UPDATABLE_FIELDS) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const log = await TimeLog.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!log) return res.status(404).json({ status: "fail", message: "Time log not found." });
  res.json({ status: "success", timeLog: log });
});

export const deleteTimeLog = catchAsync(async (req, res) => {
  const log = await TimeLog.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!log) return res.status(404).json({ status: "fail", message: "Time log not found." });
  res.status(204).send();
});

export { startOfDay, startOfWeek, startOfMonth };
