import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

const styles = {
  wrap: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
    position: "relative",
  },
  glow: {
    position: "fixed", inset: 0,
    background: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(245,200,66,0.08), transparent)",
    pointerEvents: "none", zIndex: 0,
  },
  content: {
    position: "relative", zIndex: 1,
    maxWidth: "700px", width: "100%",
    display: "flex", flexDirection: "column", gap: "24px",
  },
  topBar: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    flexWrap: "wrap", gap: "12px",
  },
  badge: (color) => ({
    display: "inline-flex", alignItems: "center", gap: "6px",
    padding: "6px 14px",
    background: color === "gold" ? "rgba(245,200,66,0.1)" : "rgba(108,99,255,0.1)",
    border: `1px solid ${color === "gold" ? "rgba(245,200,66,0.3)" : "rgba(108,99,255,0.3)"}`,
    borderRadius: "100px",
    fontSize: "11px", fontWeight: 600, letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: color === "gold" ? "#f5c842" : "#9d97ff",
  }),
  card: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: "32px",
  },
  topicLabel: {
    fontSize: "11px", fontWeight: 600, letterSpacing: "0.1em",
    textTransform: "uppercase", color: "var(--text-muted)",
    marginBottom: "12px",
  },
  topic: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "clamp(1.4rem, 3vw, 2rem)",
    fontWeight: 700,
    lineHeight: 1.3,
    color: "var(--text)",
    marginBottom: "16px",
  },
  context: {
    fontSize: "0.9rem",
    color: "var(--text-muted)",
    lineHeight: 1.7,
    borderLeft: "2px solid var(--accent)",
    paddingLeft: "16px",
  },
  pointsCard: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    padding: "28px",
  },
  pointsTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "0.85rem", fontWeight: 700,
    letterSpacing: "0.06em", textTransform: "uppercase",
    color: "var(--text-muted)", marginBottom: "16px",
  },
  pointsList: {
    display: "flex", flexDirection: "column", gap: "10px",
    listStyle: "none",
  },
  point: {
    display: "flex", alignItems: "flex-start", gap: "12px",
    fontSize: "0.9rem", color: "var(--text)",
    lineHeight: 1.6,
  },
  pointDot: {
    width: "6px", height: "6px", borderRadius: "50%",
    background: "var(--green)", marginTop: "8px", flexShrink: 0,
  },
  timerCard: {
    background: "var(--bg-elevated)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: "20px 28px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    flexWrap: "wrap", gap: "16px",
  },
  timerText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "2.5rem", fontWeight: 800,
    color: "var(--text)",
    letterSpacing: "-0.03em",
  },
  timerLabel: {
    fontSize: "0.8rem", color: "var(--text-muted)",
    marginTop: "2px",
  },
  btnRow: {
    display: "flex", gap: "12px", flexWrap: "wrap",
  },
  btnPrimary: {
    flex: 1, minWidth: "200px",
    padding: "16px 24px",
    background: "var(--accent)",
    color: "white",
    border: "none", borderRadius: "var(--radius)",
    fontFamily: "'Syne', sans-serif",
    fontSize: "0.95rem", fontWeight: 600,
    cursor: "pointer", letterSpacing: "0.02em",
  },
  btnSecondary: {
    padding: "16px 24px",
    background: "transparent",
    color: "var(--text-muted)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "0.9rem", fontWeight: 500,
    cursor: "pointer",
  },
};

export default function TopicPage({ navigate, sessionData, userName }) {
  const [timeLeft, setTimeLeft] = useState(60);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    if (timeLeft <= 0) { navigate("response"); return; }
    const t = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(t);
  }, [started, timeLeft, navigate]);

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const pct = timeLeft / 60;
  const timerColor = timeLeft > 30 ? "var(--green)" : timeLeft > 15 ? "var(--gold)" : "var(--red)";

  return (
    <div style={styles.wrap}>
      <div style={styles.glow} />
      <div style={styles.content}>
        <motion.div style={styles.topBar} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <span style={styles.badge("gold")}>📋 Your Topic</span>
          <div style={{ display: "flex", gap: "8px" }}>
            <span style={styles.badge("purple")}>{sessionData?.category}</span>
            <span style={styles.badge("purple")}>{sessionData?.difficulty}</span>
          </div>
        </motion.div>

        <motion.div style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div style={styles.topicLabel}>Group Discussion Topic</div>
          <div style={styles.topic}>{sessionData?.topic}</div>
          <div style={styles.context}>{sessionData?.context}</div>
        </motion.div>

        <motion.div style={styles.pointsCard} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={styles.pointsTitle}>💡 Key Angles to Consider</div>
          <ul style={styles.pointsList}>
            {sessionData?.keyPoints?.map((pt, i) => (
              <motion.li key={i} style={styles.point} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.08 }}>
                <span style={styles.pointDot} />
                {pt}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div style={styles.timerCard} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
          <div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {started ? "Preparation Time Left" : "Prep Time"}
            </div>
            <div style={{ ...styles.timerText, color: started ? timerColor : "var(--text)" }}>
              {fmt(timeLeft)}
            </div>
            <div style={styles.timerLabel}>Use this time to structure your thoughts</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "center" }}>
            <svg width="60" height="60" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="24" fill="none" stroke="var(--border)" strokeWidth="4" />
              <circle
                cx="30" cy="30" r="24" fill="none"
                stroke={timerColor}
                strokeWidth="4"
                strokeDasharray={`${150.8 * pct} 150.8`}
                strokeLinecap="round"
                transform="rotate(-90 30 30)"
                style={{ transition: "stroke-dasharray 1s linear, stroke 0.5s" }}
              />
            </svg>
          </div>
        </motion.div>

        <motion.div style={styles.btnRow} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          {!started ? (
            <motion.button style={styles.btnPrimary} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => setStarted(true)}>
              Start Preparation Timer →
            </motion.button>
          ) : (
            <motion.button style={styles.btnPrimary} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate("response")}>
              I'm Ready — Start Speaking →
            </motion.button>
          )}
          <button style={styles.btnSecondary} onClick={() => navigate("landing")}>← Back</button>
        </motion.div>
      </div>
    </div>
  );
}
