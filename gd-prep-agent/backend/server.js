require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const Anthropic = require("@anthropic-ai/sdk");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// In-memory session store (replace with DB for production)
const sessions = {};

// ─── TOPIC GENERATION ────────────────────────────────────────────────────────
app.post("/api/topic/generate", async (req, res) => {
  const { category = "general", difficulty = "medium" } = req.body;

  const categoryPrompts = {
    business: "business strategy, corporate governance, startups, or market trends",
    technology: "AI, blockchain, cybersecurity, digital transformation, or emerging tech",
    society: "social issues, education, environment, gender equality, or public policy",
    economics: "global trade, inflation, employment, fiscal policy, or economic inequality",
    general: "any relevant current affairs, ethical dilemmas, or abstract concepts",
  };

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      messages: [
        {
          role: "user",
          content: `Generate a Group Discussion topic for MBA/corporate interviews.
Category: ${categoryPrompts[category] || categoryPrompts.general}
Difficulty: ${difficulty}

Respond ONLY with valid JSON in this exact format:
{
  "topic": "The topic statement",
  "category": "${category}",
  "difficulty": "${difficulty}",
  "context": "2-3 sentence background on why this topic is relevant",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4"],
  "timeLimit": 120
}`,
        },
      ],
    });

    const raw = message.content[0].text;
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const topicData = JSON.parse(cleaned);
    const sessionId = uuidv4();
    sessions[sessionId] = { topic: topicData, responses: [], createdAt: new Date() };

    res.json({ sessionId, ...topicData });
  } catch (err) {
    console.error("Topic generation error:", err);
    res.status(500).json({ error: "Failed to generate topic" });
  }
});

// ─── SUBMIT RESPONSE & EVALUATE ──────────────────────────────────────────────
app.post("/api/evaluate", async (req, res) => {
  const { sessionId, response, timeSpent, userName } = req.body;

  if (!sessionId || !response) {
    return res.status(400).json({ error: "sessionId and response are required" });
  }

  const session = sessions[sessionId];
  if (!session) {
    return res.status(404).json({ error: "Session not found" });
  }

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [
        {
          role: "user",
          content: `You are an expert GD (Group Discussion) evaluator for MBA admissions and corporate interviews.

Topic: "${session.topic.topic}"
Topic Context: "${session.topic.context}"
Candidate Name: "${userName || "Candidate"}"
Time Spent: ${timeSpent || 0} seconds (recommended: 120 seconds)
Response: "${response}"

Evaluate the response strictly and fairly. Respond ONLY with valid JSON:
{
  "scores": {
    "structure": <0-10>,
    "content": <0-10>,
    "clarity": <0-10>,
    "relevance": <0-10>,
    "depth": <0-10>,
    "communication": <0-10>
  },
  "overallScore": <0-100>,
  "grade": "<A+|A|B+|B|C+|C|D|F>",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "improvements": ["improvement 1", "improvement 2", "improvement 3"],
  "detailedFeedback": {
    "structure": "Feedback on how the response was structured",
    "content": "Feedback on depth and accuracy of content",
    "clarity": "Feedback on clarity of expression",
    "relevance": "Feedback on relevance to the topic",
    "depth": "Feedback on analytical depth",
    "communication": "Feedback on language and communication style"
  },
  "suggestedPoints": ["A key point they missed 1", "A key point they missed 2"],
  "sampleOpening": "A better opening line for this topic",
  "verdict": "2-3 sentence overall assessment"
}`,
        },
      ],
    });

    const raw = message.content[0].text;
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const evaluation = JSON.parse(cleaned);

    // Store result
    sessions[sessionId].responses.push({
      userName,
      response,
      timeSpent,
      evaluation,
      timestamp: new Date(),
    });

    res.json({ evaluation, topic: session.topic });
  } catch (err) {
    console.error("Evaluation error:", err);
    res.status(500).json({ error: "Failed to evaluate response" });
  }
});

// ─── GET SESSION HISTORY ──────────────────────────────────────────────────────
app.get("/api/session/:sessionId", (req, res) => {
  const session = sessions[req.params.sessionId];
  if (!session) return res.status(404).json({ error: "Session not found" });
  res.json(session);
});

// ─── CHAT WITH AI COACH ───────────────────────────────────────────────────────
app.post("/api/coach", async (req, res) => {
  const { sessionId, message, history } = req.body;
  const session = sessions[sessionId];

  const systemPrompt = session
    ? `You are an expert GD coach. The student is preparing for: "${session.topic.topic}". Give concise, actionable advice. Keep responses under 150 words.`
    : `You are an expert GD coach for MBA and corporate interviews. Give concise, actionable advice. Keep responses under 150 words.`;

  try {
    const messages = [
      ...(history || []).map((h) => ({ role: h.role, content: h.content })),
      { role: "user", content: message },
    ];

    const aiResponse = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      system: systemPrompt,
      messages,
    });

    res.json({ reply: aiResponse.content[0].text });
  } catch (err) {
    console.error("Coach error:", err);
    res.status(500).json({ error: "Coach unavailable" });
  }
});

// ─── HEALTH CHECK ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => console.log(`🚀 GD Prep Backend running on http://localhost:${PORT}`));
