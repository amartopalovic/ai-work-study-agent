import mongoose from "mongoose";

const timeLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["study", "work", "practice", "project", "debugging", "reading", "focus"],
      required: true,
    },
    topic: { type: String, default: "General", trim: true },
    description: { type: String, default: "" },
    durationMinutes: { type: Number, required: true, min: 1 },
    startTime: { type: Date },
    endTime: { type: Date },
    date: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("TimeLog", timeLogSchema);
