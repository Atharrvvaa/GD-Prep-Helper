import React, { useState } from "react";
import { motion } from "framer-motion";

const CRITERIA = [
  { key: "contentQuality",  label: "Content Quality",   icon: "📚", desc: "Relevance, depth & accuracy of points", max: 25 },
  { key: "structure",       label: "Structure",          icon: "🏗️", desc: "Organization, intro, flow & conclusion", max: 15 },
  { key: "fluency",         label: "Fluency",            icon: "🌊", desc: "Smooth, natural spoken delivery",        max: 15 },
  { key: "delivery",        label: "Delivery",           icon: "🎙️", desc: "Confidence, pace & tone",               max: 15 },
  { key: "criticalThinking",label: "Critical Thinking",  icon: "🧠", desc: "Analysis, perspectives & insights",      max: 15 },
  { key: "language",        label: "Language",           icon: "📝", desc: "Grammar, vocabulary & articulation",     max: 10 },
  { key: "engagement",      label: "Engagement",         icon: "✨", desc: "Impact and audience interest",           max: 5  },
];

const getGradeColor = (g) => {
  if (g?.startsWith("A")) return "#3ecf8e";
  if (g?.startsWith("B")) return "#6c63ff";
  if (g?.startsWith("C")) return "#f5c842";
  return "#ff6b6b";
};

const scoreColor = (score, max) => {
  const pct = score / max;
  if (pct >= 0.8) return "var(--green)";
  if (pct >= 0.6) return "var(--accent)";
  if (pct >= 0.4) return "var(--gold)";
  return "var(--red)";
};

const ScoreBar = ({ score, max, delay }) => (
  <div style={{ height: "6px", background: "var(--bg)", borderRadius: "3px", overflow: "hidden" }}>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${(score / max) * 100}%` }}
      transition={{ delay, duration: 0.8, ease: "easeOut" }}
      style={{ height: "100%", borderRadius: "3px", background: scoreColor(score, max) }}
    />
  </div>
);

export default function ResultsPage({ navigate, evaluationData, sessionData, userName }) {
  const [activeTab, setActiveTab] = useState("overview");
  const ev = evaluationData?.evaluation;

  if (!ev) return (
    <div style={{ textAlign: "center", padding: "80px", color: "var(--text-muted)" }}>
      No evaluation data found.
    </div>
  );

  const gradeColor = getGradeColor(ev.grade);
  const tabs = [
    { id: "overview",    label: "Overview" },
    { id: "detailed",    label: "Detailed Feedback" },
    { id: "transcript",  label: "Transcript" },
  ];

  return (
    <div style={{ minHeight: "100vh", padding: "32px 20px", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "fixed", inset: 0, background: `radial-gradient(ellipse 50% 30% at 50% 0%, ${gradeColor}10, transparent)`, pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: "800px", width: "100%", display: "flex", flexDirection: "column", gap: "24px" }}>

        {/* Score Hero */}
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          style={{ background: "var(--bg-card)", border: `1px solid ${gradeColor}30`, borderRadius: "var(--radius-lg)", padding: "40px 32px", textAlign: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 0%, ${gradeColor}08, transparent 60%)`, pointerEvents: "none" }} />

          <div style={{ fontSize: "0.78rem", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "20px" }}>
            {userName}'s GD Evaluation · 🎙️ Voice Response
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "40px", flexWrap: "wrap" }}>
            <div>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring", stiffness: 120 }}
                style={{ fontFamily: "'Syne', sans-serif", fontSize: "5rem", fontWeight: 800, color: gradeColor, lineHeight: 1 }}>
                {ev.overallScore}
              </motion.div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>out of 100</div>
            </div>
            <div>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}
                style={{ fontFamily: "'Syne', sans-serif", fontSize: "3.5rem", fontWeight: 800, color: gradeColor }}>
                {ev.grade}
              </motion.div>
              <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>Grade</div>
            </div>
          </div>

          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            style={{ marginTop: "20px", fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.7, maxWidth: "520px", margin: "20px auto 0" }}>
            {ev.verdict}
          </motion.p>
        </motion.div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "4px", background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "4px" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              style={{ flex: 1, padding: "10px", border: "none", borderRadius: "8px", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", fontWeight: 500, cursor: "pointer", transition: "all 0.15s", background: activeTab === t.id ? "var(--bg-elevated)" : "transparent", color: activeTab === t.id ? "var(--text)" : "var(--text-muted)" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === "overview" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

            {/* Score breakdown */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "28px" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "0.82rem", letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "20px" }}>
                Score Breakdown
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                {CRITERIA.map((c, i) => (
                  <div key={c.key}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "7px" }}>
                      <span style={{ fontSize: "0.88rem", color: "var(--text)", display: "flex", alignItems: "center", gap: "8px" }}>
                        {c.icon} {c.label}
                      </span>
                      <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "1rem", color: scoreColor(ev.scores[c.key], c.max) }}>
                        {ev.scores[c.key]}
                        <span style={{ color: "var(--text-muted)", fontSize: "0.72rem", fontWeight: 400 }}>/{c.max}</span>
                      </span>
                    </div>
                    <ScoreBar score={ev.scores[c.key]} max={c.max} delay={0.08 + i * 0.06} />
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Improvements */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              <div style={{ background: "var(--bg-card)", border: "1px solid rgba(62,207,142,0.15)", borderRadius: "var(--radius-lg)", padding: "24px" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--green)", marginBottom: "14px" }}>✓ Strengths</div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {ev.strengths?.map((s, i) => (
                    <li key={i} style={{ fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.55, paddingLeft: "12px", borderLeft: "2px solid var(--green)" }}>{s}</li>
                  ))}
                </ul>
              </div>
              <div style={{ background: "var(--bg-card)", border: "1px solid rgba(245,200,66,0.15)", borderRadius: "var(--radius-lg)", padding: "24px" }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--gold)", marginBottom: "14px" }}>→ To Improve</div>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "10px" }}>
                  {ev.improvements?.map((s, i) => (
                    <li key={i} style={{ fontSize: "0.84rem", color: "var(--text-muted)", lineHeight: 1.55, paddingLeft: "12px", borderLeft: "2px solid var(--gold)" }}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* AI Recommendation */}
            <div style={{ background: "var(--bg-card)", border: "1px solid rgba(108,99,255,0.25)", borderRadius: "var(--radius-lg)", padding: "28px" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--accent)", marginBottom: "14px" }}>
                💡 AI Recommendation — What to Speak & What to Avoid
              </div>
              <p style={{ fontSize: "0.9rem", color: "var(--text)", lineHeight: 1.85 }}>
                {ev.recommendation}
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Detailed Feedback Tab ── */}
        {activeTab === "detailed" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {CRITERIA.map((c, i) => (
              <div key={c.key} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "24px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontSize: "1.2rem" }}>{c.icon}</span>
                    <div>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "0.95rem" }}>{c.label}</div>
                      <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{c.desc}</div>
                    </div>
                  </div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: scoreColor(ev.scores[c.key], c.max) }}>
                    {ev.scores[c.key]}<span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 400 }}>/{c.max}</span>
                  </div>
                </div>
                <ScoreBar score={ev.scores[c.key]} max={c.max} delay={i * 0.05} />
                <p style={{ marginTop: "12px", fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.75 }}>
                  {ev.detailedFeedback?.[c.key]}
                </p>
              </div>
            ))}
          </motion.div>
        )}

        {/* ── Transcript Tab ── */}
        {activeTab === "transcript" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "28px" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: "0.82rem", letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: "16px" }}>
                🎙️ Your Spoken Transcript
              </div>
              <p style={{ fontSize: "0.92rem", lineHeight: 1.9, color: "var(--text)", whiteSpace: "pre-wrap" }}>
                {evaluationData.response}
              </p>
              <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--border)", display: "flex", gap: "20px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  ⏱ Time used: {evaluationData.timeSpent}s of 60s
                </span>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  🗣️ Words spoken: {evaluationData.response?.trim().split(/\s+/).filter(Boolean).length}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", paddingBottom: "40px" }}>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate("landing")}
            style={{ flex: 1, minWidth: "200px", padding: "16px", background: "var(--accent)", color: "white", border: "none", borderRadius: "var(--radius)", fontFamily: "'Syne', sans-serif", fontSize: "0.95rem", fontWeight: 600, cursor: "pointer" }}>
            Practice Another Topic →
          </motion.button>
          <button onClick={() => navigate("response")}
            style={{ padding: "16px 24px", background: "transparent", color: "var(--text-muted)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontFamily: "'DM Sans', sans-serif", fontSize: "0.85rem", cursor: "pointer" }}>
            🔁 Retry This Topic
          </button>
        </div>

      </div>
    </div>
  );
}
