import dotenv from "dotenv";
dotenv.config();

const { default: app } = await import("./app.js");
const { connectDB } = await import("./config/db.js");
const { activeProvider } = await import("./utils/aiProvider.js");

const PORT = process.env.PORT || 5000;

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    const provider = activeProvider();
    console.log(
      provider === "none"
        ? "AI: disabled (keyword classification fallback active)"
        : `AI provider: ${provider}${provider === "ollama" ? ` (${process.env.OLLAMA_MODEL || "llama3.2"} @ ${process.env.OLLAMA_URL || "http://localhost:11434"})` : ""}`
    );
  });
} catch (err) {
  console.error("Failed to start server:", err.message);
  process.exit(1);
}
