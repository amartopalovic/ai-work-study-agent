import mongoose from "mongoose";

const habitSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, default: "Programming" },
    targetPerDay: { type: Number, default: 1, min: 1 },
    unit: { type: String, default: "times" },
  },
  { timestamps: true }
);

export default mongoose.model("Habit", habitSchema);
