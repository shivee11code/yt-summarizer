import { useState } from "react";
import "./Home.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const LANGUAGES = ["English","Hindi","Spanish","French","German","Japanese","Arabic","Portuguese","Russian","Chinese"];
const LENGTHS = [
  { value: "short",    label: "Quick", desc: "3–5 bullets" },
  { value: "medium",   label: "Standard", desc: "2–3 paragraphs" },
  { value: "detailed", label: "Deep dive", desc: "Full breakdown" },
];

export default function Home({ onResult, loading, setLoading }) {
  const [url, setUrl]           = useState("");
  const [language, setLanguage] = useState("English");
  const [length, setLength]     = useState("medium");
  const [error, setError]       = useState("");

  const handleSubmit = async () => {
    if (!url.trim()) { setError("Paste a YouTube URL to get started."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, language, summary_length: length }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Something went wrong");
      }
      const data = await res.json();
      onResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home">
      {/* Noise overlay */}
      <div className="noise" />

      {/* Glow orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      {/* Nav */}
      <nav className="nav fade-up">
        <div className="nav-logo">
          <span className="logo-icon">▶</span>
          <span>SummarAI</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="https://github.com" target="_blank" rel="noreferrer">GitHub ↗</a>
        </div>
      </nav>

      {/* Hero */}
      <main className="hero">
        <div className="hero-tag fade-up">
          <span className="dot" /> AI-Powered · Final Year Project
        </div>

        <h1 className="hero-title fade-up fade-up-1">
          Every video.<br />
          <span className="accent-text">Instantly understood.</span>
        </h1>

        <p className="hero-sub fade-up fade-up-2">
          Paste any YouTube URL. Get summaries, chapters, quizzes,<br />
          sentiment analysis, and chat — in any language.
        </p>

        {/* Input box */}
        <div className="input-card fade-up fade-up-3">
          <div className="url-row">
            <span className="yt-icon">▶</span>
            <input
              type="text"
              placeholder="https://youtube.com/watch?v=..."
              value={url}
              onChange={e => { setUrl(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              className="url-input"
            />
            {url && (
              <button className="clear-btn" onClick={() => setUrl("")}>✕</button>
            )}
          </div>

          <div className="options-row">
            <div className="option-group">
              <label>Language</label>
              <select value={language} onChange={e => setLanguage(e.target.value)}>
                {LANGUAGES.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>

            <div className="option-group">
              <label>Summary length</label>
              <div className="length-pills">
                {LENGTHS.map(l => (
                  <button
                    key={l.value}
                    className={`length-pill ${length === l.value ? "active" : ""}`}
                    onClick={() => setLength(l.value)}
                  >
                    {l.label}
                    <span>{l.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && <p className="error-msg">⚠ {error}</p>}

          <button
            className={`submit-btn ${loading ? "loading" : ""}`}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                Analyzing video...
              </>
            ) : (
              <>Analyze Video →</>
            )}
          </button>
        </div>

        {/* Feature pills */}
        <div className="feature-pills fade-up fade-up-4" id="features">
          {["📋 Smart Summary","📍 Auto Chapters","🧠 Quiz Generator","💬 Chat with Video","🌐 10+ Languages","😐 Sentiment Map"].map(f => (
            <span key={f} className="feature-pill">{f}</span>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>Built with Claude API · FastAPI · React · Deployed on Vercel + Railway</p>
      </footer>
    </div>
  );
}
