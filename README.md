
# 📋 OreHack — AI Telecaller

## 1. Project Title & Tagline

**AI Telecaller** — An automated calling system that uses AI to promote courses through real-time voice conversations based on user interests.

---

## 2. Problem Statement

Manual telecalling for course promotion is time-consuming, inconsistent, and does not scale efficiently. Organizations struggle to handle large volumes of leads while maintaining personalized communication. This project solves that problem by automating outbound calls using an AI agent that can interact naturally, recommend courses based on user interests, and handle objections intelligently. It ensures scalability, consistency, and real-time tracking of customer interactions.

---

## 3. Features

* **Automated Calling** — Initiates real phone calls using Twilio
* **AI Conversation Agent** — Human-like conversations using GPT prompting
* **Dynamic Course Recommendation** — Suggests courses based on interest
* **Objection Handling** — Handles pricing and hesitation smartly
* **Real-time Dashboard** — Displays live conversation
* **Lead Scoring System** — Classifies leads (Hot/Warm/Cold)
* **Firebase Storage** — Stores user data and conversations
* **Text-to-Speech** — Converts responses into voice

---

## 4. Tech Stack

### Frontend

* HTML5
* CSS3
* JavaScript

### Backend

* Node.js
* Express.js

### Integrations

* Twilio
* OpenRouter (GPT-3.5)
* ElevenLabs
* Firebase Firestore

---

## 5. Project Structure

```bash
ai-telecaller/
├── public/
│   ├── index.html              # Dashboard UI
│   ├── styles.css              # Styling
│   └── app.js                  # Frontend logic
├── audio/                      # Generated audio files
├── node_modules/               # Dependencies
├── .env                        # Environment variables
├── .gitignore                  # Git ignore rules
├── ai-enhanced.js              # Advanced AI agent logic
├── ai.js                       # Base AI logic
├── bs-config.json              # Browser sync config
├── call_summary.json           # Call logs and summaries
├── courses-data.js             # Course dataset
├── DEBUGGING.md                # Debug notes
├── FEATURES.md                 # Feature documentation
├── firebase-config.js          # Firebase integration
├── package.json                # Project dependencies
├── package-lock.json           # Dependency lock file
├── QUICKSTART.md               # Quick setup guide
├── README.md                   # Main documentation
├── RESTART-SERVER.bat          # Restart script
├── server.js                   # Backend server
├── synthetic_courses_dataset.xlsx # Course dataset file
├── test-api.js                 # API testing
├── test-firebase.js            # Firebase testing
├── tts.js                      # Text-to-speech logic
└── utils.js                    # Utility functions
```

---

## 6. Installation & Setup

### Step 1: Clone Repository

```bash
git clone https://github.com/Merlin20069/ai-telecaller.git
cd ai-telecaller
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Setup Environment Variables

Create `.env`:

```env
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
TWILIO_PHONE=your_number

OPENROUTER_API_KEY=your_key

ELEVEN_API_KEY=your_key
VOICE_ID=your_voice_id

BASE_URL=your_ngrok_url
```

### Step 4: Run Ngrok

```bash
ngrok http 3000
```

### Step 5: Start Server

```bash
npm start
```

### Step 6: Open App

```
http://localhost:3000
```

---

## 7. How It Works

1. User enters details in dashboard
2. Backend triggers call using Twilio
3. AI generates responses using prompt engineering
4. Text converted to voice via ElevenLabs
5. Call conversation happens in real-time
6. Dashboard displays live updates
7. System calculates lead score
8. Data stored in Firebase

---

## 8. Scalability

* Can support multiple users using cloud deployment (AWS/GCP)
* Firebase handles large-scale real-time data
* Modular structure allows microservice separation
* Bottleneck: API latency (Twilio, AI calls)
* Solution: Queue system + horizontal scaling

---

## 9. Feasibility

* Uses existing APIs → easy to implement
* Requires only a Node.js server
* No complex infrastructure needed
* Easily deployable to cloud platforms
* Production-ready with proper API limits and security

---

## 10. Novelty

* Combines **AI + telephony + dashboard + lead scoring**
* Uses **few-shot prompting for sales conversations**
* Real-time **call tracking + visualization**
* Focus on **automated conversion system**, not just chatbot

---

## 11. Feature Depth

* Handles pricing objections with alternatives and EMI logic
* Lead scoring based on real-time interaction signals
* Multiple courses mapped per domain
* Intent detection (interested / hesitant / rejected)
* Updates existing user data instead of duplicates

---

## 12. Ethical Use & Disclaimer

* Must be used only with user consent
* Not intended for spam or unsolicited calls
* AI responses may not always be fully accurate
* Must comply with telecom and privacy regulations

---

## 13. License

MIT License

---

## 14. Author
**Merlin**
📧 Email: [amerlin20069@gmail.com](mailto:amerlin20069@gmail.com)
🔗 GitHub: [https://github.com/Merlin20069](https://github.com/Merlin20069)

