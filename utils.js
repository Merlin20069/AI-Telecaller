function detectIntent(text) {
  text = text.toLowerCase();

  if (text.includes("not interested")) return "rejected";
  if (text.includes("later")) return "follow-up";
  if (text.includes("price") || text.includes("details")) return "interested";

  return "neutral";
}

function updateScore(score, intent) {
  if (intent === "interested") score += 10;
  if (intent === "follow-up") score += 5;
  if (intent === "rejected") score -= 20;

  return Math.max(0, Math.min(100, score));
}

module.exports = { detectIntent, updateScore };