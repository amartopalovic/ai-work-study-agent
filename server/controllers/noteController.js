import Note from "../models/noteModel.js";
import { catchAsync } from "../utils/catchAsync.js";
import { safeRegex } from "../utils/escapeRegex.js";

export const createNote = catchAsync(async (req, res) => {
  const { title, content, topic, tags, date } = req.body;
  const note = await Note.create({
    user: req.user._id,
    title,
    content,
    topic,
    tags,
    date: date || Date.now(),
  });
  res.status(201).json({ status: "success", note });
});

export const getNotes = catchAsync(async (req, res) => {
  const filter = { user: req.user._id };
  const { search, topic, tag } = req.query;
  if (topic) filter.topic = safeRegex(topic);
  if (tag) filter.tags = String(tag).toLowerCase();
  if (search) {
    filter.$or = [
      { title: safeRegex(search) },
      { content: safeRegex(search) },
    ];
  }
  const notes = await Note.find(filter).sort("-date").limit(500);
  res.json({ status: "success", results: notes.length, notes });
});

export const getNote = catchAsync(async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
  if (!note) return res.status(404).json({ status: "fail", message: "Note not found." });
  res.json({ status: "success", note });
});

const UPDATABLE_FIELDS = ["title", "content", "topic", "tags", "date"];

export const updateNote = catchAsync(async (req, res) => {
  const updates = {};
  for (const key of UPDATABLE_FIELDS) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!note) return res.status(404).json({ status: "fail", message: "Note not found." });
  res.json({ status: "success", note });
});

export const deleteNote = catchAsync(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!note) return res.status(404).json({ status: "fail", message: "Note not found." });
  res.status(204).send();
});
