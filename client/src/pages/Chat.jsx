import { useEffect, useRef, useState } from "react";
import { Send, Bot, User } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import { Badge } from "../components/ui.jsx";
import { sendMessage } from "../api/aiApi.js";

const TYPE_LABEL = {
  note: ["Note saved", "green"],
  time_log: ["Time logged", "accent"],
  habit_log: ["Habit logged", "yellow"],
  reflection: ["Reflection saved", "green"],
  chat: null,
};

const SUGGESTIONS = [
  "I studied React for 2 hours today",
  "Note: async functions always return promises",
  "Habit: solved 5 coding exercises",
  "Explain Express middleware",
];

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      role: "agent",
      text: "Hi! Tell me what you studied, save a note, log a habit, or ask me any programming question.",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function submit(text) {
    const message = (text ?? input).trim();
    if (!message || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: message }]);
    setBusy(true);
    try {
      const data = await sendMessage(message);
      setMessages((m) => [...m, { role: "agent", text: data.reply, type: data.type }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "agent", text: err.response?.data?.message || "Something went wrong. Try again." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <Navbar title="AI Agent" subtitle="Chat, log time, save notes and habits — all in one place" />
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "agent" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent2">
                <Bot size={16} />
              </div>
            )}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                m.role === "user" ? "bg-accent text-white" : "border border-edge bg-card"
              }`}
            >
              {m.type && TYPE_LABEL[m.type] && (
                <div className="mb-1">
                  <Badge color={TYPE_LABEL[m.type][1]}>{TYPE_LABEL[m.type][0]}</Badge>
                </div>
              )}
              {m.text}
            </div>
            {m.role === "user" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card2 text-muted">
                <User size={16} />
              </div>
            )}
          </div>
        ))}
        {busy && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent2">
              <Bot size={16} />
            </div>
            <div className="rounded-2xl border border-edge bg-card px-4 py-2.5 text-sm text-muted">
              Thinking…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-edge p-4">
        <div className="mb-2 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => submit(s)}
              className="rounded-full border border-edge bg-card px-3 py-1 text-xs text-muted hover:text-ink"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Try: "This is study time: 1h 45min of MongoDB aggregation"'
            className="flex-1 rounded-xl border border-edge bg-card px-4 py-3 text-sm outline-none placeholder:text-muted/60 focus:border-accent"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="rounded-xl bg-accent px-4 text-white transition-colors hover:bg-accent2 disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
