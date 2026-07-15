import { useEffect, useState } from "react";
import { Plus, Trash2, Repeat, Check } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Modal from "../components/Modal.jsx";
import { Button, Input, LoadingSpinner, EmptyState } from "../components/ui.jsx";
import { getHabits, createHabit, logHabit, deleteHabit } from "../api/habitsApi.js";

export default function Habits() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Programming", targetPerDay: 1, unit: "times" });

  async function load() {
    const data = await getHabits();
    setHabits(data.habits);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    await createHabit({ ...form, targetPerDay: Number(form.targetPerDay) });
    setOpen(false);
    setForm({ name: "", category: "Programming", targetPerDay: 1, unit: "times" });
    load();
  }

  async function handleLog(habit) {
    await logHabit({ habitId: habit._id, value: 1 });
    load();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this habit and all its history?")) return;
    await deleteHabit(id);
    load();
  }

  return (
    <div>
      <Navbar title="Habits" subtitle="Small daily wins add up">
        <Button onClick={() => setOpen(true)}>
          <span className="flex items-center gap-1.5"><Plus size={16} /> New habit</span>
        </Button>
      </Navbar>

      <div className="p-6">
        {loading ? (
          <LoadingSpinner />
        ) : habits.length === 0 ? (
          <EmptyState icon={Repeat} title="No habits yet"
            hint='Create habits like "Solve 5 coding exercises" or log them via chat: "Habit: solved 5 exercises today".' />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {habits.map((h) => {
              const pct = Math.min(100, (h.todayValue / h.targetPerDay) * 100);
              return (
                <div key={h._id} className="rounded-xl border border-edge bg-card p-4">
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">{h.name}</h3>
                      <p className="text-xs text-muted">{h.category}</p>
                    </div>
                    <button onClick={() => handleDelete(h._id)} className="text-muted hover:text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="mb-2 mt-3 h-2 overflow-hidden rounded-full bg-card2">
                    <div
                      className={`h-full rounded-full transition-all ${h.completedToday ? "bg-emerald-500" : "bg-accent"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted">
                      {h.todayValue} / {h.targetPerDay} {h.unit} today
                    </p>
                    <button
                      onClick={() => handleLog(h)}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        h.completedToday
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-accent text-white hover:bg-accent2"
                      }`}
                    >
                      <Check size={13} /> {h.completedToday ? "Done" : "+1"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="New habit">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Solve coding exercises" required />
          <Input label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Target per day" type="number" min="1" value={form.targetPerDay}
              onChange={(e) => setForm({ ...form, targetPerDay: e.target.value })} />
            <Input label="Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="exercises" />
          </div>
          <Button type="submit" className="w-full">Create habit</Button>
        </form>
      </Modal>
    </div>
  );
}
