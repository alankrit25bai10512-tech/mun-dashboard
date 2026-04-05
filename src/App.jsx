import { useState, useEffect, useRef } from "react";
import "./App.css";

export default function App() {
  const [totalTime, setTotalTime] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [preset, setPreset] = useState(60);
  const [customSec, setCustomSec] = useState("");
  const intervalRef = useRef(null);

  const [speakers, setSpeakers] = useState([]);
  const [input, setInput] = useState("");
  const [spoke, setSpoke] = useState(0);

  const [showYield, setShowYield] = useState(false);
  const [yieldMode, setYieldMode] = useState(null); // "questions"
  const [yieldInput, setYieldInput] = useState("");
  const [showYieldDelegate, setShowYieldDelegate] = useState(false);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            setIsPaused(true);
            setShowYield(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  function applyPreset(sec) {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setShowYield(false);
    setShowYieldDelegate(false);
    setPreset(sec);
    setTotalTime(sec);
    setTimeLeft(sec);
    setCustomSec("");
  }

  function applyCustom(val) {
    const s = parseInt(val);
    setCustomSec(val);
    if (!s || s < 5) return;
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setShowYield(false);
    setPreset(null);
    setTotalTime(s);
    setTimeLeft(s);
  }

  function startTimer() {
    if (isRunning) return;
    setShowYield(false);
    setShowYieldDelegate(false);
    setYieldMode(null);
    setIsRunning(true);
    setIsPaused(false);
  }

  function pauseTimer() {
    if (!isRunning) return;
    setIsRunning(false);
    setIsPaused(true);
    setShowYield(true);
  }

  function resetTimer() {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setShowYield(false);
    setShowYieldDelegate(false);
    setYieldMode(null);
    setTimeLeft(totalTime);
  }
  function yieldToChair() {
    setSpeakers((prev) => {
      if (prev.length > 0) {
        setSpoke((s) => s + 1);
        return prev.slice(1);
      }
      return prev;
    });
    setShowYield(false);
    setShowYieldDelegate(false);
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setTimeLeft(totalTime);
  }

  function yieldToDelegate() {
    setShowYieldDelegate(true);
  }

  function confirmYieldDelegate() {
    if (!yieldInput.trim()) return;
    setSpeakers((prev) => {
      const copy = [...prev];
      copy[0] = yieldInput.trim();
      return copy;
    });
    setYieldInput("");
    setShowYieldDelegate(false);
    setShowYield(false);
    setIsPaused(false);
  }

  function yieldToQuestions() {
    setYieldMode("questions");
    setShowYieldDelegate(false);
    setShowYield(false);
    setIsPaused(false);
  }
  function addCountry() {
    const val = input.trim();
    if (!val) return;
    setSpeakers((prev) => [...prev, val]);
    setInput("");
  }

  function removeCountry(i) {
    setSpeakers((prev) => {
      const copy = [...prev];
      if (i === 0) setSpoke((s) => s + 1);
      copy.splice(i, 1);
      return copy;
    });
  }

  function moveToBottom(i) {
    setSpeakers((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(i, 1);
      copy.push(item);
      return copy;
    });
  }
  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  const timerClass =
    timeLeft <= 10
      ? "timer-num danger"
      : timeLeft <= 20
      ? "timer-num warning"
      : "timer-num";

  const totalDelegates = speakers.length + spoke;
  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
         <img src="/logo.png" alt="MUN Logo" className="un-logo" />
          <div>
            <h1>MUN Committee Dashboard</h1>
            <p>General Speakers List &amp; Timer Management</p>
          </div>
        </div>
      </header>
      <div className="stats-bar">
        <div className="stat-card">
          <span className="stat-val">{totalDelegates}</span>
          <span className="stat-label">Total delegates</span>
        </div>
        <div className="stat-card">
          <span className="stat-val">{speakers.length}</span>
          <span className="stat-label">In queue</span>
        </div>
        <div className="stat-card">
          <span className="stat-val">{spoke}</span>
          <span className="stat-label">Have spoken</span>
        </div>
        <div className="stat-card">
          <span className="stat-val">{speakers[0] || "—"}</span>
          <span className="stat-label">Current speaker</span>
        </div>
      </div>
      <div className="main-grid">
        <div className="card timer-card">
          <div className="card-label">Committee Timer</div>
          <div className="preset-row">
            {[60, 90, 120].map((s) => (
              <button
                key={s}
                className={`preset-btn ${preset === s && !customSec ? "active" : ""}`}
                onClick={() => applyPreset(s)}
              >
                {s} sec
              </button>
            ))}
          </div>
          <div className="custom-row">
            <label className="custom-label">Custom:</label>
            <input
              type="number"
              className="custom-input"
              placeholder="sec"
              min="5"
              max="600"
              value={customSec}
              onChange={(e) => applyCustom(e.target.value)}
            />
            <span className="custom-label">seconds</span>
          </div>
          <div className="timer-face">
            <span className={timerClass}>{fmt(timeLeft)}</span>
            {yieldMode === "questions" && (
              <div className="qa-badge">Q&amp;A Time</div>
            )}
          </div>
          <div className="progress-track">
            <div
              className="progress-bar"
              style={{ width: `${(timeLeft / totalTime) * 100}%` }}
            />
          </div>
          <div className="btn-row">
            <button
              className="btn btn-start"
              onClick={startTimer}
              disabled={isRunning}
            >
              {isPaused ? "Resume" : "Start"}
            </button>
            <button
              className="btn btn-pause"
              onClick={pauseTimer}
              disabled={!isRunning}
            >
              Pause
            </button>
            <button className="btn btn-reset" onClick={resetTimer}>
              Reset
            </button>
          </div>
          {showYield && (
            <div className="yield-panel">
              <div className="yield-header">Yield Protocol</div>
              <p className="yield-sub">
                Timer paused — select how to proceed:
              </p>
              <div className="yield-btns">
                <button className="yield-btn" onClick={yieldToChair}>
                  <span className="yield-icon">&#x2192;</span>
                  <div>
                    <strong>Yield to Chair</strong>
                    <p>Reset timer &amp; advance to next speaker</p>
                  </div>
                </button>
                <button className="yield-btn" onClick={yieldToDelegate}>
                  <span className="yield-icon">&#x21C4;</span>
                  <div>
                    <strong>Yield to Delegate</strong>
                    <p>Keep remaining time, change speaker</p>
                  </div>
                </button>
                <button className="yield-btn" onClick={yieldToQuestions}>
                  <span className="yield-icon">&#x3F;</span>
                  <div>
                    <strong>Yield to Questions</strong>
                    <p>Keep remaining time for Q&amp;A</p>
                  </div>
                </button>
              </div>
              {showYieldDelegate && (
                <div className="yield-delegate-row">
                  <input
                    className="yield-delegate-input"
                    placeholder="Enter delegate country..."
                    value={yieldInput}
                    onChange={(e) => setYieldInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && confirmYieldDelegate()}
                  />
                  <button className="btn btn-start" onClick={confirmYieldDelegate}>
                    Confirm
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="card gsl-card">
          <div className="card-label">Delegate Queue (GSL)</div>
          <div className="add-row">
            <input
              className="add-input"
              type="text"
              placeholder="Add country (e.g. Germany)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCountry()}
            />
            <button className="btn btn-start" onClick={addCountry}>
              + Add
            </button>
          </div>
          <div className="speaker-list">
            {speakers.length === 0 ? (
              <div className="empty-msg">
                <div className="empty-icon">&#x1F30D;</div>
                <p>No delegates in queue.</p>
                <p>Add a country above to begin.</p>
              </div>
            ) : (
              speakers.map((s, i) => (
                <div key={i} className={`speaker-row ${i === 0 ? "current" : ""}`}>
                  <span className="speaker-num">{i + 1}</span>
                  <span className="speaker-flag">
                    {i === 0 ? "🎤" : "🏳"}
                  </span>
                  <span className="speaker-name">{s}</span>
                  {i === 0 && (
                    <span className="speaking-badge">Speaking</span>
                  )}
                  <div className="speaker-actions">
                    {i !== 0 && (
                      <button
                        className="icon-btn"
                        title="Move to bottom"
                        onClick={() => moveToBottom(i)}
                      >
                        ↓
                      </button>
                    )}
                    <button
                      className="icon-btn icon-btn-remove"
                      title="Remove"
                      onClick={() => removeCountry(i)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          {speakers.length > 1 && (
            <div className="next-preview">
              Next: <strong>{speakers[1]}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}