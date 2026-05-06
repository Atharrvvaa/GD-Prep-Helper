import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const generateTopic = (category, difficulty) =>
  api.post("/topic/generate", { category, difficulty });

export const evaluateResponse = (sessionId, response, timeSpent, userName) =>
  api.post("/evaluate", { sessionId, response, timeSpent, userName });

export const askCoach = (sessionId, message, history) =>
  api.post("/coach", { sessionId, message, history });

export const analyzeSpeech = (sessionId, transcript) =>
  api.post("/analyze-speech", { sessionId, transcript });

export default api;
