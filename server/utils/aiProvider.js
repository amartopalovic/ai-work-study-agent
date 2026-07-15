// Unified AI provider. Set AI_PROVIDER in .env:
//   "ollama" (default) — free local model via Ollama (http://localhost:11434)
//   "claude"           — Anthropic Claude API (needs ANTHROPIC_API_KEY)
//   "none"             — disable AI; keyword classifier only
import Anthropic from "@anthropic-ai/sdk";

const OLLAMA_URL = () => process.env.OLLAMA_URL || "http://localhost:11434";
const OLLAMA_MODEL = () => process.env.OLLAMA_MODEL || "llama3.2";
const CLAUDE_MODEL = () => process.env.ANTHROPIC_MODEL || "claude-opus-4-8";

export function activeProvider() {
  const configured = (process.env.AI_PROVIDER || "ollama").toLowerCase();
  if (configured === "claude") return process.env.ANTHROPIC_API_KEY ? "claude" : "none";
  if (configured === "none") return "none";
  return "ollama";
}

async function ollamaChat({ system, prompt, schema }) {
  const body = {
    model: OLLAMA_MODEL(),
    stream: false,
    messages: [
      { role: "system", content: system },
      { role: "user", content: prompt },
    ],
  };
  if (schema) body.format = schema; // Ollama structured outputs (JSON schema)

  const res = await fetch(`${OLLAMA_URL()}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000), // local models can be slow on first load
  });
  if (!res.ok) throw new Error(`Ollama error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.message?.content ?? "";
}

async function claudeChat({ system, prompt, schema, maxTokens = 4096 }) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const params = {
    model: CLAUDE_MODEL(),
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: prompt }],
  };
  if (schema) params.output_config = { format: { type: "json_schema", schema } };
  const response = await client.messages.create(params);
  if (response.stop_reason === "refusal") throw new Error("Request refused by safety filters.");
  return response.content.find((b) => b.type === "text")?.text ?? "";
}

// Returns a parsed object matching `schema`, or throws.
export async function aiJSON({ system, prompt, schema }) {
  const provider = activeProvider();
  if (provider === "none") throw new Error("AI disabled");
  const text =
    provider === "claude"
      ? await claudeChat({ system, prompt, schema, maxTokens: 8192 })
      : await ollamaChat({ system, prompt, schema });
  return JSON.parse(text);
}

// Returns plain text, or throws.
export async function aiText({ system, prompt, maxTokens = 2048 }) {
  const provider = activeProvider();
  if (provider === "none") throw new Error("AI disabled");
  return provider === "claude"
    ? claudeChat({ system, prompt, maxTokens })
    : ollamaChat({ system, prompt });
}
