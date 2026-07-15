import mongoose from "mongoose";

const habitLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    habit: { type: mongoose.Schema.Types.ObjectId, ref: "Habit", required: true },
    value: { type: Number, default: 1, min: 0 },
    note: { type: String, default: "" },
    date: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("HabitLog", habitLogSchema);
