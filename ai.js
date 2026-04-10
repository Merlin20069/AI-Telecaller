const axios = require("axios");

async function getAIReply(userInput, history) {
  const prompt = `
You are a friendly human-like sales agent from Vedaspark.

Course: Python
Price: ₹1999

Conversation:
${JSON.stringify(history)}

User said: "${userInput}"

Respond naturally, short, persuasive, and human-like.
`;

  const response = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model: "openai/gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }]
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  return response.data.choices[0].message.content;
}

module.exports = { getAIReply };