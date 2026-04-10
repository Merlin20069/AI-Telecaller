# 🚀 Quick Start Guide

## Prerequisites Checklist
- [ ] Node.js installed
- [ ] Twilio account with phone number
- [ ] OpenRouter API key
- [ ] ElevenLabs API key
- [ ] Firebase project created
- [ ] Ngrok installed (for local testing)

## 5-Minute Setup

### Step 1: Install Dependencies (1 min)
```bash
npm install
```

### Step 2: Start Ngrok (1 min)
```bash
ngrok http 3000
```
Copy the HTTPS URL (e.g., `https://xxxx-xxxx.ngrok-free.app`)

### Step 3: Update .env File (2 min)
Replace `BASE_URL` with your ngrok URL:
```env
BASE_URL=https://your-ngrok-url.ngrok-free.app
```

All other credentials are already configured!

### Step 4: Start Server (1 min)
```bash
npm start
```

### Step 5: Open Dashboard
Navigate to: `http://localhost:3000`

## 🎯 Test the System

### Test Call Example:
1. **Name**: Merlin
2. **Phone**: +917338920069 (or your test number)
3. **Interest**: AI/ML
4. Click **"Initiate Call"**

### What Happens:
1. ✅ System calls the phone number
2. ✅ AI agent introduces itself
3. ✅ Conversation starts about AI/ML courses
4. ✅ Agent handles objections intelligently
5. ✅ Real-time conversation appears on dashboard
6. ✅ Final results saved to Firebase

## 📊 Expected Results

### Dashboard Shows:
- **Call Status**: Active → Completed
- **Live Conversation**: Real-time updates
- **Final Interest**: interested/not interested/maybe interested
- **Interest Score**: 0-100
- **Lead Status**: Hot/Warm/Cold
- **Firebase Status**: ✅ Saved

### Firebase Shows:
```
Collection: user
Document: 7338920069
Fields:
  - name: "Merlin"
  - interest: "AI/ML"
  - final_interest: "interested"
  - conversation: [array of messages]
  - timestamp: "2026-04-09T18:12:04.000Z"
```

## 🎨 AI Agent Behavior

### Opening Line:
> "Hello! This is Alex from Vedaspark Education. Am I speaking with [Name]? I see you're interested in our [Interest] course. I'm excited to tell you about it! Would you like to know more?"

### If User Says "Too Expensive":
> "I completely understand! We have a 4-week intensive course for just ₹15,000. Plus, we offer EMI starting at ₹2,500/month and a 20% early bird discount if you enroll today. Would that work better for your budget?"

### If User Hesitates:
> "I appreciate your honesty! Let me ask - what's making you hesitate? Many of our students had similar doubts initially, but 94% say it was the best investment in their career. We also offer a 7-day money-back guarantee. What specific concerns can I address?"

## 🔧 Troubleshooting

### Issue: Call not connecting
**Solution**: Check Twilio credentials and phone number format (+country code)

### Issue: No voice generated
**Solution**: Verify ElevenLabs API key and Voice ID

### Issue: AI not responding
**Solution**: Check OpenRouter API key and internet connection

### Issue: Firebase not saving
**Solution**: Verify Firebase credentials in firebase-config.js

### Issue: Dashboard not loading
**Solution**: Ensure server is running on port 3000

## 📱 Phone Number Format

✅ **Correct**: +917338920069  
❌ **Wrong**: 7338920069  
❌ **Wrong**: 917338920069  

Always include the `+` and country code!

## 🎯 Testing Different Scenarios

### Scenario 1: Interested User
**User responses**: "Yes", "Tell me more", "Sounds good"  
**Expected**: High score (70+), "interested" status

### Scenario 2: Price-Conscious User
**User responses**: "Too expensive", "Any discounts?"  
**Expected**: Agent offers cheaper options, EMI, discounts

### Scenario 3: Hesitant User
**User responses**: "I need to think", "Maybe later"  
**Expected**: Agent creates urgency, offers trial, follow-up

### Scenario 4: Not Interested
**User responses**: "Not interested", "No thanks"  
**Expected**: Low score (<30), "not interested" status

## 🌟 Pro Tips

1. **Test with your own number first** to experience the call
2. **Watch the dashboard** while on the call to see real-time updates
3. **Check Firebase** after each call to verify data storage
4. **Try different interests** to see how AI adapts
5. **Test objection handling** by saying "too expensive"

## 📊 Success Metrics

After a successful test, you should see:
- ✅ Call connected and completed
- ✅ 5-10 conversation exchanges
- ✅ Real-time dashboard updates
- ✅ Final interest level determined
- ✅ Data saved to Firebase
- ✅ call_summary.json created locally

## 🔄 Running Multiple Tests

Between tests:
1. Click **"Start New Call"** button
2. Enter new details
3. Initiate new call

The system handles multiple calls seamlessly!

## 🎓 Understanding the AI

The AI agent uses **few-shot prompting** with:
- 6 example conversations
- Sales psychology principles
- Objection handling techniques
- Urgency creation tactics
- Empathetic communication

This makes it sound natural and persuasive!

## 📞 Next Steps

1. ✅ Complete test call
2. ✅ Verify Firebase data
3. ✅ Test different scenarios
4. ✅ Customize courses in `courses-data.js`
5. ✅ Adjust AI prompts in `ai-enhanced.js`
6. ✅ Deploy to production

## 🚀 Ready to Go!

Your AI telecaller is now ready to make intelligent sales calls!

**Start the server and make your first call!** 🎉

---

Need help? Check README.md for detailed documentation.
