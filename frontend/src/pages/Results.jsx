import { useState } from "react";
import "./Results.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const TABS = ["Summary", "Chapters", "Quiz", "Chat", "Sentiment"];

export default function Results({ data, onBack }) {
  const [tab, setTab] = useState("Summary");
  const [quizIdx, setQuizIdx]   = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore]       = useState(0);
  const [done, setDone]         = useState(false);
  const [chatQ, setChatQ]       = useState("");
  const [chatA, setChatA]       = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [translating, setTranslating] = useState(false);
  const [translated, setTranslated]   = useState("");
  const [transLang, setTransLang]     = useState("Hindi");

  const LANGUAGES = ["Hindi","Spanish","French","German","Japanese","Arabic","Portuguese","Russian","Chinese"];

  const sentColor = data.sentiment?.overall === "positive"
    ? "var(--green)" : data.sentiment?.overall === "negative"
    ? "var(--red)" : "var(--blue)";

  // --- Quiz logic ---
  const quiz = data.quiz || [];
  const current = quiz[quizIdx];

  const handleAnswer = (opt) => {
    if (revealed) return;
    setSelected(opt);
    setRevealed(true);
    if (opt.startsWith(current.answer)) setScore(s => s + 1);
  };

  const nextQ = () => {
    if (quizIdx + 1 >= quiz.length) { setDone(true); return; }
    setQuizIdx(i => i + 1);
    setSelected(null);
    setRevealed(false);
  };

  const restartQuiz = () => {
    setQuizIdx(0); setSelected(null);
    setRevealed(false); setScore(0); setDone(false);
  };

  // --- Chat logic ---
  const sendChat = async () => {
    if (!chatQ.trim()) return;
    const q = chatQ;
    setChatQ("");
    setChatLoading(true);
    setChatHistory(h => [...h, { role: "user", text: q }]);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: "", question: q, transcript: data.transcript }),
      });
      const d = await res.json();
      setChatHistory(h => [...h, { role: "ai", text: d.answer }]);
    } catch {
      setChatHistory(h => [...h, { role: "ai", text: "Sorry, something went wrong." }]);
    } finally {
      setChatLoading(false);
    }
  };

  // --- Translate ---
  const handleTranslate = async () => {
    setTranslating(true);
    setTranslated("");
    try {
      const res = await fetch(`${API}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary: data.summary, language: transLang }),
      });
      const d = await res.json();
      setTranslated(d.translated);
    } catch { setTranslated("Translation failed."); }
    finally { setTranslating(false); }
  };

  return (
    <div className="results">
      <div className="noise" />
      <div className="orb orb-r" />

      {/* Top bar */}
      <div className="results-topbar">
        <button className="back-btn" onClick={onBack}>← New video</button>
        <div className="video-meta">
          <img
            src={`https://img.youtube.com/vi/${data.video_id}/mqdefault.jpg`}
            alt="thumbnail"
            className="thumb"
          />
          <div>
            <h2 className="video-title">{data.title || "Video Summary"}</h2>
            <div className="video-tags">
              {(data.tags || []).slice(0,4).map(t => (
                <span key={t} className="tag">{t}</span>
              ))}
              {data.difficulty_level && (
                <span className={`badge badge-${data.difficulty_level === "beginner" ? "green" : data.difficulty_level === "advanced" ? "red" : "blue"}`}>
                  {data.difficulty_level}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-row">
        {TABS.map(t => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? "active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="tab-content">

        {/* ── SUMMARY ── */}
        {tab === "Summary" && (
          <div className="summary-grid fade-up">
            <div className="card summary-card">
              <h3>Summary</h3>
              <p className="summary-text">{data.summary}</p>
              <div className="translate-row">
                <select value={transLang} onChange={e => setTransLang(e.target.value)}>
                  {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                </select>
                <button className="mini-btn" onClick={handleTranslate} disabled={translating}>
                  {translating ? "Translating…" : "Translate →"}
                </button>
              </div>
              {translated && (
                <div className="translated-box">
                  <p className="translated-label">Translated ({transLang})</p>
                  <p className="translated-text">{translated}</p>
                </div>
              )}
            </div>

            <div className="side-cards">
              <div className="card key-points-card">
                <h3>Key Points</h3>
                <ul className="key-points">
                  {(data.key_points || []).map((p, i) => (
                    <li key={i}>
                      <span className="kp-num">{i + 1}</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card sentiment-mini">
                <h3>Sentiment</h3>
                <div className="sent-row">
                  <div className="sent-dot" style={{ background: sentColor }} />
                  <span style={{ color: sentColor, fontWeight: 600, textTransform: "capitalize" }}>
                    {data.sentiment?.overall}
                  </span>
                  <span className="sent-tone">{data.sentiment?.tone}</span>
                </div>
                <div className="sent-bar-bg">
                  <div
                    className="sent-bar-fill"
                    style={{ width: `${(data.sentiment?.score || 0) * 100}%`, background: sentColor }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── CHAPTERS ── */}
        {tab === "Chapters" && (
          <div className="chapters-list fade-up">
            {(data.chapters || []).length === 0 ? (
              <div className="card empty-state">No chapters detected for this video.</div>
            ) : (
              (data.chapters || []).map((ch, i) => (
                <div key={i} className="chapter-item card">
                  <div className="chapter-left">
                    <span className="chapter-ts">{ch.timestamp}</span>
                    <div className="chapter-line" />
                  </div>
                  <div className="chapter-body">
                    <h4 className="chapter-title">{ch.title}</h4>
                    <p className="chapter-desc">{ch.description}</p>
                  </div>
                  <span className="chapter-num">{String(i + 1).padStart(2, "0")}</span>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── QUIZ ── */}
        {tab === "Quiz" && (
          <div className="quiz-wrap fade-up">
            {quiz.length === 0 ? (
              <div className="card empty-state">No quiz generated for this video.</div>
            ) : done ? (
              <div className="card quiz-done">
                <div className="quiz-score-circle">
                  <span className="score-num">{score}</span>
                  <span className="score-total">/{quiz.length}</span>
                </div>
                <h3>Quiz Complete!</h3>
                <p>{score === quiz.length ? "Perfect score! 🎉" : score >= quiz.length / 2 ? "Good job! Keep learning." : "Keep watching and try again."}</p>
                <button className="mini-btn" onClick={restartQuiz}>Retry Quiz ↺</button>
              </div>
            ) : (
              <div className="card quiz-card">
                <div className="quiz-header">
                  <span className="quiz-progress">{quizIdx + 1} / {quiz.length}</span>
                  <div className="quiz-bar">
                    <div className="quiz-bar-fill" style={{ width: `${((quizIdx) / quiz.length) * 100}%` }} />
                  </div>
                </div>
                <p className="quiz-question">{current.question}</p>
                <div className="quiz-options">
                  {(current.options || []).map((opt, i) => {
                    let cls = "quiz-option";
                    if (revealed) {
                      if (opt.startsWith(current.answer)) cls += " correct";
                      else if (opt === selected) cls += " wrong";
                    } else if (selected === opt) cls += " selected";
                    return (
                      <button key={i} className={cls} onClick={() => handleAnswer(opt)}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {revealed && (
                  <div className="quiz-explanation">
                    <strong>Explanation:</strong> {current.explanation}
                  </div>
                )}
                {revealed && (
                  <button className="mini-btn next-btn" onClick={nextQ}>
                    {quizIdx + 1 >= quiz.length ? "See Results →" : "Next Question →"}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── CHAT ── */}
        {tab === "Chat" && (
          <div className="chat-wrap fade-up">
            <div className="card chat-card">
              <div className="chat-header">
                <span className="chat-dot" />
                Chat with this video
              </div>
              <div className="chat-history">
                {chatHistory.length === 0 && (
                  <div className="chat-empty">
                    <p>Ask anything about this video</p>
                    <div className="suggested-qs">
                      {["What is the main argument?","Give me 3 actionable takeaways","Who is this video for?"].map(q => (
                        <button key={q} className="suggest-q" onClick={() => { setChatQ(q); }}>
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {chatHistory.map((m, i) => (
                  <div key={i} className={`chat-msg ${m.role}`}>
                    <span className="chat-role">{m.role === "user" ? "You" : "AI"}</span>
                    <p>{m.text}</p>
                  </div>
                ))}
                {chatLoading && (
                  <div className="chat-msg ai">
                    <span className="chat-role">AI</span>
                    <span className="typing-dots"><span /><span /><span /></span>
                  </div>
                )}
              </div>
              <div className="chat-input-row">
                <input
                  type="text"
                  placeholder="Ask a question about this video…"
                  value={chatQ}
                  onChange={e => setChatQ(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendChat()}
                  className="chat-input"
                />
                <button className="send-btn" onClick={sendChat} disabled={chatLoading}>→</button>
              </div>
            </div>
          </div>
        )}

        {/* ── SENTIMENT ── */}
        {tab === "Sentiment" && (
          <div className="sentiment-detail fade-up">
            <div className="card sent-card">
              <h3>Sentiment Analysis</h3>
              <div className="sent-detail-grid">
                <div className="sent-stat">
                  <span className="sent-stat-label">Overall Tone</span>
                  <span className="sent-stat-val" style={{ color: sentColor }}>
                    {data.sentiment?.overall || "N/A"}
                  </span>
                </div>
                <div className="sent-stat">
                  <span className="sent-stat-label">Content Type</span>
                  <span className="sent-stat-val">{data.sentiment?.tone || "N/A"}</span>
                </div>
                <div className="sent-stat">
                  <span className="sent-stat-label">Confidence Score</span>
                  <span className="sent-stat-val">{Math.round((data.sentiment?.score || 0) * 100)}%</span>
                </div>
                <div className="sent-stat">
                  <span className="sent-stat-label">Difficulty</span>
                  <span className="sent-stat-val">{data.difficulty_level || "N/A"}</span>
                </div>
              </div>

              <div className="sent-gauge-wrap">
                <div className="sent-gauge-labels">
                  <span>Negative</span><span>Neutral</span><span>Positive</span>
                </div>
                <div className="sent-gauge-track">
                  <div
                    className="sent-gauge-thumb"
                    style={{
                      left: `calc(${(data.sentiment?.score || 0.5) * 100}% - 10px)`,
                      background: sentColor
                    }}
                  />
                </div>
              </div>

              <div className="sent-tags-section">
                <p className="sent-tags-label">Topics Detected</p>
                <div className="sent-tags-row">
                  {(data.tags || []).map(t => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
