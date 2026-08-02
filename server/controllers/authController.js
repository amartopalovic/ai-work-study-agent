import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/userModel.js";
import { catchAsync } from "../utils/catchAsync.js";

// Fixed bcrypt hash with no known plaintext, compared against when the email
// isn't found so unknown-email and wrong-password requests take the same
// time — otherwise the missing bcrypt.compare() on a short-circuited `!user`
// makes login response time leak which emails are registered.
const DUMMY_HASH = "$2a$10$CwTycUXWue0Thq9StjUM0uJ8IdVXXNZC2NrKfhTPI9GLZ4x4ZHUYq";

function signToken(user) {
  return jwt.sign({ id: user._id, tv: user.tokenVersion }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Credentials must be strings — an object like {"$ne": null} should never reach
// the query layer or bcrypt.
function invalidCredentialInput(email, password) {
  return typeof email !== "string" || typeof password !== "string" || !email.trim() || !password;
}

function sendUser(res, statusCode, user) {
  const token = signToken(user);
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
  if (typeof name !== "string" || !name.trim() || invalidCredentialInput(email, password)) {
    return res
      .status(400)
      .json({ status: "fail", message: "Provide a name, email and password." });
  }
  const user = await User.create({ name, email, password });
  sendUser(res, 201, user);
});

export const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  if (invalidCredentialInput(email, password)) {
    return res.status(400).json({ status: "fail", message: "Provide email and password." });
  }
  const user = await User.findOne({ email }).select("+password");
  const passwordMatches = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);
  if (!user || !passwordMatches) {
    return res.status(401).json({ status: "fail", message: "Incorrect email or password." });
  }
  sendUser(res, 200, user);
});

// Stateless JWTs can't be "deleted", so revoke by bumping the user's token
// version — every token carrying the old value stops verifying immediately.
// This signs the account out everywhere, which is the safe default.
export const logout = catchAsync(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
  res.status(204).send();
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
