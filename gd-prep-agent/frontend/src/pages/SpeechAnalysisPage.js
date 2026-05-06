import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { analyzeSpeech } from "../utils/api";
import { toast } from "react-toastify";

const CRITERIA = [
  { key: "structure", label: "Structure", icon: "🏗️", desc: "Organization & Flow" },
  { key: "clarity",   label: "Clarity",   icon: "💡", desc: "Expression & Delivery" },
  { key: "concept",   label: "Concept",   icon: "🧠", desc: "Knowledge & Depth" },
  { key: "reasoning", label: "Reasoning", icon: "⚖️", desc: "Logic & Arguments" },
];

const scoreColor = (s) =>
  s >= 8 ? "var(--green)" : s >= 6 ? "var(--gold)" : "var(--red)";

export default function SpeechAnalysisPage({ navigate, sessionData, userName }) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const recognitionRef = useRef(null);
  const finalRef = useRef("");
  const isRecordingRef = useRef(false);

  const supported =
    typeof window !== "undefined" &&
    (window.SpeechRecognition || window.webkitSpeechRecognition);

  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR();
    r.continuous = true;
    r.interimResults = true;
    r.lang = "en-US";

    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          finalRef.current += e.results[i][0].transcript + " ";
        } else {
          interim += e.results[i][0].transcript;
        }
      }
      setTranscript(finalRef.current + interim);
    };

    r.onerror = (e) => {
      if (e.error !== "no-speech") toast.error("Microphone error: " + e.error);
    };

    // Auto-restart on silence so recording stays continuous
    r.onend = () => {
      if (isRecordingRef.current) r.start();
    };

    r.start();
    recognitionRef.current = r;
    isRecordingRef.current = true;
    setIsRecording(true);
  };

  const stopRecording = () => {
    isRecordingRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleAnalyze = async () => {
    if (transcript.trim().split(/\s+/).filter(Boolean).length < 10) {
      toast.error("Please speak at least a few sentences before analyzing");
      return;
    }
    if (isRecording) stopRecording();
    setLoading(true);
    try {
      const res = await analyzeSpeech(sessionData?.sessionId, transcript.trim());
      setAnalysis(res.data.analysis);
    } catch {
      toast.error("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    finalRef.current = "";
    setTranscript("");
    setAnalysis(null);
  };

  const wordCount = transcript.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "32px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          position: "fixed",
          inset: 0,
          background:
            "radial-gradient(ellipse 50% 30% at 50% 0%, rgba(108,99,255,0.07), transparent)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: "800px",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: "1.4rem",
                fontWeight: 700,
              }}
            >
              🎤 Voice Analysis
            </div>
            <div
              style={{
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                marginTop: "2px",
              }}
            >
              {sessionData?.topic || "Open-ended speech practice"}
            </div>
          </div>
          <button
            onClick={() => navigate("response")}
            style={{
              padding: "10px 16px",
              background: "transparent",
              color: "var(--text-muted)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            ← Back
          </button>
        </motion.div>

        {/* Recorder Panel */}
        <AnimatePresence>
          {!analysis && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: 0.1 }}
              style={{
                background: "var(--bg-card)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-lg)",
                padding: "40px 32px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "28px",
              }}
            >
              {!supported ? (
                <div
                  style={{
                    color: "var(--red)",
                    textAlign: "center",
                    lineHeight: 1.7,
                  }}
                >
                  Speech recognition is not supported in this browser.
                  <br />
                  Please use <strong>Chrome</strong> or <strong>Edge</strong>.
                </div>
              ) : (
                <>
                  {/* Mic Button */}
                  <div style={{ position: "relative" }}>
                    {isRecording && (
                      <>
                        <div
                          style={{
                            position: "absolute",
                            inset: -14,
                            borderRadius: "50%",
                            border: "2px solid rgba(239,68,68,0.35)",
                            animation: "pulse-ring 1.5s ease-out infinite",
                          }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            inset: -28,
                            borderRadius: "50%",
                            border: "2px solid rgba(239,68,68,0.15)",
                            animation: "pulse-ring 1.5s 0.5s ease-out infinite",
                          }}
                        />
                      </>
                    )}
                    <motion.button
                      onClick={isRecording ? stopRecording : startRecording}
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.94 }}
                      style={{
                        width: "96px",
                        height: "96px",
                        borderRadius: "50%",
                        background: isRecording ? "#ef4444" : "var(--accent)",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "2rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: isRecording
                          ? "0 0 32px rgba(239,68,68,0.4)"
                          : "0 0 32px rgba(108,99,255,0.3)",
                        transition: "background 0.2s, box-shadow 0.2s",
                      }}
                    >
                      {isRecording ? "⏹" : "🎙️"}
                    </motion.button>
                  </div>

                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontFamily: "'Syne', sans-serif",
                        fontWeight: 600,
                        fontSize: "1rem",
                      }}
                    >
                      {isRecording
                        ? "Listening... Click to stop"
                        : transcript
                        ? "Recording paused"
                        : "Click to start speaking"}
                    </div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        marginTop: "4px",
                      }}
                    >
                      {isRecording
                        ? `${wordCount} words captured so far`
                        : "Speak clearly about the GD topic above"}
                    </div>
                  </div>
                </>
              )}

              {/* Live Transcript */}
              {transcript && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{
                    width: "100%",
                    background: "var(--bg)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    padding: "20px",
                    minHeight: "120px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      color: isRecording ? "#ef4444" : "var(--text-muted)",
                      marginBottom: "10px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    {isRecording && (
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          background: "#ef4444",
                          display: "inline-block",
                          animation: "pulse-ring 1s ease-out infinite",
                        }}
                      />
                    )}
                    Live Transcript · {wordCount} words
                  </div>
                  <div
                    style={{
                      fontSize: "0.92rem",
                      lineHeight: 1.8,
                      color: "var(--text)",
                    }}
                  >
                    {transcript}
                  </div>
                </motion.div>
              )}

              {/* Action Buttons */}
              {transcript && !isRecording && (
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    width: "100%",
                    flexWrap: "wrap",
                  }}
                >
                  <motion.button
                    onClick={handleAnalyze}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      flex: 1,
                      minWidth: "200px",
                      padding: "14px 24px",
                      background: loading
                        ? "var(--accent-dim)"
                        : "var(--accent)",
                      color: "white",
                      border: "none",
                      borderRadius: "var(--radius)",
                      fontFamily: "'Syne', sans-serif",
                      fontSize: "0.95rem",
                      fontWeight: 600,
                      cursor: loading ? "not-allowed" : "pointer",
                    }}
                  >
                    {loading ? "Analyzing with AI..." : "Analyze Speech →"}
                  </motion.button>
                  <button
                    onClick={startRecording}
                    style={{
                      padding: "14px 20px",
                      background: "var(--bg-elevated)",
                      color: "var(--text-muted)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    + Continue Speaking
                  </button>
                  <button
                    onClick={handleReset}
                    style={{
                      padding: "14px 20px",
                      background: "transparent",
                      color: "var(--text-muted)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    Clear
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Analysis Results */}
        <AnimatePresence>
          {analysis && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              {/* 4 Criteria Cards */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "12px",
                }}
              >
                {CRITERIA.map(({ key, label, icon, desc }, idx) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    style={{
                      background: "var(--bg-card)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      padding: "20px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        marginBottom: "14px",
                      }}
                    >
                      <span style={{ fontSize: "1.2rem" }}>{icon}</span>
                      <div>
                        <div
                          style={{
                            fontFamily: "'Syne', sans-serif",
                            fontWeight: 600,
                            fontSize: "0.9rem",
                          }}
                        >
                          {label}
                        </div>
                        <div
                          style={{
                            fontSize: "0.68rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {desc}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        fontFamily: "'Syne', sans-serif",
                        fontSize: "2.2rem",
                        fontWeight: 800,
                        color: scoreColor(analysis.scores[key]),
                        lineHeight: 1,
                      }}
                    >
                      {analysis.scores[key]}
                      <span
                        style={{
                          fontSize: "1rem",
                          color: "var(--text-muted)",
                          fontWeight: 400,
                        }}
                      >
                        /10
                      </span>
                    </div>

                    {/* Score bar */}
                    <div
                      style={{
                        height: "4px",
                        background: "var(--bg)",
                        borderRadius: "2px",
                        marginTop: "10px",
                        overflow: "hidden",
                      }}
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${analysis.scores[key] * 10}%` }}
                        transition={{ duration: 0.8, delay: idx * 0.08 + 0.2 }}
                        style={{
                          height: "100%",
                          borderRadius: "2px",
                          background: scoreColor(analysis.scores[key]),
                        }}
                      />
                    </div>

                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        marginTop: "12px",
                        lineHeight: 1.6,
                      }}
                    >
                      {analysis.feedback[key]}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Overall Score */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--accent)",
                  borderRadius: "var(--radius-lg)",
                  padding: "24px 28px",
                  display: "flex",
                  alignItems: "center",
                  gap: "28px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "0.68rem",
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    Overall Score
                  </div>
                  <div
                    style={{
                      fontFamily: "'Syne', sans-serif",
                      fontSize: "3.2rem",
                      fontWeight: 800,
                      color: "var(--accent)",
                      lineHeight: 1,
                    }}
                  >
                    {analysis.overallScore}
                    <span
                      style={{
                        fontSize: "1.2rem",
                        color: "var(--text-muted)",
                        fontWeight: 400,
                      }}
                    >
                      /100
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "'Syne', sans-serif",
                      fontSize: "3rem",
                      fontWeight: 800,
                      color: scoreColor((analysis.overallScore - 10) / 10),
                    }}
                  >
                    {analysis.grade}
                  </div>
                  <div
                    style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}
                  >
                    Grade
                  </div>
                </div>

                <div
                  style={{
                    flex: 1,
                    minWidth: "180px",
                    fontStyle: "italic",
                    fontSize: "0.88rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.7,
                    borderLeft: "2px solid var(--border)",
                    paddingLeft: "20px",
                  }}
                >
                  "{analysis.verdict}"
                </div>
              </motion.div>

              {/* Strengths & Improvements */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}
              >
                {[
                  {
                    title: "✓ Strengths",
                    color: "var(--green)",
                    items: analysis.strengths,
                  },
                  {
                    title: "↑ Improvements",
                    color: "var(--gold)",
                    items: analysis.improvements,
                  },
                ].map(({ title, color, items }) => (
                  <div
                    key={title}
                    style={{
                      background: "var(--bg-card)",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius)",
                      padding: "20px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        letterSpacing: "0.07em",
                        textTransform: "uppercase",
                        color,
                        marginBottom: "12px",
                      }}
                    >
                      {title}
                    </div>
                    {items?.map((item, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: "0.82rem",
                          color: "var(--text-muted)",
                          lineHeight: 1.6,
                          marginBottom: "8px",
                          paddingLeft: "12px",
                          borderLeft: `2px solid ${color}`,
                        }}
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                ))}
              </motion.div>

              {/* Transcript used for analysis */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  padding: "20px",
                }}
              >
                <div
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    color: "var(--text-muted)",
                    marginBottom: "10px",
                  }}
                >
                  Analyzed Transcript · {wordCount} words
                </div>
                <div
                  style={{
                    fontSize: "0.88rem",
                    color: "var(--text-muted)",
                    lineHeight: 1.75,
                  }}
                >
                  {transcript}
                </div>
              </motion.div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <motion.button
                  onClick={handleReset}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  style={{
                    flex: 1,
                    padding: "14px 24px",
                    background: "var(--accent)",
                    color: "white",
                    border: "none",
                    borderRadius: "var(--radius)",
                    fontFamily: "'Syne', sans-serif",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  🎤 Try Again
                </motion.button>
                <button
                  onClick={() => navigate("landing")}
                  style={{
                    padding: "14px 20px",
                    background: "transparent",
                    color: "var(--text-muted)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  ← Home
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
