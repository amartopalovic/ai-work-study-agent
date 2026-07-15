import Reflection from "../models/reflectionModel.js";
import { catchAsync } from "../utils/catchAsync.js";

export const createReflection = catchAsync(async (req, res) => {
  const reflection = await Reflection.create({
    user: req.user._id,
    content: req.body.content,
    date: req.body.date || Date.now(),
  });
  res.status(201).json({ status: "success", reflection });
});

export const getReflections = catchAsync(async (req, res) => {
  const reflections = await Reflection.find({ user: req.user._id }).sort("-date").limit(100);
  res.json({ status: "success", results: reflections.length, reflections });
});

export const deleteReflection = catchAsync(async (req, res) => {
  const r = await Reflection.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!r) return res.status(404).json({ status: "fail", message: "Reflection not found." });
  res.status(204).send();
});
