import { useEffect, useState } from "react";
import { Plus, Trash2, Timer } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import DataTable from "../components/DataTable.jsx";
import Modal from "../components/Modal.jsx";
import { Button, Input, Select, Textarea, Badge, LoadingSpinner, EmptyState } from "../components/ui.jsx";
import { getTimeLogs, createTimeLog, deleteTimeLog } from "../api/trackingApi.js";
import { formatDuration } from "../utils/formatDuration.js";

const TYPES = ["study", "work", "practice", "project", "debugging", "reading"];
const TYPE_COLORS = { study: "accent", work: "green", practice: "yellow", project: "accent", debugging: "yellow", reading: "gray", focus: "gray" };

export default function Tracking() {
  const [logs, setLogs] = useState([]);
  const [totalMinutes, setTotalMinutes] = useState(0);
  const [period, setPeriod] = useState("week");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: "study", topic: "", description: "", hours: 0, minutes: 30 });

  async function load(p = period) {
    setLoading(true);
    const data = await getTimeLogs(p === "all" ? {} : { period: p });
    setLogs(data.timeLogs);
    setTotalMinutes(data.totalMinutes);
    setLoading(false);
  }

  useEffect(() => {
    load(period);
  }, [period]);

  async function handleCreate(e) {
    e.preventDefault();
    const durationMinutes = Number(form.hours) * 60 + Number(form.minutes);
    if (durationMinutes < 1) return;
    await createTimeLog({
      type: form.type,
      topic: form.topic || "General",
      description: form.description,
      durationMinutes,
    });
    setOpen(false);
    setForm({ type: "study", topic: "", description: "", hours: 0, minutes: 30 });
    load();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this time log?")) return;
    await deleteTimeLog(id);
    load();
  }

  return (
    <div>
      <Navbar title="Study / Work Tracker" subtitle={`Total for period: ${formatDuration(totalMinutes)}`}>
        <Button onClick={() => setOpen(true)}>
          <span className="flex items-center gap-1.5"><Plus size={16} /> Add time</span>
        </Button>
      </Navbar>

      <div className="space-y-4 p-6">
        <div className="flex gap-2">
          {["today", "week", "month", "all"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg px-3 py-1.5 text-sm capitalize ${
                period === p ? "bg-accent/15 font-medium text-accent2" : "text-muted hover:text-ink"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : logs.length === 0 ? (
          <EmptyState icon={Timer} title="No time logged in this period"
            hint='Add time manually or tell the AI Agent: "I studied JavaScript from 10:00 to 12:30".' />
        ) : (
          <DataTable
            columns={["Date", "Type", "Topic", "Description", "Duration", ""]}
            rows={logs}
            renderRow={(l) => (
              <tr key={l._id} className="hover:bg-card2/50">
                <td className="px-4 py-3 text-muted">{new Date(l.date).toLocaleDateString()}</td>
                <td className="px-4 py-3"><Badge color={TYPE_COLORS[l.type] || "gray"}>{l.type}</Badge></td>
                <td className="px-4 py-3">{l.topic}</td>
                <td className="max-w-xs truncate px-4 py-3 text-muted">{l.description}</td>
                <td className="px-4 py-3 font-medium">{formatDuration(l.durationMinutes)}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => handleDelete(l._id)} className="text-muted hover:text-red-400">
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            )}
          />
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add time log">
        <form onSubmit={handleCreate} className="space-y-3">
          <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Select>
          <Input label="Topic (e.g. React, MongoDB)" value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="General" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Hours" type="number" min="0" max="24" value={form.hours}
              onChange={(e) => setForm({ ...form, hours: e.target.value })} />
            <Input label="Minutes" type="number" min="0" max="59" value={form.minutes}
              onChange={(e) => setForm({ ...form, minutes: e.target.value })} />
          </div>
          <Textarea label="Description (optional)" rows={2} value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Button type="submit" className="w-full">Save</Button>
        </form>
      </Modal>
    </div>
  );
}
