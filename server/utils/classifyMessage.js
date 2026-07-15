// Keyword-based fallback classifier, used when no ANTHROPIC_API_KEY is set.
// Returns the same shape as the Claude classifier in aiController.

const DURATION_RE =
  /(?:(\d+)\s*(?:h|hr|hrs|hours?|sati?))?\s*(?:and\s*)?(?:(\d+)\s*(?:m|min|mins|minutes?))?/i;

function extractMinutes(text) {
  // "2h 30min", "1 hour and 20 minutes", "45 min", "2 hours"
  const match = text.match(/(\d+)\s*(?:h|hr|hrs|hours?)(?:\s*(?:and\s*)?(\d+)\s*(?:m|min|mins|minutes?))?|(\d+)\s*(?:m|min|mins|minutes?)/i);
  if (!match) return null;
  if (match[3]) return parseInt(match[3], 10);
  const hours = parseInt(match[1] || 0, 10);
  const mins = parseInt(match[2] || 0, 10);
  return hours * 60 + mins;
}

function extractTopic(text) {
  const topics = [
    "javascript", "typescript", "react", "express", "node", "mongodb", "html",
    "css", "python", "java", "c++", "sql", "git", "tailwind", "api", "backend",
    "frontend", "algorithms",
  ];
  const lower = text.toLowerCase();
  const found = topics.find((t) => lower.includes(t));
  if (!found) return "General";
  return found.charAt(0).toUpperCase() + found.slice(1);
}

export function classifyMessageWithKeywords(message) {
  const lower = message.toLowerCase();

  if (lower.startsWith("note:") || lower.includes("note:")) {
    const content = message.slice(lower.indexOf("note:") + 5).trim();
    return {
      type: "note",
      note: {
        title: content.length > 60 ? content.slice(0, 57) + "..." : content,
        content,
        topic: extractTopic(content),
        tags: [extractTopic(content).toLowerCase()],
      },
      reply: `Saved as a note under ${extractTopic(content)}.`,
    };
  }

  if (lower.startsWith("reflection:")) {
    const content = message.slice("reflection:".length).trim();
    return {
      type: "reflection",
      reflection: { content },
      reply: "Reflection saved. I'll keep it in mind for future suggestions.",
    };
  }

  if (lower.startsWith("habit:") || lower.includes("habit:")) {
    const content = message.slice(lower.indexOf("habit:") + 6).trim();
    const valueMatch = content.match(/(\d+)/);
    return {
      type: "habit_log",
      habitLog: {
        habitName: content,
        value: valueMatch ? parseInt(valueMatch[1], 10) : 1,
        note: content,
      },
      reply: `Habit saved: ${content}.`,
    };
  }

  const isStudy = lower.includes("study time") || lower.includes("i studied") || lower.includes("studied");
  const isWork = lower.includes("work time") || lower.includes("working time") || lower.includes("i worked") || lower.includes("worked on");

  if (isStudy || isWork) {
    const minutes = extractMinutes(message);
    if (minutes) {
      const topic = extractTopic(message);
      const type = isWork ? "work" : "study";
      return {
        type: "time_log",
        timeLog: { type, topic, description: message, durationMinutes: minutes },
        reply: `Logged ${Math.floor(minutes / 60)}h ${minutes % 60}min as ${type} time for ${topic}.`,
      };
    }
  }

  return {
    type: "chat",
    reply:
      "I couldn't reach the AI right now (is Ollama running?). " +
      "I can still log your time ('study time: 2h on React'), notes ('Note: ...'), and habits ('Habit: ...').",
  };
}
