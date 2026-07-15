export function notFound(req, res) {
  res.status(404).json({ status: "fail", message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  let status = err.statusCode || 500;
  let message = err.message || "Something went wrong";

  if (err.code === 11000) {
    status = 400;
    message = "That email is already registered.";
  }
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(". ");
  }
  if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID format.";
  }

  res.status(status).json({ status: status >= 500 ? "error" : "fail", message });
}
