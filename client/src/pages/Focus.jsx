import { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import { Button, Input } from "../components/ui.jsx";
import { createTimeLog } from "../api/trackingApi.js";

const FOCUS_MIN = 25;
const SHORT_BREAK = 5;
const LONG_BREAK = 15;

export default function Focus() {
  const [mode, setMode] = useState("focus"); // focus | short | long
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_MIN * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [topic, setTopic] = useState("");
  const [saved, setSaved] = useState("");
  const intervalRef = useRef(null);

  const durations = { focus: FOCUS_MIN * 60, short: SHORT_BREAK * 60, long: LONG_BREAK * 60 };

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          handleComplete();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  async function handleComplete() {
    setRunning(false);
    if (mode === "focus") {
      const done = sessions + 1;
      setSessions(done);
      try {
        await createTimeLog({
          type: "focus",
          topic: topic || "Pomodoro",
          description: "Completed Pomodoro session",
          durationMinutes: FOCUS_MIN,
        });
        setSaved(`Session saved to your tracker (${FOCUS_MIN} min).`);
      } catch {
        setSaved("Session finished but could not be saved.");
      }
      const next = done % 4 === 0 ? "long" : "short";
      setMode(next);
      setSecondsLeft(durations[next]);
    } else {
      setMode("focus");
      setSecondsLeft(durations.focus);
    }
  }

  function switchMode(m) {
    setRunning(false);
    setMode(m);
    setSecondsLeft(durations[m]);
    setSaved("");
  }

  function reset() {
    setRunning(false);
    setSecondsLeft(durations[mode]);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const progress = 1 - secondsLeft / durations[mode];

  return (
    <div>
      <Navbar title="Focus Timer" subtitle="25 min focus · 5 min break · long break every 4 sessions" />
      <div className="flex flex-col items-center gap-6 p-6 pt-12">
        <div className="flex gap-2">
          {[
            ["focus", "Focus"],
            ["short", "Short break"],
            ["long", "Long break"],
          ].map(([m, label]) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`rounded-lg px-3 py-1.5 text-sm ${
                mode === m ? "bg-accent/15 font-medium text-accent2" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative flex h-64 w-64 items-center justify-center">
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#1f2937" strokeWidth="6" />
            <circle
              cx="50" cy="50" r="45" fill="none"
              stroke={mode === "focus" ? "#6366f1" : "#199e70"}
              strokeWidth="6" strokeLinecap="round"
              strokeDasharray={`${progress * 283} 283`}
            />
          </svg>
          <div className="text-center">
            <p className="text-5xl font-semibold tabular-nums">{mm}:{ss}</p>
            <p className="mt-1 text-sm text-muted">{sessions} sessions today</p>
          </div>
        </div>

        <div className="w-full max-w-xs">
          <Input label="What are you focusing on? (saved as topic)" value={topic}
            onChange={(e) => setTopic(e.target.value)} placeholder="React project" />
        </div>

        <div className="flex gap-3">
          <Button onClick={() => setRunning(!running)} className="w-32">
            <span className="flex items-center justify-center gap-2">
              {running ? <Pause size={16} /> : <Play size={16} />}
              {running ? "Pause" : "Start"}
            </span>
          </Button>
          <Button variant="ghost" onClick={reset}>
            <RotateCcw size={16} />
          </Button>
        </div>

        {saved && <p className="text-sm text-emerald-400">{saved}</p>}
      </div>
    </div>
  );
}
