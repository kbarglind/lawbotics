/**
 * Interprets Gemini's reply to the "is this a legal document?" check.
 *
 * Returns "no" only when the reply's first word is exactly "no", so replies
 * such as "Yes, this is a non-disclosure agreement." or "Unknown" are never
 * treated as a rejection. Anything that is not a clear yes or no is "unclear",
 * and callers should keep the document in that case.
 */
export function parseLegalCheckAnswer(text: string): "yes" | "no" | "unclear" {
  const firstWord = text
    .trim()
    .toLowerCase()
    .replace(/^[^a-z]+/, "")
    .split(/[^a-z]+/)[0];
  if (firstWord === "yes") return "yes";
  if (firstWord === "no") return "no";
  return "unclear";
}
