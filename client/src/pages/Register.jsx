import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { registerUser } from "../api/authApi.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Button, Input } from "../components/ui.jsx";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await registerUser(form);
      loginSuccess(data);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-edge bg-card p-6">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/20 text-accent2">
            <Sparkles size={22} />
          </div>
          <h1 className="text-lg font-semibold">Create your account</h1>
          <p className="text-sm text-muted">Track your programming journey with AI</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input label="Name" value={form.name} onChange={set("name")} required />
          <Input label="Email" type="email" value={form.email} onChange={set("email")} required />
          <Input
            label="Password (min 6 characters)"
            type="password"
            value={form.password}
            onChange={set("password")}
            minLength={6}
            required
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "Creating..." : "Register"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="text-accent2 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
