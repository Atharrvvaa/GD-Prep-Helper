import React, { useState } from "react";
import { motion } from "framer-motion";
import { generateTopic } from "../utils/api";
import { toast } from "react-toastify";
import styled, { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
  @keyframes pulse-ring { 0%{transform:scale(1);opacity:0.6} 100%{transform:scale(1.4);opacity:0} }
  @keyframes grain {
    0%,100%{transform:translate(0,0)}
    10%{transform:translate(-2%,-3%)}
    30%{transform:translate(3%,-1%)}
    50%{transform:translate(-1%,3%)}
    70%{transform:translate(2%,1%)}
    90%{transform:translate(-3%,2%)}
  }
`;

const Wrap = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: fixed; inset: 0;
    background: radial-gradient(ellipse 80% 50% at 50% -10%, rgba(108,99,255,0.18), transparent),
                radial-gradient(ellipse 40% 30% at 80% 80%, rgba(62,207,142,0.06), transparent);
    pointer-events: none;
    z-index: 0;
  }
`;

const Grid = styled.div`
  position: fixed; inset: 0;
  background-image: linear-gradient(var(--border) 1px, transparent 1px),
                    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 60px 60px;
  opacity: 0.2;
  pointer-events: none;
  z-index: 0;
`;

const Content = styled.div`
  position: relative; z-index: 1;
  max-width: 640px; width: 100%;
  display: flex; flex-direction: column; align-items: center; gap: 40px;
`;

const Badge = styled(motion.div)`
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 16px;
  background: var(--accent-glow);
  border: 1px solid rgba(108,99,255,0.3);
  border-radius: 100px;
  font-size: 12px; font-weight: 500; color: #9d97ff;
  letter-spacing: 0.06em; text-transform: uppercase;
`;

const Dot = styled.span`
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--accent);
  display: inline-block;
  position: relative;
  &::after {
    content: ''; position: absolute; inset: -3px;
    border-radius: 50%; border: 1px solid var(--accent);
    animation: pulse-ring 1.5s ease-out infinite;
  }
`;

const Heading = styled(motion.h1)`
  font-size: clamp(2.8rem, 6vw, 4.2rem);
  font-weight: 800;
  text-align: center;
  line-height: 1.1;
  letter-spacing: -0.04em;
  color: var(--text);
  span { color: var(--accent); }
`;

const Sub = styled(motion.p)`
  font-size: 1.05rem;
  color: var(--text-muted);
  text-align: center;
  line-height: 1.7;
  max-width: 480px;
`;

const Card = styled(motion.div)`
  width: 100%;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 32px;
  display: flex; flex-direction: column; gap: 24px;
`;

const Label = styled.label`
  font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
  text-transform: uppercase; color: var(--text-muted);
  display: block; margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px 16px;
  font-size: 0.95rem;
  font-family: 'DM Sans', sans-serif;
  color: var(--text);
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  &:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--accent-glow);
  }
  &::placeholder { color: var(--text-dim); }
`;

const Grid2 = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  @media(max-width: 500px) { grid-template-columns: 1fr; }
`;

const SegGroup = styled.div`
  display: flex; gap: 8px; flex-wrap: wrap;
`;

const Seg = styled.button`
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.82rem; font-weight: 500;
  font-family: 'DM Sans', sans-serif;
  border: 1px solid ${p => p.active ? "var(--accent)" : "var(--border)"};
  background: ${p => p.active ? "var(--accent-glow)" : "var(--bg)"};
  color: ${p => p.active ? "#a09dff" : "var(--text-muted)"};
  cursor: pointer;
  transition: all 0.15s;
  &:hover { border-color: var(--border-bright); color: var(--text); }
`;

const Btn = styled(motion.button)`
  width: 100%;
  padding: 16px;
  background: var(--accent);
  color: white;
  border: none;
  border-radius: var(--radius);
  font-size: 1rem; font-weight: 600;
  font-family: 'Syne', sans-serif;
  cursor: pointer;
  letter-spacing: 0.02em;
  position: relative;
  overflow: hidden;
  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.1), transparent);
  }
`;

const Stats = styled.div`
  display: flex; gap: 32px; justify-content: center; flex-wrap: wrap;
`;

const Stat = styled(motion.div)`
  text-align: center;
  .num { font-family: 'Syne', sans-serif; font-size: 2rem; font-weight: 800; color: var(--text); }
  .lbl { font-size: 0.75rem; color: var(--text-muted); letter-spacing: 0.04em; margin-top: 2px; }
`;

const CATEGORIES = ["general", "business", "technology", "society", "economics"];
const DIFFICULTIES = ["easy", "medium", "hard"];

export default function LandingPage({ navigate, userName, setUserName }) {
  const [category, setCategory] = useState("general");
  const [difficulty, setDifficulty] = useState("medium");
  const [loading, setLoading] = useState(false);

  const handleStart = async () => {
    if (!userName.trim()) { toast.error("Please enter your name"); return; }
    setLoading(true);
    try {
      const res = await generateTopic(category, difficulty);
      navigate("topic", res.data);
    } catch {
      toast.error("Failed to generate topic. Check your API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <GlobalStyle />
      <Wrap>
        <Grid />
        <Content>
          <Badge initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Dot /> AI-Powered GD Coach
          </Badge>

          <Heading initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, type: "spring" }}>
            Master Group<br /><span>Discussions</span>
          </Heading>

          <Sub initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
            Practice with AI-generated topics, get evaluated on structure, content &amp; clarity. Ace your MBA and corporate GDs.
          </Sub>

          <Card initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, type: "spring" }}>
            <div>
              <Label>Your Name</Label>
              <Input
                placeholder="Enter your name"
                value={userName}
                onChange={e => setUserName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleStart()}
              />
            </div>

            <Grid2>
              <div>
                <Label>Category</Label>
                <SegGroup>
                  {CATEGORIES.map(c => (
                    <Seg key={c} active={category === c ? 1 : 0} onClick={() => setCategory(c)}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </Seg>
                  ))}
                </SegGroup>
              </div>
              <div>
                <Label>Difficulty</Label>
                <SegGroup>
                  {DIFFICULTIES.map(d => (
                    <Seg key={d} active={difficulty === d ? 1 : 0} onClick={() => setDifficulty(d)}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </Seg>
                  ))}
                </SegGroup>
              </div>
            </Grid2>

            <Btn
              onClick={handleStart}
              disabled={loading}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? "Generating Topic..." : "Start GD Practice →"}
            </Btn>
          </Card>

          <Stats>
            {[["6", "Evaluation Criteria"], ["AI", "Powered Feedback"], ["∞", "Practice Topics"]].map(([num, lbl], i) => (
              <Stat key={lbl} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.1 }}>
                <div className="num">{num}</div>
                <div className="lbl">{lbl}</div>
              </Stat>
            ))}
          </Stats>
        </Content>
      </Wrap>
    </>
  );
}
