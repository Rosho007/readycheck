// "within 72 hours", "in 72 hrs", "within 3 days" -> hours
function extractDeadlineHours(text) {
  const hours = text.match(/(?:within|in|next)\s+(\d+)\s*(?:hours?|hrs?)\b/i);
  if (hours) return Number(hours[1]);

  const days = text.match(/(?:within|in|next)\s+(\d+)\s*days?\b/i);
  if (days) return Number(days[1]) * 24;

  return null;
}