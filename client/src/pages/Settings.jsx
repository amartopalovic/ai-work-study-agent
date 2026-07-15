import { useEffect, useState } from "react";
import { BookOpen, Trash2 } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import { Button, Input, Textarea, LoadingSpinner } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { updateMe } from "../api/authApi.js";
import { getReflections, createReflection, deleteReflection } from "../api/reflectionsApi.js";

export default function Settings() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [github, setGithub] = useState(user?.githubUsername || "");
  const [saveMsg, setSaveMsg] = useState("");
  const [reflections, setReflections] = useState([]);
  const [reflectionText, setReflectionText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReflections()
      .then((d) => setReflections(d.reflections))
      .finally(() => setLoading(false));
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    const data = await updateMe({ name, githubUsername: github });
    setUser(data.user);
    setSaveMsg("Saved.");
    setTimeout(() => setSaveMsg(""), 2000);
  }

  async function addReflection(e) {
    e.preventDefault();
    if (!reflectionText.trim()) return;
    await createReflection({ content: reflectionText.trim() });
    setReflectionText("");
    const d = await getReflections();
    setReflections(d.reflections);
  }

  async function removeReflection(id) {
    await deleteReflection(id);
    setReflections((r) => r.filter((x) => x._id !== id));
  }

  return (
    <div>
      <Navbar title="Settings" subtitle="Profile and daily reflections" />
      <div className="grid gap-4 p-6 lg:grid-cols-2">
        <div className="rounded-xl border border-edge bg-card p-4">
          <h3 className="mb-3 text-sm font-semibold">Profile</h3>
          <form onSubmit={saveProfile} className="space-y-3">
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email" value={user?.email || ""} disabled className="opacity-60" />
            <Input label="GitHub username (optional)" value={github}
              onChange={(e) => setGithub(e.target.value)} placeholder="octocat" />
            <div className="flex items-center gap-3">
              <Button type="submit">Save changes</Button>
              {saveMsg && <span className="text-sm text-emerald-400">{saveMsg}</span>}
            </div>
          </form>
          <div className="mt-4 rounded-lg bg-card2 p-3 text-xs text-muted">
            <p className="mb-1 font-medium text-ink">AI status</p>
            <p>
              The AI runs locally and free via Ollama (model set in <code>server/.env</code>). If
              chat says it can't reach the AI, make sure the Ollama app is running. You can switch
              providers with <code>AI_PROVIDER</code> in <code>server/.env</code>.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-edge bg-card p-4">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <BookOpen size={15} /> Daily reflection
          </h3>
          <p className="mb-3 text-xs text-muted">
            Write how today went. Reflections feed into your AI weekly report.
          </p>
          <form onSubmit={addReflection} className="mb-4 space-y-2">
            <Textarea rows={3} value={reflectionText} onChange={(e) => setReflectionText(e.target.value)}
              placeholder="Today I had problems with async/await and error handling..." />
            <Button type="submit">Save reflection</Button>
          </form>
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {reflections.map((r) => (
                <div key={r._id} className="flex items-start justify-between gap-2 rounded-lg bg-card2 p-3">
                  <div>
                    <p className="text-xs text-muted">{new Date(r.date).toLocaleDateString()}</p>
                    <p className="text-sm">{r.content}</p>
                  </div>
                  <button onClick={() => removeReflection(r._id)} className="text-muted hover:text-red-400">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {reflections.length === 0 && (
                <p className="py-4 text-center text-sm text-muted">No reflections yet.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
