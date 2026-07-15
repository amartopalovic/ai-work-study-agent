import { useEffect, useState } from "react";
import { Plus, Trash2, Target, Map, Sparkles } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Modal from "../components/Modal.jsx";
import { Button, Input, Textarea, Badge, LoadingSpinner, EmptyState } from "../components/ui.jsx";
import { getGoals, createGoal, updateGoal, deleteGoal } from "../api/goalsApi.js";
import { generateRoadmap } from "../api/aiApi.js";
import { formatDuration } from "../utils/formatDuration.js";

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [roadmapOpen, setRoadmapOpen] = useState(false);
  const [roadmapGoal, setRoadmapGoal] = useState("");
  const [roadmap, setRoadmap] = useState(null);
  const [roadmapBusy, setRoadmapBusy] = useState(false);
  const [roadmapError, setRoadmapError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", category: "", targetHours: 20, deadline: "" });

  async function load() {
    const data = await getGoals();
    setGoals(data.goals);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await createGoal({
      ...form,
      targetHours: Number(form.targetHours),
      deadline: form.deadline || undefined,
      category: form.category || "Learning",
    });
    setOpen(false);
    setForm({ title: "", description: "", category: "", targetHours: 20, deadline: "" });
    load();
  }

  async function handleStatus(goal, status) {
    await updateGoal(goal._id, { status });
    load();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this goal?")) return;
    await deleteGoal(id);
    load();
  }

  async function handleRoadmap(e) {
    e.preventDefault();
    setRoadmapBusy(true);
    setRoadmapError("");
    setRoadmap(null);
    try {
      const data = await generateRoadmap(roadmapGoal);
      setRoadmap(data.roadmap);
    } catch (err) {
      setRoadmapError(err.response?.data?.message || "Could not generate a roadmap.");
    } finally {
      setRoadmapBusy(false);
    }
  }

  return (
    <div>
      <Navbar title="Goals" subtitle="Time you log on a matching topic counts toward your goals">
        <Button variant="ghost" onClick={() => setRoadmapOpen(true)}>
          <span className="flex items-center gap-1.5"><Map size={16} /> AI Roadmap</span>
        </Button>
        <Button onClick={() => setOpen(true)}>
          <span className="flex items-center gap-1.5"><Plus size={16} /> New goal</span>
        </Button>
      </Navbar>

      <div className="p-6">
        {loading ? (
          <LoadingSpinner />
        ) : goals.length === 0 ? (
          <EmptyState icon={Target} title="No goals yet"
            hint='Try "Study 100 hours of backend" or "Finish React project". Set the category to a topic you log time on.' />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {goals.map((g) => {
              const targetMin = g.targetHours * 60;
              const pct = targetMin ? Math.min(100, (g.currentMinutes / targetMin) * 100) : 0;
              return (
                <div key={g._id} className="rounded-xl border border-edge bg-card p-4">
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">{g.title}</h3>
                      <p className="text-xs text-muted">{g.description}</p>
                    </div>
                    <button onClick={() => handleDelete(g._id)} className="text-muted hover:text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="mb-2 mt-3 h-2 overflow-hidden rounded-full bg-card2">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted">
                      {formatDuration(g.currentMinutes)} of {g.targetHours}h ({Math.round(pct)}%)
                    </p>
                    <div className="flex items-center gap-2">
                      <Badge color={g.status === "completed" ? "green" : g.status === "paused" ? "gray" : "accent"}>
                        {g.status}
                      </Badge>
                      <Badge color="gray">{g.category}</Badge>
                      {g.deadline && (
                        <span className="text-xs text-muted">by {new Date(g.deadline).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    {g.status !== "completed" && (
                      <button onClick={() => handleStatus(g, "completed")} className="text-xs text-emerald-400 hover:underline">
                        Mark completed
                      </button>
                    )}
                    {g.status === "active" && (
                      <button onClick={() => handleStatus(g, "paused")} className="text-xs text-muted hover:underline">
                        Pause
                      </button>
                    )}
                    {g.status !== "active" && (
                      <button onClick={() => handleStatus(g, "active")} className="text-xs text-accent2 hover:underline">
                        Reactivate
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New goal">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Learn Express.js" required />
          <Textarea label="Description" rows={2} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Category / topic" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Express" />
            <Input label="Target hours" type="number" min="1" value={form.targetHours}
              onChange={(e) => setForm({ ...form, targetHours: e.target.value })} />
            <Input label="Deadline" type="date" value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </div>
          <Button type="submit" className="w-full">Create goal</Button>
        </form>
      </Modal>

      <Modal open={roadmapOpen} onClose={() => setRoadmapOpen(false)} title="AI learning roadmap">
        <form onSubmit={handleRoadmap} className="mb-4 flex gap-2">
          <input
            value={roadmapGoal}
            onChange={(e) => setRoadmapGoal(e.target.value)}
            placeholder="I want to become a backend developer"
            className="flex-1 rounded-lg border border-edge bg-card2 px-3 py-2 text-sm outline-none focus:border-accent"
            required
          />
          <Button type="submit" disabled={roadmapBusy}>
            <span className="flex items-center gap-1.5">
              <Sparkles size={14} /> {roadmapBusy ? "Thinking..." : "Generate"}
            </span>
          </Button>
        </form>
        {roadmapError && <p className="text-sm text-red-400">{roadmapError}</p>}
        {roadmap && (
          <div className="space-y-3">
            {roadmap.weeks.map((w) => (
              <div key={w.week} className="rounded-lg border border-edge bg-card2 p-3">
                <p className="text-sm font-semibold">
                  Week {w.week}: {w.title}
                </p>
                <p className="mb-1 text-xs text-accent2">{w.focus}</p>
                <ul className="list-inside list-disc space-y-0.5 text-xs text-muted">
                  {w.tasks.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="text-xs text-muted">{roadmap.advice}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
