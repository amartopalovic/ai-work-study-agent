import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ status: "fail", message: "Not logged in. Please log in." });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ status: "fail", message: "User no longer exists." });
    }
    if (decoded.tv !== user.tokenVersion) {
      return res
        .status(401)
        .json({ status: "fail", message: "Session ended. Please log in again." });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ status: "fail", message: "Invalid or expired token." });
  }
}
