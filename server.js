require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const twilio = require("twilio");
const { getAIReply, detectEnhancedIntent, updateEnhancedScore } = require("./ai-enhanced");
const { saveCallData, getUserData } = require("./firebase-config");

const app = express();

// CORS for development (Live Server :5500 -> Backend :3000)
app.use(cors({
  origin: "http://127.0.0.1:5500",
  credentials: true
}));

app.use(express.json({ 
  limit: '10mb',
  strict: false,
  verify: (req, res, buf) => {
    try {
      JSON.parse(buf);
    } catch (e) {
      console.log('Invalid JSON body, treating as plain text');
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use("/audio", express.static("audio"));
app.use(express.static("public"));

// Middleware to ensure response headers are set for JSON
app.use((req, res, next) => {
  const originalJson = res.json;
  res.json = function(data) {
    try {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      return originalJson.call(this, data);
    } catch (err) {
      console.error("❌ Error sending JSON response:", err);
      res.end(JSON.stringify({ success: false, message: "Internal error sending response" }));
    }
  };
  next();
});

// Session storage for active calls
let activeCalls = {};

function normalizePhoneNumber(phoneNumber) {
  if (!phoneNumber || typeof phoneNumber !== 'string') return '';
  const digits = phoneNumber.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

let currentSession = {
  userName: '',
  phoneNumber: '',
  normalizedPhone: '',
  interest: '',
  conversation: [],
  score: 50,
  finalIntent: "neutral",
  callEnded: false
};

async function saveSessionToFirebase(session, source = 'unknown') {
  if (!session || !session.phoneNumber) {
    console.log(`[${source}] ⚠️  Skipping Firebase save - missing session or phone number.`);
    return null;
  }

  if (session.callEnded) {
    console.log(`[${source}] ⚠️  Session already ended for ${session.phoneNumber}.`);
    return null;
  }

  console.log(`[${source}] 📍 Starting Firebase save for ${session.phoneNumber}`);
  console.log(`[${source}] Session state:`, {
    userName: session.userName,
    phoneNumber: session.phoneNumber,
    interest: session.interest,
    score: session.score,
    conversationLength: Array.isArray(session.conversation) ? session.conversation.length : 0,
    finalIntent: session.finalIntent
  });

  session.callEnded = true;

  let finalInterestLevel = "might be interested";
  if (session.score > 70) {
    finalInterestLevel = "interested";
  } else if (session.score < 30 || session.finalIntent === "rejected") {
    finalInterestLevel = "not interested";
  }
  session.finalIntent = finalInterestLevel;

  console.log(`[${source}] Final interest level determined: ${finalInterestLevel}`);

  try {
    const firebaseResult = await saveCallData(
      session.phoneNumber,
      session.userName,
      session.interest,
      finalInterestLevel,
      session.conversation
    );
    console.log(`[${source}] ✅ Firebase save result:`, firebaseResult);
    return { firebaseResult, finalInterestLevel };
  } catch (err) {
    console.error(`[${source}] ❌ Firebase save error:`, err);
    return { firebaseResult: { success: false, error: err.message }, finalInterestLevel };
  }
}

async function sendInterestedSmsIfNeeded(session) {
  if (!session || session.finalIntent !== "interested") return;

  try {
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    const smsResult = await client.messages.create({
      body: "Hi! Thanks for your interest 😊Here is your course link: https://vedaspark.in/",
      from: process.env.TWILIO_PHONE,
      to: session.phoneNumber
    });
    console.log('SMS sent successfully:', smsResult.sid);
  } catch (smsError) {
    console.error('Error sending SMS:', smsError.message);
  }
}


// 📞 API: Initiate Call
app.post("/api/initiate-call", async (req, res) => {
  console.log("📞 /api/initiate-call called:", req.body);
  
  try {
    const { userName, phoneNumber, interest } = req.body;

    if (!userName || !phoneNumber || !interest) {
      console.log("❌ Missing required fields");
      return res.status(400).json({ success: false, message: "Missing required fields: userName, phoneNumber, interest" });
    }

    // Check environment variables
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      console.error("❌ Missing Twilio credentials");
      return res.status(500).json({ success: false, message: "Missing Twilio credentials in environment variables" });
    }

    if (!process.env.BASE_URL || !process.env.TWILIO_PHONE) {
      console.error("❌ Missing BASE_URL or TWILIO_PHONE");
      return res.status(500).json({ success: false, message: "Missing BASE_URL or TWILIO_PHONE in environment variables" });
    }

    // Reset session
    currentSession = {
      userName,
      phoneNumber,
      normalizedPhone: normalizePhoneNumber(phoneNumber),
      interest,
      conversation: [],
      score: 50,
      finalIntent: "neutral",
      callEnded: false
    };

    console.log("🔧 Initializing Twilio client...");
    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

    console.log("📞 Making Twilio call to:", phoneNumber);
    // Make the call
    const call = await client.calls.create({
      url: `${process.env.BASE_URL}/voice`,
      to: phoneNumber,
      from: process.env.TWILIO_PHONE,
      statusCallback: `${process.env.BASE_URL}/call-status`,
      statusCallbackEvent: ['completed']
    });

    console.log("✅ Call created with SID:", call.sid);
    activeCalls[call.sid] = { ...currentSession };

    const responseData = { success: true, callSid: call.sid, message: "Call initiated successfully" };
    console.log("📤 Sending response:", responseData);
    res.status(200).json(responseData);
  } catch (error) {
    console.error("❌ Error initiating call:", error.message);
    console.error("Full error:", error);
    res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
});


// 📞 INITIAL CALL (Twilio webhook)
app.post("/voice", async (req, res) => {
  const callSid = req.body.CallSid;
  console.log("📞 /voice called for SID:", callSid);
  
  // Get the correct session for this specific call
  let session = activeCalls[callSid];
  if (!session) {
    console.log("⚠️  No session in activeCalls[" + callSid + "], using currentSession");
    session = currentSession;
  }

  console.log("📞 Current session at /voice:", {
    userName: session.userName,
    phoneNumber: session.phoneNumber,
    interest: session.interest
  });
  try {
    const { userName, interest } = session;

    const text = `Hello! This is Alex from Vedaspark Education. Am I speaking with ${userName}? I see you're interested in our ${interest} course. I'm excited to tell you about it! Would you like to know more?`;

    // Always push agent message
    if (!Array.isArray(session.conversation)) session.conversation = [];
    session.conversation.push({ role: "agent", text });
    console.log("📞 Conversation after /voice push:", session.conversation.length, "messages");

    res.send(`
      <Response>
        <Gather input="speech" action="/process" method="POST" timeout="5" speechTimeout="auto">
          <Say voice="Polly.Joanna">${text}</Say>
        </Gather>
      </Response>
    `);
  } catch (err) {
    console.error('❌ Error in /voice:', err);
    if (session) await saveSessionToFirebase(session, 'voice-error');
    res.send(`<Response><Say voice="Polly.Joanna">Sorry, I'm having trouble right now. Goodbye.</Say></Response>`);
  }
});


// 🔁 PROCESS USER INPUT
app.post("/process", async (req, res) => {
  const callSid = req.body.CallSid;
  console.log("🔁 /process called for SID:", callSid);
  
  // Get the correct session for this specific call
  let session = activeCalls[callSid];
  if (!session) {
    console.log("⚠️  No session in activeCalls[" + callSid + "], using currentSession");
    session = currentSession;
  }
  
  try {
    const userInput = req.body.SpeechResult || "No response";
    console.log("🔁 User input:", userInput);
    console.log("🔁 Conversation before push:", Array.isArray(session.conversation) ? session.conversation.length : 0);

    // Always push user message
    if (!Array.isArray(session.conversation)) session.conversation = [];
    session.conversation.push({ role: "user", text: userInput });
    console.log("🔁 Conversation after user push:", session.conversation.length);

    const intent = detectEnhancedIntent(userInput);
    session.finalIntent = intent;
    session.score = updateEnhancedScore(session.score, intent);
    console.log("🔁 Intent detected:", intent, "Score now:", session.score);

    let aiReply;
    try {
      aiReply = await getAIReply(
        userInput,
        session.conversation,
        session.interest,
        session.userName
      );
      if (!aiReply || typeof aiReply !== 'string' || aiReply.toLowerCase().includes('technical issue')) {
        throw new Error('AI returned an invalid response');
      }
    } catch (err) {
      console.error('❌ AI reply error:', err);
      aiReply = "Sorry, I'm having trouble understanding right now. Could you please rephrase or ask something else?";
    }

    // Always push agent message
    session.conversation.push({ role: "agent", text: aiReply });
    console.log("🔁 Conversation after agent push:", session.conversation.length);

    // Check if conversation should end (after 10 exchanges or clear rejection)
    if (session.conversation.length > 20 || intent === "rejected") {
      console.log("🔁 Ending conversation - length:", session.conversation.length, "intent:", intent);
      res.send(`
        <Response>
          <Say voice="Polly.Joanna">${aiReply}</Say>
          <Redirect method="POST">/end</Redirect>
        </Response>
      `);
    } else {
      console.log("🔁 Continuing conversation - length:", session.conversation.length);
      res.send(`
        <Response>
          <Gather input="speech" action="/process" timeout="5" speechTimeout="auto">
            <Say voice="Polly.Joanna">${aiReply}</Say>
          </Gather>
          <Redirect method="POST">/end</Redirect>
        </Response>
      `);
    }
  } catch (err) {
    console.error('❌ Error in /process:', err);
    if (session) await saveSessionToFirebase(session, 'process-error');
    res.send(`<Response><Say voice="Polly.Joanna">Sorry, there was an issue. Goodbye.</Say></Response>`);
  }
});


// 📄 END CALL + SAVE TO FIREBASE
app.post("/end", async (req, res) => {
  const callSid = req.body.CallSid;
  console.log("📄 /end called for SID:", callSid);
  
  // Get the correct session for this specific call
  let session = activeCalls[callSid];
  if (!session) {
    console.log("⚠️  No session in activeCalls[" + callSid + "], using currentSession");
    session = currentSession;
  }

  console.log("📄 Current session at /end:", {
    userName: session.userName,
    phoneNumber: session.phoneNumber,
    interest: session.interest,
    score: session.score,
    conversationLength: Array.isArray(session.conversation) ? session.conversation.length : 0,
    callEnded: session.callEnded
  });

  const result = {
    conversation: session.conversation,
    final_intent: session.finalIntent,
    interest_score: session.score,
    status:
      session.score > 70 ? "Hot Lead" :
      session.score > 40 ? "Warm Lead" :
      "Cold Lead"
  };

  const saveResult = await saveSessionToFirebase(session, 'end');
  if (saveResult && saveResult.firebaseResult) {
    result.firebaseSaved = saveResult.firebaseResult.success;
    if (!saveResult.firebaseResult.success) {
      console.error('❌ Firebase error:', saveResult.firebaseResult.error || saveResult.firebaseResult.message);
    }
  } else {
    result.firebaseSaved = false;
  }

  await sendInterestedSmsIfNeeded(session);

  // Save to local JSON as backup
  fs.writeFileSync("call_summary.json", JSON.stringify(result, null, 2));

  res.send("<Response><Say>Thank you for your time. Have a great day!</Say></Response>");
});

// 📊 API: Get conversation status
app.get("/api/conversation-status", (req, res) => {
  // Debug log for conversation
  console.log('Conversation for status API:', JSON.stringify(currentSession.conversation, null, 2));
  // Always return a structured array, even if empty
  res.json({
    conversation: Array.isArray(currentSession.conversation) ? currentSession.conversation : [],
    callEnded: currentSession.callEnded,
    final_intent: currentSession.finalIntent,
    interest_score: currentSession.score,
    status:
      currentSession.score > 70 ? "Hot Lead" :
      currentSession.score > 40 ? "Warm Lead" :
      "Cold Lead",
    firebaseSaved: currentSession.callEnded
  });
});

// 📞 Call status callback
app.post("/call-status", async (req, res) => {
  console.log("📞 /call-status called", JSON.stringify(req.body));
  const callSid = req.body.CallSid;
  const status = req.body.CallStatus;
  console.log("📞 Call status received for", callSid, "status:", status);
  console.log("📞 Active call keys:", Object.keys(activeCalls));

  const session = activeCalls[callSid];
  if (!session) {
    console.log("⚠️  No session found for callSid:", callSid);
    console.log("⚠️  Current session would have been used:", {
      phoneNumber: currentSession.phoneNumber,
      conversationLength: Array.isArray(currentSession.conversation) ? currentSession.conversation.length : 0
    });
    res.sendStatus(200);
    return;
  }

  console.log("📞 Session found for", callSid, "with data:", {
    phoneNumber: session.phoneNumber,
    conversationLength: Array.isArray(session.conversation) ? session.conversation.length : 0,
    callEnded: session.callEnded
  });

  if (['completed', 'failed', 'busy', 'no-answer', 'canceled'].includes(status)) {
    const saveResult = await saveSessionToFirebase(session, 'call-status');
    if (saveResult && saveResult.firebaseResult && saveResult.firebaseResult.success) {
      await sendInterestedSmsIfNeeded(session);
    }
  }

  // Clean up
  delete activeCalls[callSid];

  res.sendStatus(200);
});

// Create audio directory if it doesn't exist
if (!fs.existsSync(path.join(__dirname, 'audio'))) {
  fs.mkdirSync(path.join(__dirname, 'audio'));
}

// Global error handler - ALWAYS return JSON
app.use((err, req, res, next) => {
  console.error("🚨 Server Error:", err.stack);
  try {
    res.status(500).json({ 
      success: false, 
      message: err.message || 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  } catch (responseErr) {
    console.error("❌ Failed to send error response:", responseErr);
    res.end(JSON.stringify({ success: false, message: "Internal server error" }));
  }
});

// 404 handler
app.use((req, res) => {
  try {
    res.status(404).json({ success: false, message: 'API endpoint not found' });
  } catch (err) {
    console.error("❌ Error in 404 handler:", err);
    res.end(JSON.stringify({ success: false, message: 'API endpoint not found' }));
  }
});

const PORT = process.env.PORT || 3000;

// Add uncaught exception handler
process.on('uncaughtException', (err) => {
  console.error('❌ UNCAUGHT EXCEPTION:', err);
  console.error(err.stack);
});

// Add unhandled rejection handler
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ UNHANDLED REJECTION:', reason);
  console.error('Promise:', promise);
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🔗 Ready to accept requests`);
  console.log(`📍 CORS enabled for: http://127.0.0.1:5500`);
});

// Keep the process alive
server.on('close', () => {
  console.log('Server closed');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n📴 Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

