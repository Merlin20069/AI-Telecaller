const axios = require("axios");
const { getCoursesByField, getCheapestCourse, getMidRangeCourses } = require("./courses-data");

// Few-shot prompting examples for better AI responses
const FEW_SHOT_EXAMPLES = `
Example 1: User interested - Offer more details and close
Example 2: Price concern - Offer discounts and EMI
Example 3: Questions - Explain benefits and ROI
Example 4: Hesitation - Address concerns and create urgency
Example 5: Discounts - Provide offers and incentives
Example 6: Need time - Create urgency and follow-up
`;

async function getAIReply(userInput, history, userInterest, userName) {
  const courses = getCoursesByField(userInterest);
  const cheapestCourse = getCheapestCourse(userInterest);
  const midRangeCourses = getMidRangeCourses(userInterest);

  // Build conversation history
  let conversationHistory = "";
  history.forEach(msg => {
    conversationHistory += `${msg.role === 'user' ? 'User' : 'Agent'}: "${msg.text}"\n`;
  });

  const prompt = `You are an expert sales agent named "Alex" from Vedaspark Education, a premium online learning platform. You're calling ${userName} who expressed interest in ${userInterest} courses.

YOUR PERSONALITY:
- Warm, friendly, and conversational (like talking to a friend)
- Enthusiastic but not pushy
- Empathetic and understanding
- Solution-oriented and helpful
- Professional yet personable

YOUR GOAL:
Persuade ${userName} to enroll in a ${userInterest} course by highlighting value, addressing objections, and creating urgency.

AVAILABLE COURSES FOR ${userInterest}:
${courses.map((c, i) => `${i + 1}. ${c.name} - ${c.duration} weeks - ₹${c.cost.toLocaleString('en-IN')}`).join('\n')}

CHEAPEST OPTION: ${cheapestCourse ? `${cheapestCourse.duration} weeks for ₹${cheapestCourse.cost.toLocaleString('en-IN')}` : 'N/A'}

SALES STRATEGIES:
- Price objection: Offer cheaper alternatives, EMI, discounts
- Value: Emphasize ROI, job placement, certification
- Urgency: Limited seats, batch starting soon
- Risk reversal: Money-back guarantee

HANDLING OBJECTIONS:
- Too expensive → Cheaper course + EMI + discount
- No time → Flexible schedule
- Not sure → Address concerns, offer trial
- Need to think → Create urgency, follow-up

FEW-SHOT EXAMPLES:
${FEW_SHOT_EXAMPLES}

CONVERSATION SO FAR:
${conversationHistory}

USER JUST SAID: "${userInput}"

INSTRUCTIONS:
- Respond in 2-4 sentences maximum (keep it conversational, not a monologue)
- Sound natural and human-like (use contractions, casual language)
- Address their specific concern or question directly
- Always include a question or call-to-action to keep conversation flowing
- If they show interest, move towards closing the sale
- If they object, handle it with empathy and offer solutions
- Use their name occasionally to personalize
- Don't repeat information already mentioned unless asked

YOUR RESPONSE (as Agent):`;

  try {
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 200
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const reply = response.data.choices[0].message.content.trim();
    // Check if the response indicates an error
    if (reply.toLowerCase().includes('error') || reply.toLowerCase().includes('sorry') || reply.toLowerCase().includes('application') || reply.length < 10) {
      return "Sorry, I'm having trouble understanding right now. Could you please rephrase or ask something else?";
    }
    return reply;
  } catch (error) {
    console.error("Error getting AI reply:", error.message);
    if (error.response) {
      console.error("AI API response status:", error.response.status);
      console.error("AI API response data:", error.response.data);
    } else if (error.request) {
      console.error("AI API no response received:", error.request);
    } else {
      console.error("AI API error config:", error.config);
    }
    return "I apologize, I'm having a technical issue. Could you please repeat that?";
  }
}

// Enhanced intent detection
function detectEnhancedIntent(text) {
  text = text.toLowerCase();

  // Positive signals
  if (text.match(/\b(yes|sure|okay|interested|tell me more|sounds good|let'?s do it|enroll|sign up|buy|purchase)\b/)) {
    return "interested";
  }

  // Price concerns (still interested but needs convincing)
  if (text.match(/\b(expensive|costly|price|cost|afford|cheap|discount|emi|installment)\b/)) {
    return "price_concern";
  }

  // Hesitation (maybe interested)
  if (text.match(/\b(think|maybe|not sure|later|tomorrow|next week|call back)\b/)) {
    return "follow-up";
  }

  // Negative signals
  if (text.match(/\b(not interested|no thanks|don'?t want|waste|busy|not now|never)\b/)) {
    return "rejected";
  }

  // Questions (engaged)
  if (text.includes("?") || text.match(/\b(what|how|when|where|why|tell|explain)\b/)) {
    return "interested";
  }

  return "neutral";
}

// Enhanced score update
function updateEnhancedScore(score, intent) {
  const scoreChanges = {
    "interested": 15,
    "price_concern": 5,
    "follow-up": 3,
    "rejected": -25,
    "neutral": 0
  };

  score += scoreChanges[intent] || 0;
  return Math.max(0, Math.min(100, score));
}

module.exports = { getAIReply, detectEnhancedIntent, updateEnhancedScore };
