import rateLimit from "express-rate-limit";

// express-rate-limit answers with plain text by default; keep the API's JSON shape.
const jsonHandler = (message) => (req, res) =>
  res.status(429).json({ status: "fail", message });

const base = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
};

// Broad backstop for the whole API surface.
export const apiLimiter = rateLimit({
  ...base,
  limit: 1000,
  handler: jsonHandler("Too many requests. Please slow down."),
});

// Brute-force guard. Successful logins don't count, so only wrong-password
// attempts burn the budget and normal users never hit it.
export const loginLimiter = rateLimit({
  ...base,
  limit: 10,
  skipSuccessfulRequests: true,
  handler: jsonHandler("Too many failed login attempts. Try again in 15 minutes."),
});

// Account-creation flood guard.
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: jsonHandler("Too many accounts created from this address. Try again later."),
});
