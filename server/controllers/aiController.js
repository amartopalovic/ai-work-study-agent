import Note from "../models/noteModel.js";
import TimeLog from "../models/timeLogModel.js";
import Habit from "../models/habitModel.js";
import HabitLog from "../models/habitLogModel.js";
import Reflection from "../models/reflectionModel.js";
import Goal from "../models/goalModel.js";
import { catchAsync } from "../utils/catchAsync.js";
import { classifyMessageWithKeywords } from "../utils/classifyMessage.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { aiJSON, aiText, activeProvider } from "../utils/aiProvider.js";
import { applyTimeToGoals, startOfWeek } from "./timeLogController.js";
import { formatDuration } from "../utils/formatDuration.js";

const CLASSIFY_SYSTEM = `You are the AI Work & Study Agent — a personal productivity assistant for a programming student. You do two jobs at once:

1. CLASSIFY the user's message into exactly one type:
   - "note": they want to save a piece of knowledge (often starts with "Note:").
   - "time_log": they report time spent studying/working/practicing (e.g. "I studied React for 2 hours", "work time: 1h 30min on the backend API").
   - "habit_log": they report completing a habit (often starts with "Habit:", e.g. "Habit: solved 5 exercises").
   - "reflection": an end-of-day reflection about how their day went (often starts with "Reflection:").
   - "chat": anything else — usually a programming question. Answer it helpfully and concisely.

2. FILL the matching data object. Fields of the non-matching objects must be empty strings, 0, or empty arrays.

Rules:
- QUESTIONS ARE ALWAYS "chat". If the message asks something, requests an explanation, or starts with words like "Explain", "What", "How", "Why", "Can you" — it is "chat", never "note". A "note" only happens when the user states a fact they want to SAVE (usually "Note: ...").
- durationMinutes: convert time to total minutes. 1 hour = 60 minutes. Examples: "2 hours" -> 120, "1h 45min" -> 105, "1 hour and 20 minutes" -> 80, "45 min" -> 45.
- timeLog.type: "study" for learning, "work" for job/project work, or practice/project/debugging/reading when clearly stated.
- topic: a short technology or subject name like "JavaScript", "React", "MongoDB", "Express". Use "General" if unclear.
- note.title: a short descriptive title. note.tags: 1-4 lowercase tags.
- habitLog.habitName: a short habit name like "Solve coding exercises". habitLog.value: the count (default 1).
- reply: a short friendly confirmation for saved items (mention what was saved and the exact duration/values you recorded), or the full answer for "chat" messages. Answer programming questions clearly with code examples when useful.

Examples:
- "Explain Express middleware" -> type "chat" (answer it; save nothing)
- "What is a closure in JavaScript?" -> type "chat"
- "Note: middleware runs before the route handler" -> type "note"
- "I studied React for 2 hours" -> type "time_log", durationMinutes 120, topic "React"
- "I spent 1 hour and 20 minutes on MongoDB" -> type "time_log", durationMinutes 80, topic "MongoDB"
- "Habit: solved 5 exercises" -> type "habit_log", value 5

Respond ONLY with a JSON object matching the required schema.`;

const CLASSIFY_SCHEMA = {
  type: "object",
  properties: {
    type: { type: "string", enum: ["note", "time_log", "habit_log", "reflection", "chat"] },
    reply: { type: "string" },
    note: {
      type: "object",
      properties: {
        title: { type: "string" },
        content: { type: "string" },
        topic: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["title", "content", "topic", "tags"],
      additionalProperties: false,
    },
    timeLog: {
      type: "object",
      properties: {
        type: {
          type: "string",
          enum: ["study", "work", "practice", "project", "debugging", "reading", ""],
        },
        topic: { type: "string" },
        description: { type: "string" },
        durationMinutes: { type: "integer" },
      },
      required: ["type", "topic", "description", "durationMinutes"],
      additionalProperties: false,
    },
    habitLog: {
      type: "object",
      properties: {
        habitName: { type: "string" },
        value: { type: "integer" },
        note: { type: "string" },
      },
      required: ["habitName", "value", "note"],
      additionalProperties: false,
    },
    reflection: {
      type: "object",
      properties: { content: { type: "string" } },
      required: ["content"],
      additionalProperties: false,
    },
  },
  required: ["type", "reply", "note", "timeLog", "habitLog", "reflection"],
  additionalProperties: false,
};

// Returns true if something was actually written to the database.
async function saveClassified(userId, result) {
  switch (result.type) {
    case "note": {
      const n = result.note;
      if (!n?.content) return false;
      await Note.create({
        user: userId,
        title: n.title || n.content.slice(0, 60),
        content: n.content,
        topic: n.topic || "General",
        tags: (n.tags || []).map((t) => t.toLowerCase()),
      });
      return true;
    }
    case "time_log": {
      const t = result.timeLog;
      if (!t?.durationMinutes || t.durationMinutes < 1) return false;
      await TimeLog.create({
        user: userId,
        type: t.type || "study",
        topic: t.topic || "General",
        description: t.description,
        durationMinutes: t.durationMinutes,
      });
      await applyTimeToGoals(userId, t.topic || "General", t.durationMinutes);
      return true;
    }
    case "habit_log": {
      const h = result.habitLog;
      if (!h?.habitName) return false;
      // Fuzzy match on the first few words, each escaped so habit names
      // containing regex metacharacters can't build a pathological pattern.
      const words = h.habitName
        .split(" ")
        .slice(0, 3)
        .map((w) => escapeRegex(w, 40))
        .filter(Boolean);
      let habit = words.length
        ? await Habit.findOne({ user: userId, name: new RegExp(words.join(".*"), "i") })
        : null;
      if (!habit) {
        habit = await Habit.create({ user: userId, name: h.habitName, targetPerDay: 1 });
      }
      await HabitLog.create({
        user: userId,
        habit: habit._id,
        value: h.value || 1,
        note: h.note,
      });
      return true;
    }
    case "reflection": {
      if (!result.reflection?.content) return false;
      await Reflection.create({ user: userId, content: result.reflection.content });
      return true;
    }
    default:
      return false;
  }
}

export const handleMessage = catchAsync(async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ status: "fail", message: "Message is required." });
  }

  let result;
  let source = activeProvider();
  if (source !== "none") {
    try {
      result = await aiJSON({
        system: CLASSIFY_SYSTEM,
        prompt: message.trim(),
        schema: CLASSIFY_SCHEMA,
      });
    } catch (err) {
      console.error(`AI (${source}) classification failed, using keyword fallback:`, err.message);
      result = classifyMessageWithKeywords(message.trim());
      source = "keywords";
    }
  } else {
    result = classifyMessageWithKeywords(message.trim());
    source = "keywords";
  }

  const saved = await saveClassified(req.user._id, result);
  console.log(`[ai] "${message.trim().slice(0, 60)}" -> ${result.type} (saved: ${saved}, source: ${source})`);

  // Never claim something was saved when it wasn't.
  let reply = result.reply;
  let type = result.type;
  if (type !== "chat" && !saved) {
    type = "chat";
    reply +=
      "\n\n(Nothing was saved — I couldn't extract the details. Try being explicit, e.g. \"I studied React for 2 hours\" or \"Note: ...\".)";
  }

  res.json({ status: "success", type, reply, source, saved });
});

export const weeklyReport = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const weekStart = startOfWeek();
  const [logs, reflections, goals] = await Promise.all([
    TimeLog.find({ user: userId, date: { $gte: weekStart } }),
    Reflection.find({ user: userId, date: { $gte: weekStart } }),
    Goal.find({ user: userId, status: "active" }),
  ]);

  const topicMinutes = {};
  for (const l of logs) topicMinutes[l.topic] = (topicMinutes[l.topic] || 0) + l.durationMinutes;
  const totalMinutes = logs.reduce((s, l) => s + l.durationMinutes, 0);

  const statsSummary = {
    totalTime: formatDuration(totalMinutes),
    sessions: logs.length,
    byTopic: Object.fromEntries(
      Object.entries(topicMinutes).map(([k, v]) => [k, formatDuration(v)])
    ),
    byType: {
      study: formatDuration(logs.filter((l) => l.type === "study").reduce((s, l) => s + l.durationMinutes, 0)),
      work: formatDuration(logs.filter((l) => l.type === "work").reduce((s, l) => s + l.durationMinutes, 0)),
    },
    activeGoals: goals.map((g) => ({
      title: g.title,
      progress: `${formatDuration(g.currentMinutes)} of ${g.targetHours}h`,
    })),
    reflections: reflections.map((r) => r.content),
  };

  const basicReport =
    `This week you logged ${statsSummary.totalTime} across ${logs.length} sessions.\n` +
    Object.entries(statsSummary.byTopic)
      .map(([t, d]) => `- ${t}: ${d}`)
      .join("\n");

  if (activeProvider() === "none") {
    return res.json({ status: "success", report: basicReport, source: "basic" });
  }

  try {
    const report = await aiText({
      system:
        "You are a supportive programming study coach. Write a short weekly report (5-10 sentences, plain text with simple bullet points) based on the JSON stats provided: summarize total time, strongest topic, weakest or neglected topics, comment on the user's reflections if any, and end with one concrete recommended goal for next week.",
      prompt: JSON.stringify(statsSummary),
    });
    res.json({ status: "success", report, source: activeProvider() });
  } catch (err) {
    console.error("Weekly report AI failed:", err.message);
    res.json({ status: "success", report: basicReport, source: "basic" });
  }
});

const ROADMAP_SCHEMA = {
  type: "object",
  properties: {
    goal: { type: "string" },
    weeks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          week: { type: "integer" },
          title: { type: "string" },
          focus: { type: "string" },
          tasks: { type: "array", items: { type: "string" } },
        },
        required: ["week", "title", "focus", "tasks"],
        additionalProperties: false,
      },
    },
    advice: { type: "string" },
  },
  required: ["goal", "weeks", "advice"],
  additionalProperties: false,
};

export const generateRoadmap = catchAsync(async (req, res) => {
  const { goal } = req.body;
  if (!goal) return res.status(400).json({ status: "fail", message: "Goal is required." });

  if (activeProvider() === "none") {
    return res.status(400).json({
      status: "fail",
      message: "Roadmap generation needs an AI provider. Start Ollama or configure a key in server/.env.",
    });
  }

  const roadmap = await aiJSON({
    system:
      "You create practical learning roadmaps for programming students. Given a goal, produce a 4-8 week roadmap. Each week has a title, a focus area, and 3-5 concrete tasks. Keep it realistic for someone studying alongside university. Respond ONLY with JSON matching the schema.",
    prompt: `My goal: ${goal}`,
    schema: ROADMAP_SCHEMA,
  });
  res.json({ status: "success", roadmap });
});
