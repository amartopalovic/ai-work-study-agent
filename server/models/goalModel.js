import mongoose from "mongoose";

const goalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, default: "Learning" },
    targetHours: { type: Number, default: 10, min: 0 },
    currentMinutes: { type: Number, default: 0, min: 0 },
    deadline: { type: Date },
    status: { type: String, enum: ["active", "completed", "paused"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Goal", goalSchema);
