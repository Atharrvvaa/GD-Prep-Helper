import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { evaluateResponse } from "../utils/api";
import { toast } from "react-toastify";

const TOTAL = 60;

const SCORING = [
  ["📚", "Content Quality", 25],
  ["🏗️", "Structure",       15],
  ["🌊", "Fluency",          15],
  ["🎙️", "Delivery",         15],
  ["🧠", "Critical Thinking",15],
  ["📝", "Language",         10],
  ["✨", "Engagement",        5],
];

export default function ResponsePage({ navigate, sessionData, userName }) {
  const [phase, setPhase]         = useState("idle");      // idle | recording | done
  const [timeLeft, setTimeLeft]   = useState(TOTAL);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading]     = useState(false);

  const recognitionRef  = useRef(null);
  const finalRef        = useRef("");
  const isLiveRef       = useRef(false);
  const timerRef        = useRef(null);

  // Cleanup on unmount
  useEffect(() => () => {
    isLiveRef.current = false;
    clearInterval(timerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
    }
  }, []);

  const killRecording = () => {
    isLiveRef.current = false;
    clearInterval(timerRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
    }
  };

  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      toast.error("Speech recognition not supported. Use Chrome or Edge.");
      return;
    }

    // Reset for fresh attempt
    killRecording();
    finalRef.current = "";
    setTranscript("");
    setTimeLeft(TOTAL);
    setPhase("recording");

    const r = new SR();
    r.continuous      = true;
    r.interimResults  = true;
    r.lang            = "en-US";

    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalRef.current += e.results[i][0].transcript + " ";
        else interim += e.results[i][0].transcript;
      }
      setTranscript(finalRef.current + interim);
    };

    r.onerror = (e) => {
      if (e.error !== "no-speech") toast.error("Mic error: " + e.error);
    };

    // Auto-restart on silence so recording stays continuous
    r.onend = () => { if (isLiveRef.current) r.start(); };

    r.start();
    recognitionRef.current = r;
    isLiveRef.current = true;

    // Countdown
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          clearInterval(timerRef.current);
          setTimeout(() => {
            isLiveRef.current = false;
            if (recognitionRef.current) {
              recognitionRef.current.onend = null;
              recognitionRef.current.stop();
            }
            setPhase("done");
            toast.info("⏰ Time's up! Review your transcript and submit.");
          }, 0);
          return 0;
        }
        return next;
      });
    }, 1000);
  };

  const stopManually = () => {
    killRecording();
    setPhase("done");
  };

  const handleSubmit = async () => {
    const text = transcript.trim();
    if (text.split(/\s+/).filter(Boolean).length < 10) {
      toast.error("Please speak more before submitting.");
      return;
    }
    setLoading(true);
    try {
      const timeSpent = TOTAL - timeLeft;
      const res = await evaluateResponse(sessionData.sessionId, text, timeSpent, userName);
      navigate("results", { ...res.data, response: text, timeSpent });
    } catch {
      toast.error("Evaluation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const wordCount  = transcript.trim().split(/\s+/).filter(Boolean).length;
  const pct        = (timeLeft / TOTAL) * 100;
  const timerColor = timeLeft > 30 ? "#3ecf8e" : timeLeft > 10 ? "#f5c842" : "#ff6b6b";

  return (
    <div style={{ minHeight: "100vh", padding: "32px 20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "fixed", inset: 0, background: "radial-gradient(ellipse 50% 30% at 50% 0%, rgba(108,99,255,0.07), transparent)", pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: "760px", width: "100%", display: "flex", flexDirection: "column", gap: "20px" }}>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: "1.3rem", fontWeight: 700 }}>🎙️ GD Response</div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "4px", lineHeight: 1.5 }}>
              {sessionData?.topic}
            </div>
          </div>
          <button onClick={() => navigate("topic")}
            style={{ padding: "10px 16px", background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", cursor: "pointer", flexShrink: 0 }}>
            ← Back
          </button>
        </motion.div>

        {/* Main Recording Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "44px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: "28px" }}>

          {/* Circular Countdown */}
          <div style={{ width: "160px", height: "160px" }}>
            <CircularProgressbar
              value={pct}
              text={`${timeLeft}s`}
              styles={buildStyles({
                textSize: "22px",
                textColor: timerColor,
                pathColor: timerColor,
                trailColor: "rgba(255,255,255,0.06)",
                pathTransitionDuration: 0.9,
              })}
            />
          </div>

          {/* Label */}
          <div style={{ textAlign: "center", marginTop: "-8px" }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: "0.95rem" }}>
              {phase === "idle"      && "You have 60 seconds to speak"}
              {phase === "recording" && "🔴 Listening... speak clearly"}
              {phase === "done"      && (timeLeft === 0 ? "⏰ Time's up!" : "Recording stopped")}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "4px" }}>
              {phase === "recording" && `${wordCount} words captured`}
              {phase === "done"      && `${wordCount} words · review and submit`}
              {phase === "idle"      && "Use Chrome or Edge for mic support"}
            </div>
          </div>

          {/* Mic Button */}
          {phase !== "done" && (
            <div style={{ position: "relative" }}>
              {phase === "recording" && (
                <>
                  <div style={{ position: "absolute", inset: -14, borderRadius: "50%", border: "2px solid rgba(239,68,68,0.35)", animation: "pulse-ring 1.5s ease-out infinite" }} />
                  <div style={{ position: "absolute", inset: -28, borderRadius: "50%", border: "2px solid rgba(239,68,68,0.15)", animation: "pulse-ring 1.5s 0.5s ease-out infinite" }} />
                </>
              )}
              <motion.button
                onClick={phase === "idle" ? startRecording : stopManually}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.93 }}
                style={{
                  width: "88px", height: "88px", borderRadius: "50%",
                  background: phase === "recording" ? "#ef4444" : "var(--accent)",
                  border: "none", cursor: "pointer", fontSize: "2rem",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: phase === "recording" ? "0 0 32px rgba(239,68,68,0.45)" : "0 0 32px rgba(108,99,255,0.35)",
                  transition: "background 0.2s, box-shadow 0.2s",
                }}>
                {phase === "idle" ? "🎙️" : "⏹"}
              </motion.button>
            </div>
          )}

          {/* Live Transcript */}
          <AnimatePresence>
            {transcript && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ width: "100%", background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "20px" }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: phase === "recording" ? "#ef4444" : "var(--text-muted)", marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
                  {phase === "recording" && (
                    <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#ef4444", display: "inline-block", animation: "pulse-ring 1s ease-out infinite" }} />
                  )}
                  Transcript · {wordCount} words
                </div>
                <div style={{ fontSize: "0.9rem", lineHeight: 1.85, color: "var(--text)" }}>
                  {transcript}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Submit / Retry Row */}
        <AnimatePresence>
          {phase === "done" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <motion.button
                onClick={handleSubmit} disabled={loading}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                style={{ flex: 1, minWidth: "200px", padding: "16px 24px", background: loading ? "var(--accent-dim)" : "var(--accent)", color: "white", border: "none", borderRadius: "var(--radius)", fontFamily: "'Syne', sans-serif", fontSize: "0.95rem", fontWeight: 600, cursor: loading ? "not-allowed" : "pointer" }}>
                {loading ? "AI is evaluating..." : "Submit for Evaluation →"}
              </motion.button>
              <button onClick={startRecording}
                style={{ padding: "16px 20px", background: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", cursor: "pointer" }}>
                🔁 Record Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scoring criteria hint (idle only) */}
        {phase === "idle" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "16px 20px" }}>
            <div style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "12px" }}>
              Scoring Criteria — Total 100 pts
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px" }}>
              {SCORING.map(([icon, label, pts]) => (
                <div key={label} style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "5px" }}>
                  {icon} {label} <span style={{ color: "var(--accent)", fontWeight: 600, marginLeft: "2px" }}>{pts}pts</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
