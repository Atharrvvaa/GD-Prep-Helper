import json
import os
import re
import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

import ollama
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from json_repair import repair_json
from pydantic import BaseModel

load_dotenv()

app = FastAPI(title="GD Prep Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL = "llama3.2"

# In-memory session store (replace with DB for production)
sessions: Dict[str, Any] = {}

CATEGORY_PROMPTS = {
    "business": "business strategy, corporate governance, startups, or market trends",
    "technology": "AI, blockchain, cybersecurity, digital transformation, or emerging tech",
    "society": "social issues, education, environment, gender equality, or public policy",
    "economics": "global trade, inflation, employment, fiscal policy, or economic inequality",
    "general": "any relevant current affairs, ethical dilemmas, or abstract concepts",
}


# ─── Pydantic Models ─────────────────────────────────────────────────────────

class TopicRequest(BaseModel):
    category: str = "general"
    difficulty: str = "medium"


class EvaluateRequest(BaseModel):
    sessionId: str
    response: str
    timeSpent: Optional[int] = 0
    userName: Optional[str] = "Candidate"


class CoachMessage(BaseModel):
    role: str
    content: str


class CoachRequest(BaseModel):
    sessionId: Optional[str] = None
    message: str
    history: Optional[List[CoachMessage]] = []


class SpeechAnalysisRequest(BaseModel):
    sessionId: Optional[str] = None
    transcript: str


# ─── Helper ───────────────────────────────────────────────────────────────────

def parse_json_response(text: str) -> dict:
    # Strip markdown fences
    cleaned = re.sub(r"```json|```", "", text).strip()
    # Extract the first complete JSON object in case the model adds preamble/postamble
    match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if not match:
        raise ValueError(f"No JSON object found in response: {cleaned[:200]}")
    raw = match.group()
    try:
        return json.loads(raw)
    except json.JSONDecodeError as e:
        print(f"[parse] JSON decode error ({e}), attempting repair...")
        repaired = repair_json(raw, return_objects=True)
        if isinstance(repaired, dict):
            return repaired
        raise ValueError(f"Could not repair JSON: {raw[:300]}")


SCORE_MAXES = {
    "contentQuality": 25,
    "structure": 15,
    "fluency": 15,
    "language": 10,
    "delivery": 15,
    "criticalThinking": 15,
    "engagement": 5,
}

def get_grade(score: int) -> str:
    if score >= 90: return "A+"
    if score >= 80: return "A"
    if score >= 70: return "B+"
    if score >= 60: return "B"
    if score >= 50: return "C+"
    if score >= 40: return "C"
    if score >= 30: return "D"
    return "F"


def chat(messages: list, max_retries: int = 2) -> str:
    for attempt in range(max_retries + 1):
        try:
            response = ollama.chat(model=MODEL, messages=messages)
            return response.message.content
        except Exception as e:
            if attempt == max_retries:
                raise
            print(f"Ollama attempt {attempt + 1} failed: {e}")


# ─── Topic Generation ─────────────────────────────────────────────────────────

@app.post("/api/topic/generate")
async def generate_topic(request: TopicRequest):
    category = request.category or "general"
    difficulty = request.difficulty or "medium"
    category_hint = CATEGORY_PROMPTS.get(category, CATEGORY_PROMPTS["general"])

    prompt = f"""Generate a Group Discussion topic for MBA/corporate interviews.
Category: {category_hint}
Difficulty: {difficulty}

Respond ONLY with valid JSON in this exact format, no extra text:
{{
  "topic": "The topic statement",
  "category": "{category}",
  "difficulty": "{difficulty}",
  "context": "2-3 sentence background on why this topic is relevant",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4"],
  "timeLimit": 120
}}"""

    try:
        text = chat([{"role": "user", "content": prompt}])
        print(f"[topic] raw response: {text[:300]}")
        topic_data = parse_json_response(text)
        session_id = str(uuid.uuid4())
        sessions[session_id] = {
            "topic": topic_data,
            "responses": [],
            "createdAt": datetime.utcnow().isoformat(),
        }
        return {"sessionId": session_id, **topic_data}
    except Exception as e:
        print(f"Topic generation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate topic")


# ─── Evaluate Response ────────────────────────────────────────────────────────

@app.post("/api/evaluate")
async def evaluate_response(request: EvaluateRequest):
    session = sessions.get(request.sessionId)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    topic = session["topic"]
    user_name = request.userName or "Candidate"

    score_prompt = f"""You are a GD evaluator. Return ONLY a JSON object with these exact keys and integer scores. No other text.

Topic: {topic["topic"]}
Transcript: {request.response}

{{"contentQuality": 0, "structure": 0, "fluency": 0, "language": 0, "delivery": 0, "criticalThinking": 0, "engagement": 0}}

Rules: contentQuality 0-25, structure 0-15, fluency 0-15, language 0-10, delivery 0-15, criticalThinking 0-15, engagement 0-5."""

    feedback_prompt = f"""You are a GD evaluator. Return ONLY a JSON object. No other text.

Topic: {topic["topic"]}
Candidate: {user_name}
Transcript: {request.response}

{{"strengths": ["strength 1", "strength 2", "strength 3"], "improvements": ["area 1", "area 2", "area 3"], "detailedFeedback": {{"contentQuality": "feedback", "structure": "feedback", "fluency": "feedback", "language": "feedback", "delivery": "feedback", "criticalThinking": "feedback", "engagement": "feedback"}}, "recommendation": "150-word recommendation on what to say and avoid for this GD topic", "verdict": "2-3 sentence overall assessment"}}"""

    try:
        sys_msg = {"role": "system", "content": "You are a JSON-only API. Output valid JSON with no surrounding text."}

        score_text = chat([sys_msg, {"role": "user", "content": score_prompt}])
        print(f"[evaluate] scores raw: {score_text[:300]}")
        score_data = parse_json_response(score_text)

        feedback_text = chat([sys_msg, {"role": "user", "content": feedback_prompt}])
        print(f"[evaluate] feedback raw: {feedback_text[:300]}")
        feedback_data = parse_json_response(feedback_text)

        # Build canonical scores, clamped to their max values
        scores = {k: min(int(score_data.get(k, 0)), mx) for k, mx in SCORE_MAXES.items()}
        overall = sum(scores.values())

        evaluation = {
            "scores": scores,
            "overallScore": overall,
            "grade": get_grade(overall),
            "strengths": feedback_data.get("strengths", []),
            "improvements": feedback_data.get("improvements", []),
            "detailedFeedback": feedback_data.get("detailedFeedback", {k: "" for k in SCORE_MAXES}),
            "recommendation": feedback_data.get("recommendation", ""),
            "verdict": feedback_data.get("verdict", ""),
        }

        sessions[request.sessionId]["responses"].append({
            "userName": user_name,
            "response": request.response,
            "timeSpent": request.timeSpent,
            "evaluation": evaluation,
            "timestamp": datetime.utcnow().isoformat(),
        })

        return {"evaluation": evaluation, "topic": topic}
    except Exception as e:
        print(f"Evaluation error: {e}")
        raise HTTPException(status_code=500, detail="Failed to evaluate response")


# ─── AI Coach ────────────────────────────────────────────────────────────────

@app.post("/api/coach")
async def ask_coach(request: CoachRequest):
    session = sessions.get(request.sessionId) if request.sessionId else None

    system_content = (
        f'You are an expert GD coach. The student is preparing for: "{session["topic"]["topic"]}". '
        "Give concise, actionable advice. Keep responses under 150 words."
        if session
        else "You are an expert GD coach for MBA and corporate interviews. Give concise, actionable advice. Keep responses under 150 words."
    )

    messages = (
        [{"role": "system", "content": system_content}]
        + [{"role": h.role, "content": h.content} for h in (request.history or [])]
        + [{"role": "user", "content": request.message}]
    )

    try:
        reply = chat(messages)
        return {"reply": reply}
    except Exception as e:
        print(f"Coach error: {e}")
        raise HTTPException(status_code=500, detail="Coach unavailable")


# ─── Speech Analysis ─────────────────────────────────────────────────────────

@app.post("/api/analyze-speech")
async def analyze_speech(request: SpeechAnalysisRequest):
    session = sessions.get(request.sessionId) if request.sessionId else None
    topic_line = f'Topic: "{session["topic"]["topic"]}"\n' if session else ""

    prompt = f"""You are an expert speech analyst evaluating a spoken Group Discussion response.

{topic_line}Spoken Transcript: "{request.transcript}"

Analyze this speech on exactly 4 criteria. Respond ONLY with valid JSON, no extra text:
{{
  "scores": {{
    "structure": <0-10>,
    "clarity": <0-10>,
    "concept": <0-10>,
    "reasoning": <0-10>
  }},
  "overallScore": <0-100>,
  "grade": "<A+|A|B+|B|C+|C|D|F>",
  "feedback": {{
    "structure": "How well the speech was organized with intro, body, conclusion",
    "clarity": "How clearly the speaker expressed their ideas verbally",
    "concept": "Depth of knowledge and understanding of the topic",
    "reasoning": "Quality of arguments, logic, and critical thinking"
  }},
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "verdict": "2-3 sentence overall assessment of the spoken response"
}}"""

    try:
        text = chat([{"role": "user", "content": prompt}])
        analysis = parse_json_response(text)
        return {"analysis": analysis}
    except Exception as e:
        print(f"Speech analysis error: {e}")
        raise HTTPException(status_code=500, detail="Failed to analyze speech")


# ─── Session History ──────────────────────────────────────────────────────────

@app.get("/api/session/{session_id}")
async def get_session(session_id: str):
    session = sessions.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session


# ─── Health Check ─────────────────────────────────────────────────────────────

@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 5000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
