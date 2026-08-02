// User-supplied search terms are interpolated into RegExp objects for Mongo
// queries. Without escaping, a crafted pattern like "(a+)+$" can pin the CPU
// (ReDoS), and stray metacharacters silently corrupt ordinary searches.
const MAX_PATTERN_LENGTH = 100;

export function escapeRegex(input, maxLength = MAX_PATTERN_LENGTH) {
  return String(input ?? "")
    .slice(0, maxLength)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Convenience wrapper for the common "contains, case-insensitive" filter.
export function safeRegex(input, flags = "i") {
  return new RegExp(escapeRegex(input), flags);
}
