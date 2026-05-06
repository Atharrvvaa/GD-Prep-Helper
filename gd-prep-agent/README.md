# 🎯 GD Prep Agent — AI-Powered Group Discussion Coach

An AI agent that helps students practice Group Discussions for MBA admissions and corporate interviews. Get evaluated on **Structure, Content, Clarity, Relevance, Depth, and Communication**.

---

## 📁 Project Structure

```
gd-prep-agent/
├── backend/          # Node.js + Express + Anthropic SDK
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/         # React + Framer Motion
    ├── src/
    │   ├── App.js
    │   ├── pages/
    │   │   ├── LandingPage.js
    │   │   ├── TopicPage.js
    │   │   ├── ResponsePage.js
    │   │   └── ResultsPage.js
    │   └── utils/api.js
    └── package.json
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js v18+ installed
- An Anthropic API key → https://console.anthropic.com

---

### Step 1 — Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-...
PORT=5000
```

Start the backend:
```bash
npm run dev   # development (with auto-reload)
# OR
npm start     # production
```

Backend runs at → **http://localhost:5000**

---

### Step 2 — Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
npm start
```

Frontend runs at → **http://localhost:3000**

> The frontend proxies API calls to `localhost:5000` automatically (configured in `package.json`).

---

## 🎮 How to Use

1. **Enter your name** and select a category + difficulty
2. **Get a GD topic** with context and key angles
3. **Prepare** (60-second timer) — ask the AI Coach for tips
4. **Write your response** in the text editor
5. **Submit** and get evaluated on 6 criteria with:
   - Score breakdown (0-10 per criterion)
   - Letter grade (A+ to F)
   - Strengths and areas to improve
   - Points you missed
   - A better opening line suggestion

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/topic/generate` | Generate a new GD topic |
| POST | `/api/evaluate` | Submit and evaluate a response |
| POST | `/api/coach` | Chat with the AI GD Coach |
| GET | `/api/session/:id` | Get session history |
| GET | `/api/health` | Health check |

---

## 📦 Dependencies

**Backend:** express, @anthropic-ai/sdk, cors, dotenv, uuid  
**Frontend:** react, framer-motion, axios, react-toastify, lucide-react

---

## 💡 Customization Tips

- **Add more categories** → edit `CATEGORIES` in `LandingPage.js` and the `categoryPrompts` map in `server.js`
- **Change evaluation criteria** → update the prompt in the `/api/evaluate` route in `server.js`
- **Persist sessions** → replace the in-memory `sessions` object in `server.js` with MongoDB or SQLite
- **Add authentication** → use JWT or session-based auth middleware

---

## ⚠️ Troubleshooting

| Issue | Fix |
|-------|-----|
| `CORS error` | Make sure backend is running on port 5000 |
| `API key invalid` | Check `.env` file has correct `ANTHROPIC_API_KEY` |
| `npm install fails` | Use Node.js v18+ (`node --version`) |
| `Port in use` | Change `PORT` in `.env` and update `proxy` in `frontend/package.json` |
