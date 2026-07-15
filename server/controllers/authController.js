import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import { catchAsync } from "../utils/catchAsync.js";

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });
}

function sendUser(res, statusCode, user) {
  const token = signToken(user._id);
  res.status(statusCode).json({
    status: "success",
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      githubUsername: user.githubUsername,
      theme: user.theme,
    },
  });
}

export const register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;
  const user = await User.create({ name, email, password });
  sendUser(res, 201, user);
});

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ status: "fail", message: "Provide email and password." });
  }
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ status: "fail", message: "Incorrect email or password." });
  }
  sendUser(res, 200, user);
});

export const getMe = catchAsync(async (req, res) => {
  res.json({
    status: "success",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      githubUsername: req.user.githubUsername,
      theme: req.user.theme,
    },
  });
});

export const updateMe = catchAsync(async (req, res) => {
  const allowed = ["name", "githubUsername", "theme"];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  res.json({
    status: "success",
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      githubUsername: user.githubUsername,
      theme: user.theme,
    },
  });
});
