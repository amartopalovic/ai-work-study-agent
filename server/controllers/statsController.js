import TimeLog from "../models/timeLogModel.js";
import Note from "../models/noteModel.js";
import Habit from "../models/habitModel.js";
import HabitLog from "../models/habitLogModel.js";
import Goal from "../models/goalModel.js";
import { catchAsync } from "../utils/catchAsync.js";
import { startOfDay, startOfWeek, startOfMonth } from "./timeLogController.js";

function dayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Consecutive days (ending today or yesterday) with at least one time log or habit log.
async function computeStreak(userId) {
  const since = new Date();
  since.setDate(since.getDate() - 365);
  const [timeLogs, habitLogs] = await Promise.all([
    TimeLog.find({ user: userId, date: { $gte: since } }).select("date"),
    HabitLog.find({ user: userId, date: { $gte: since } }).select("date"),
  ]);
  const activeDays = new Set([...timeLogs, ...habitLogs].map((l) => dayKey(l.date)));

  let streak = 0;
  const cursor = new Date();
  if (!activeDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1); // today not yet active
  while (activeDays.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export const getDashboard = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const [todayLogs, weekLogs, monthLogs, notesCount, habits, todayHabitLogs, goals, streak] =
    await Promise.all([
      TimeLog.find({ user: userId, date: { $gte: startOfDay() } }),
      TimeLog.find({ user: userId, date: { $gte: startOfWeek() } }),
      TimeLog.find({ user: userId, date: { $gte: startOfMonth() } }),
      Note.countDocuments({ user: userId }),
      Habit.find({ user: userId }),
      HabitLog.find({ user: userId, date: { $gte: startOfDay() } }),
      Goal.find({ user: userId, status: "active" }),
      computeStreak(userId),
    ]);

  const sum = (logs) => logs.reduce((s, l) => s + l.durationMinutes, 0);

  const completedHabits = habits.filter((h) => {
    const v = todayHabitLogs
      .filter((l) => String(l.habit) === String(h._id))
      .reduce((s, l) => s + l.value, 0);
    return v >= h.targetPerDay;
  }).length;

  // Top topic this month
  const topicMinutes = {};
  for (const l of monthLogs) topicMinutes[l.topic] = (topicMinutes[l.topic] || 0) + l.durationMinutes;
  const topTopic = Object.entries(topicMinutes).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

  // Best day this week
  const dayMinutes = {};
  for (const l of weekLogs) dayMinutes[dayKey(l.date)] = (dayMinutes[dayKey(l.date)] || 0) + l.durationMinutes;
  const bestDay = Object.entries(dayMinutes).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  res.json({
    status: "success",
    dashboard: {
      todayMinutes: sum(todayLogs),
      todayStudyMinutes: sum(todayLogs.filter((l) => l.type === "study")),
      todayWorkMinutes: sum(todayLogs.filter((l) => l.type === "work")),
      weekMinutes: sum(weekLogs),
      monthMinutes: sum(monthLogs),
      notesCount,
      completedHabits,
      totalHabits: habits.length,
      currentStreak: streak,
      topTopic,
      bestDay,
      activeGoals: goals.length,
    },
  });
});

export const getWeekly = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const weekStart = startOfWeek();
  const logs = await TimeLog.find({ user: userId, date: { $gte: weekStart } });

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    const key = dayKey(d);
    const dayLogs = logs.filter((l) => dayKey(l.date) === key);
    days.push({
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      date: key,
      studyMinutes: dayLogs.filter((l) => l.type === "study").reduce((s, l) => s + l.durationMinutes, 0),
      workMinutes: dayLogs.filter((l) => l.type === "work").reduce((s, l) => s + l.durationMinutes, 0),
      totalMinutes: dayLogs.reduce((s, l) => s + l.durationMinutes, 0),
    });
  }
  res.json({ status: "success", weekly: days });
});

export const getMonthly = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const since = new Date();
  since.setDate(since.getDate() - 28);
  since.setHours(0, 0, 0, 0);
  const logs = await TimeLog.find({ user: userId, date: { $gte: since } });

  const weeks = [];
  for (let w = 0; w < 4; w++) {
    const wStart = new Date(since);
    wStart.setDate(wStart.getDate() + w * 7);
    const wEnd = new Date(wStart);
    wEnd.setDate(wEnd.getDate() + 7);
    const wLogs = logs.filter((l) => l.date >= wStart && l.date < wEnd);
    weeks.push({
      week: `W${w + 1}`,
      label: `${wStart.getMonth() + 1}/${wStart.getDate()}`,
      totalMinutes: wLogs.reduce((s, l) => s + l.durationMinutes, 0),
    });
  }
  res.json({ status: "success", monthly: weeks });
});

export const getTopics = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const logs = await TimeLog.find({ user: userId, date: { $gte: startOfMonth() } });
  const map = {};
  for (const l of logs) map[l.topic] = (map[l.topic] || 0) + l.durationMinutes;
  const topics = Object.entries(map)
    .map(([topic, minutes]) => ({ topic, minutes }))
    .sort((a, b) => b.minutes - a.minutes);

  // Weakness detection: topics far below the leader
  let suggestion = null;
  if (topics.length >= 2) {
    const leader = topics[0];
    const weakest = topics[topics.length - 1];
    if (leader.minutes >= weakest.minutes * 3) {
      suggestion = `You spent ${Math.round(leader.minutes / 60)}h on ${leader.topic} but only ${Math.round((weakest.minutes / 60) * 10) / 10}h on ${weakest.topic} this month. Consider giving ${weakest.topic} more time this week.`;
    }
  }
  res.json({ status: "success", topics, suggestion });
});

export const getHabitChart = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);
  const [habits, logs] = await Promise.all([
    Habit.find({ user: userId }),
    HabitLog.find({ user: userId, date: { $gte: since } }),
  ]);

  const days = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    const key = dayKey(d);
    const dayLogs = logs.filter((l) => dayKey(l.date) === key);
    const completed = habits.filter((h) => {
      const v = dayLogs
        .filter((l) => String(l.habit) === String(h._id))
        .reduce((s, l) => s + l.value, 0);
      return v >= h.targetPerDay;
    }).length;
    days.push({
      day: d.toLocaleDateString("en-US", { month: "numeric", day: "numeric" }),
      completed,
      total: habits.length,
    });
  }
  res.json({ status: "success", habitChart: days });
});

export const getAchievements = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const [totalLogs, notesCount, streak, allLogs] = await Promise.all([
    TimeLog.countDocuments({ user: userId }),
    Note.countDocuments({ user: userId }),
    computeStreak(userId),
    TimeLog.find({ user: userId }).select("durationMinutes"),
  ]);
  const totalHours = Math.floor(allLogs.reduce((s, l) => s + l.durationMinutes, 0) / 60);

  const achievements = [
    { id: "first-log", name: "First Steps", description: "Log your first session", earned: totalLogs >= 1 },
    { id: "ten-hours", name: "Getting Serious", description: "Reach 10 total hours", earned: totalHours >= 10 },
    { id: "fifty-hours", name: "Committed", description: "Reach 50 total hours", earned: totalHours >= 50 },
    { id: "hundred-hours", name: "Century Club", description: "Reach 100 total hours", earned: totalHours >= 100 },
    { id: "streak-3", name: "Warming Up", description: "3-day streak", earned: streak >= 3 },
    { id: "streak-7", name: "On Fire", description: "7-day streak", earned: streak >= 7 },
    { id: "streak-30", name: "Unstoppable", description: "30-day streak", earned: streak >= 30 },
    { id: "notes-10", name: "Note Taker", description: "Save 10 notes", earned: notesCount >= 10 },
    { id: "notes-50", name: "Knowledge Base", description: "Save 50 notes", earned: notesCount >= 50 },
  ];
  res.json({ status: "success", totalHours, currentStreak: streak, achievements });
});
