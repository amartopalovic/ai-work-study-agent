import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, StickyNote, Search, Printer } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Modal from "../components/Modal.jsx";
import { Button, Input, Textarea, Badge, LoadingSpinner, EmptyState } from "../components/ui.jsx";
import { getNotes, createNote, updateNote, deleteNote } from "../api/notesApi.js";

const emptyForm = { title: "", content: "", topic: "", tags: "" };

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function load(q = search) {
    setLoading(true);
    const data = await getNotes(q ? { search: q } : {});
    setNotes(data.notes);
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(note) {
    setEditing(note);
    setForm({ title: note.title, content: note.content, topic: note.topic, tags: note.tags.join(", ") });
    setOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      title: form.title,
      content: form.content,
      topic: form.topic || "General",
      tags: form.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
    };
    if (editing) await updateNote(editing._id, payload);
    else await createNote(payload);
    setOpen(false);
    load();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this note?")) return;
    await deleteNote(id);
    load();
  }

  return (
    <div>
      <Navbar title="Notes" subtitle={`${notes.length} saved`}>
        <Button variant="ghost" onClick={() => window.print()} title="Print / export as PDF">
          <span className="flex items-center gap-1.5"><Printer size={16} /> Export</span>
        </Button>
        <Button onClick={openCreate}>
          <span className="flex items-center gap-1.5"><Plus size={16} /> New note</span>
        </Button>
      </Navbar>

      <div className="space-y-4 p-6">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full rounded-lg border border-edge bg-card py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted/60 focus:border-accent"
          />
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : notes.length === 0 ? (
          <EmptyState icon={StickyNote} title="No notes yet"
            hint='Create one here or tell the AI Agent: "Note: In Express, middleware runs before the route handler."' />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {notes.map((n) => (
              <div key={n._id} className="flex flex-col rounded-xl border border-edge bg-card p-4">
                <div className="mb-1 flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold">{n.title}</h3>
                  <div className="flex shrink-0 gap-2">
                    <button onClick={() => openEdit(n)} className="text-muted hover:text-ink"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(n._id)} className="text-muted hover:text-red-400"><Trash2 size={14} /></button>
                  </div>
                </div>
                <p className="mb-3 flex-1 whitespace-pre-wrap text-sm text-muted">{n.content}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge>{n.topic}</Badge>
                  {n.tags.map((t) => (
                    <Badge key={t} color="gray">#{t}</Badge>
                  ))}
                  <span className="ml-auto text-xs text-muted">{new Date(n.date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit note" : "New note"}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Textarea label="Content" rows={5} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="JavaScript" />
            <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="async, promises" />
          </div>
          <Button type="submit" className="w-full">{editing ? "Save changes" : "Create note"}</Button>
        </form>
      </Modal>
    </div>
  );
}
