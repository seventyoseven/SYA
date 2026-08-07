import { useState, useEffect, useRef } from "react";

// ─── Fonts ───────────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap";
document.head.appendChild(fontLink);

// ─── CSS ─────────────────────────────────────────────────────────────────────
const styles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --cream: #fdf6ee;
    --warm: #f5e6d3;
    --blush: #e8c5b0;
    --rose: #c97d6e;
    --deep: #7a3f35;
    --text: #2d1f1a;
    --muted: #9c7c72;
    --online: #6bb87a;
    --busy: #e09355;
    --dnd: #c97d6e;
    --away: #a8a0a0;
    --card: rgba(255,255,255,0.65);
    --shadow: 0 4px 24px rgba(122,63,53,0.10);
    --r: 18px;
  }

  body { background: var(--cream); font-family: 'DM Sans', sans-serif; }

  .app {
    min-height: 100vh;
    background: radial-gradient(ellipse at 20% 10%, #f9e8da 0%, transparent 60%),
                radial-gradient(ellipse at 80% 90%, #f0ddd4 0%, transparent 50%),
                var(--cream);
  }

  /* ── Screens ── */
  .screen {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
  }

  /* ── Onboarding ── */
  .onboard-card {
    background: var(--card);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(232,197,176,0.5);
    border-radius: 28px;
    padding: 48px 40px;
    width: 100%;
    max-width: 420px;
    box-shadow: var(--shadow);
    text-align: center;
    animation: fadeUp 0.6s ease both;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .logo {
    font-family: 'Lora', serif;
    font-size: 2rem;
    color: var(--deep);
    margin-bottom: 6px;
    letter-spacing: -0.5px;
  }

  .logo span { color: var(--rose); font-style: italic; }

  .tagline {
    font-size: 0.85rem;
    color: var(--muted);
    margin-bottom: 36px;
    letter-spacing: 0.5px;
  }

  .onboard-tabs {
    display: flex;
    background: var(--warm);
    border-radius: 12px;
    padding: 4px;
    margin-bottom: 28px;
    gap: 4px;
  }

  .tab-btn {
    flex: 1;
    padding: 10px;
    border: none;
    border-radius: 9px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    background: transparent;
    color: var(--muted);
  }

  .tab-btn.active {
    background: white;
    color: var(--deep);
    box-shadow: 0 2px 8px rgba(122,63,53,0.12);
  }

  .field-label {
    display: block;
    text-align: left;
    font-size: 0.78rem;
    font-weight: 500;
    color: var(--muted);
    letter-spacing: 0.5px;
    text-transform: uppercase;
    margin-bottom: 7px;
  }

  .field {
    width: 100%;
    padding: 13px 16px;
    border: 1.5px solid var(--blush);
    border-radius: 12px;
    background: rgba(255,255,255,0.8);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    color: var(--text);
    outline: none;
    transition: border-color 0.2s;
    margin-bottom: 16px;
  }

  .field:focus { border-color: var(--rose); }

  .btn-primary {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, var(--rose), var(--deep));
    color: white;
    border: none;
    border-radius: 14px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.95rem;
    font-weight: 500;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.15s;
    margin-top: 4px;
  }

  .btn-primary:hover { opacity: 0.92; transform: translateY(-1px); }

  .code-display {
    background: var(--warm);
    border: 1.5px dashed var(--blush);
    border-radius: 12px;
    padding: 14px;
    font-family: 'Lora', serif;
    font-size: 1.4rem;
    letter-spacing: 4px;
    color: var(--deep);
    margin: 16px 0;
    text-align: center;
  }

  /* ── Avatar Picker ── */
  .avatar-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin: 20px 0;
  }

  .avatar-opt {
    aspect-ratio: 1;
    border-radius: 16px;
    border: 2.5px solid transparent;
    cursor: pointer;
    overflow: hidden;
    transition: all 0.2s;
    background: var(--warm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
  }

  .avatar-opt:hover { border-color: var(--blush); transform: scale(1.05); }
  .avatar-opt.selected { border-color: var(--rose); box-shadow: 0 0 0 3px rgba(201,125,110,0.2); }

  /* ── Main Layout ── */
  .main-layout {
    display: flex;
    min-height: 100vh;
    max-width: 1100px;
    margin: 0 auto;
    padding: 24px 16px;
    gap: 20px;
    animation: fadeUp 0.5s ease both;
  }

  .sidebar {
    width: 300px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
  }

  /* ── Cards ── */
  .card {
    background: var(--card);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(232,197,176,0.4);
    border-radius: var(--r);
    padding: 20px;
    box-shadow: var(--shadow);
  }

  .card-title {
    font-family: 'Lora', serif;
    font-size: 0.85rem;
    font-style: italic;
    color: var(--muted);
    margin-bottom: 14px;
    letter-spacing: 0.3px;
  }

  /* ── Profile Card ── */
  .profile-card {
    text-align: center;
    padding: 24px 20px;
  }

  .avatar-lg {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: var(--warm);
    margin: 0 auto 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2.4rem;
    border: 3px solid white;
    box-shadow: 0 4px 12px rgba(122,63,53,0.15);
    position: relative;
  }

  .status-dot {
    position: absolute;
    bottom: 2px;
    right: 2px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid white;
  }

  .profile-name {
    font-family: 'Lora', serif;
    font-size: 1.1rem;
    color: var(--text);
    font-weight: 600;
  }

  .profile-code {
    font-size: 0.78rem;
    color: var(--muted);
    margin-top: 3px;
    letter-spacing: 0.5px;
  }

  .status-picker {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 14px;
    justify-content: center;
  }

  .status-chip {
    padding: 5px 11px;
    border-radius: 20px;
    font-size: 0.78rem;
    border: 1.5px solid transparent;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    gap: 5px;
    background: var(--warm);
    color: var(--muted);
  }

  .status-chip.active {
    background: white;
    border-color: var(--blush);
    color: var(--text);
    box-shadow: 0 2px 6px rgba(122,63,53,0.1);
  }

  /* ── Partner Card ── */
  .partner-big {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px 20px;
  }

  .partner-info { flex: 1; }
  .partner-name { font-family: 'Lora', serif; font-size: 1rem; color: var(--text); font-weight: 600; }

  .partner-status-text {
    font-size: 0.82rem;
    color: var(--muted);
    margin-top: 4px;
    display: flex;
    align-items: center;
    gap: 5px;
  }

  /* ── Location Card ── */
  .location-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
  }

  .location-item {
    flex: 1;
    text-align: center;
  }

  .location-city {
    font-family: 'Lora', serif;
    font-size: 1rem;
    color: var(--text);
  }

  .location-time {
    font-size: 1.6rem;
    font-weight: 300;
    color: var(--deep);
    margin-top: 2px;
  }

  .location-label {
    font-size: 0.75rem;
    color: var(--muted);
    margin-top: 2px;
  }

  .location-divider {
    font-size: 1.4rem;
    color: var(--blush);
  }

  .tz-diff {
    text-align: center;
    font-size: 0.8rem;
    color: var(--rose);
    margin-top: 10px;
    font-style: italic;
    font-family: 'Lora', serif;
  }

  /* ── Updates Feed ── */
  .update-input-row {
    display: flex;
    gap: 10px;
    margin-bottom: 16px;
  }

  .update-input {
    flex: 1;
    padding: 11px 14px;
    border: 1.5px solid var(--blush);
    border-radius: 12px;
    background: rgba(255,255,255,0.8);
    font-family: 'DM Sans', sans-serif;
    font-size: 0.9rem;
    color: var(--text);
    outline: none;
  }

  .update-input:focus { border-color: var(--rose); }

  .btn-send {
    padding: 10px 18px;
    background: linear-gradient(135deg, var(--rose), var(--deep));
    color: white;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    font-size: 1rem;
    transition: opacity 0.2s;
  }

  .btn-send:hover { opacity: 0.88; }

  .update-item {
    display: flex;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid rgba(232,197,176,0.3);
    animation: fadeUp 0.3s ease both;
  }

  .update-item:last-child { border-bottom: none; }

  .update-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--warm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.3rem;
    flex-shrink: 0;
  }

  .update-body { flex: 1; }

  .update-header {
    display: flex;
    align-items: baseline;
    gap: 8px;
  }

  .update-who {
    font-size: 0.85rem;
    font-weight: 500;
    color: var(--text);
  }

  .update-time {
    font-size: 0.75rem;
    color: var(--muted);
  }

  .update-text {
    font-size: 0.9rem;
    color: var(--text);
    margin-top: 3px;
    line-height: 1.5;
  }

  /* ── Messages ── */
  .messages-wrap {
    height: 280px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-right: 4px;
    margin-bottom: 14px;
  }

  .messages-wrap::-webkit-scrollbar { width: 4px; }
  .messages-wrap::-webkit-scrollbar-thumb { background: var(--blush); border-radius: 4px; }

  .msg-bubble {
    max-width: 75%;
    padding: 10px 14px;
    border-radius: 16px;
    font-size: 0.88rem;
    line-height: 1.5;
    animation: fadeUp 0.25s ease both;
  }

  .msg-me {
    align-self: flex-end;
    background: linear-gradient(135deg, var(--rose), var(--deep));
    color: white;
    border-bottom-right-radius: 4px;
  }

  .msg-them {
    align-self: flex-start;
    background: white;
    color: var(--text);
    border: 1px solid var(--blush);
    border-bottom-left-radius: 4px;
  }

  .msg-meta {
    font-size: 0.7rem;
    opacity: 0.65;
    margin-top: 4px;
    text-align: right;
  }

  .msg-input-row {
    display: flex;
    gap: 8px;
  }

  /* ── Nav ── */
  .nav-bar {
    display: flex;
    gap: 4px;
    background: white;
    border: 1px solid rgba(232,197,176,0.4);
    border-radius: var(--r);
    padding: 6px;
    box-shadow: var(--shadow);
  }

  .nav-btn {
    flex: 1;
    padding: 10px 6px;
    border: none;
    border-radius: 11px;
    font-family: 'DM Sans', sans-serif;
    font-size: 0.78rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    background: transparent;
    color: var(--muted);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .nav-btn .icon { font-size: 1.2rem; }

  .nav-btn.active {
    background: var(--warm);
    color: var(--deep);
  }

  /* ── Connected Banner ── */
  .connected-banner {
    background: linear-gradient(135deg, rgba(201,125,110,0.12), rgba(122,63,53,0.08));
    border: 1px solid rgba(201,125,110,0.3);
    border-radius: 14px;
    padding: 12px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.85rem;
    color: var(--deep);
  }

  /* ── Floating hearts ── */
  .hearts {
    position: fixed;
    pointer-events: none;
    z-index: 9999;
  }

  .heart-float {
    position: absolute;
    font-size: 1.2rem;
    animation: floatHeart 2s ease both;
  }

  @keyframes floatHeart {
    0%   { opacity: 1; transform: translateY(0) scale(1); }
    100% { opacity: 0; transform: translateY(-80px) scale(0.5); }
  }

  /* ── Responsive ── */
  @media (max-width: 680px) {
    .main-layout { flex-direction: column; }
    .sidebar { width: 100%; }
  }

  .section-header {
    font-family: 'Lora', serif;
    font-size: 1.2rem;
    color: var(--text);
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .empty-state {
    text-align: center;
    padding: 30px;
    color: var(--muted);
    font-style: italic;
    font-family: 'Lora', serif;
    font-size: 0.9rem;
  }

  .mood-row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 8px;
  }

  .mood-btn {
    padding: 6px 13px;
    border-radius: 20px;
    border: 1.5px solid var(--blush);
    background: white;
    font-size: 0.82rem;
    cursor: pointer;
    transition: all 0.18s;
    color: var(--text);
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .mood-btn:hover, .mood-btn.active {
    background: var(--warm);
    border-color: var(--rose);
    color: var(--deep);
  }

  .connection-string {
    font-size: 0.78rem;
    color: var(--muted);
    text-align: center;
    margin-top: 6px;
  }
`;

const styleTag = document.createElement("style");
styleTag.textContent = styles;
document.head.appendChild(styleTag);

// ─── Constants ───────────────────────────────────────────────────────────────
const AVATARS = ["🐻","🦊","🐼","🐨","🐸","🦋","🐱","🐶","🦄","🐰","🐧","🦁"];
const STATUSES = [
  { id: "online",   emoji: "🟢", label: "Online",         color: "#6bb87a" },
  { id: "coding",   emoji: "💻", label: "Coding",         color: "#7c9cbf" },
  { id: "music",    emoji: "🎵", label: "Music",          color: "#a87cbf" },
  { id: "busy",     emoji: "🔴", label: "Busy",           color: "#c97d6e" },
  { id: "sleeping", emoji: "🌙", label: "Sleeping",       color: "#7a7aaa" },
  { id: "out",      emoji: "🚶", label: "Out & About",    color: "#b89a6b" },
  { id: "gaming",   emoji: "🎮", label: "Gaming",         color: "#6ba87c" },
  { id: "reading",  emoji: "📖", label: "Reading",        color: "#b87c6b" },
];

const SAMPLE_UPDATES = [
  { who: "partner", avatar: "🦊", name: "Alex", text: "Just finished a big project at work 🎉 feeling proud!", time: "2h ago" },
  { who: "me",      avatar: "🐻", name: "You",  text: "Made pancakes for breakfast, they turned out so good 🥞", time: "4h ago" },
  { who: "partner", avatar: "🦊", name: "Alex", text: "It's raining here, missing you extra today 🌧️", time: "Yesterday" },
];

const SAMPLE_MESSAGES = [
  { from: "them", text: "Good morning! ☀️ How's your day starting?", time: "9:02 AM" },
  { from: "me",   text: "Slow morning haha, just made coffee ☕ how about you?", time: "9:15 AM" },
  { from: "them", text: "Just got to work, it's freezing here today 🥶", time: "9:18 AM" },
  { from: "me",   text: "Sending warm hugs all the way! 🤗", time: "9:20 AM" },
];

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function formatTime(date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ─── Onboarding ──────────────────────────────────────────────────────────────
function Onboarding({ onComplete }) {
  const [tab, setTab] = useState("create");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(0);
  const [myCode] = useState(generateCode);
  const [partnerCode, setPartnerCode] = useState("");
  const [city, setCity] = useState("");
  const [step, setStep] = useState(0); // 0=info, 1=avatar, 2=connect

  function next() {
    if (step < 2) setStep(s => s + 1);
    else {
      onComplete({
        name: name || "You",
        avatar: AVATARS[avatar],
        myCode,
        partnerCode: partnerCode || generateCode(),
        city: city || "Your City",
      });
    }
  }

  return (
    <div className="screen">
      <div className="onboard-card">
        <div className="logo">to<span>gether</span></div>
        <div className="tagline">close at heart · no matter the miles</div>

        {step === 0 && (
          <>
            <div className="onboard-tabs">
              <button className={`tab-btn ${tab==="create"?"active":""}`} onClick={()=>setTab("create")}>Create Account</button>
              <button className={`tab-btn ${tab==="join"?"active":""}`} onClick={()=>setTab("join")}>Join Partner</button>
            </div>
            <label className="field-label">Your name</label>
            <input className="field" placeholder="e.g. Jamie" value={name} onChange={e=>setName(e.target.value)} />
            <label className="field-label">Your city</label>
            <input className="field" placeholder="e.g. Dubai, Tokyo..." value={city} onChange={e=>setCity(e.target.value)} />
            {tab === "join" && (
              <>
                <label className="field-label">Partner's code</label>
                <input className="field" placeholder="e.g. AB3X9K" value={partnerCode} onChange={e=>setPartnerCode(e.target.value.toUpperCase())} />
              </>
            )}
            <button className="btn-primary" onClick={next}>Continue →</button>
          </>
        )}

        {step === 1 && (
          <>
            <p style={{color:"var(--muted)",fontSize:"0.88rem",marginBottom:"16px"}}>Choose your avatar — you can always change this later!</p>
            <div className="avatar-grid">
              {AVATARS.map((a,i) => (
                <div key={i} className={`avatar-opt ${avatar===i?"selected":""}`} onClick={()=>setAvatar(i)}>{a}</div>
              ))}
            </div>
            <button className="btn-primary" onClick={next}>Continue →</button>
          </>
        )}

        {step === 2 && (
          <>
            <p style={{color:"var(--muted)",fontSize:"0.88rem",marginBottom:"4px"}}>Your pair code — share this with your partner!</p>
            <div className="code-display">{myCode}</div>
            {!partnerCode && (
              <>
                <label className="field-label" style={{marginTop:8}}>Enter partner's code</label>
                <input className="field" placeholder="e.g. AB3X9K" value={partnerCode} onChange={e=>setPartnerCode(e.target.value.toUpperCase())} />
              </>
            )}
            <p className="connection-string">💌 Once both codes match, you're connected forever</p>
            <button className="btn-primary" style={{marginTop:16}} onClick={next}>Enter Together ♡</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("home");

  if (!user) return <Onboarding onComplete={setUser} />;
  return (
    <div className="app">
      <div className="main-layout">
        <aside className="sidebar">
          <MyProfile user={user} setUser={setUser} />
          <PartnerCard user={user} />
          <LocationCard user={user} />
        </aside>
        <main className="main-content">
          <div className="nav-bar">
            {[
              { id:"home",     icon:"🏠", label:"Home" },
              { id:"updates",  icon:"📝", label:"Updates" },
              { id:"messages", icon:"💬", label:"Messages" },
            ].map(n => (
              <button key={n.id} className={`nav-btn ${tab===n.id?"active":""}`} onClick={()=>setTab(n.id)}>
                <span className="icon">{n.icon}</span>{n.label}
              </button>
            ))}
          </div>
          {tab === "home"     && <HomeTab user={user} />}
          {tab === "updates"  && <UpdatesTab user={user} />}
          {tab === "messages" && <MessagesTab user={user} />}
        </main>
      </div>
    </div>
  );
}

// ─── My Profile ──────────────────────────────────────────────────────────────
function MyProfile({ user, setUser }) {
  const [status, setStatus] = useState("online");
  const st = STATUSES.find(s=>s.id===status);

  return (
    <div className="card profile-card">
      <div className="avatar-lg">
        {user.avatar}
        <span className="status-dot" style={{background: st.color}} />
      </div>
      <div className="profile-name">{user.name}</div>
      <div className="profile-code">Code: {user.myCode}</div>
      <div className="status-picker">
        {STATUSES.map(s => (
          <button key={s.id} className={`status-chip ${status===s.id?"active":""}`} onClick={()=>setStatus(s.id)}>
            {s.emoji} {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Partner Card ─────────────────────────────────────────────────────────────
function PartnerCard({ user }) {
  const partnerStatus = STATUSES[1]; // coding for demo
  return (
    <div className="card partner-big">
      <div className="avatar-lg" style={{margin:0}}>
        🦊
        <span className="status-dot" style={{background: partnerStatus.color}} />
      </div>
      <div className="partner-info">
        <div className="partner-name">Alex</div>
        <div className="partner-status-text">
          {partnerStatus.emoji} {partnerStatus.label}
        </div>
        <div style={{fontSize:"0.75rem",color:"var(--muted)",marginTop:4}}>Connected via {user.partnerCode}</div>
      </div>
    </div>
  );
}

// ─── Location Card ────────────────────────────────────────────────────────────
function LocationCard({ user }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t=>t+1), 30000);
    return () => clearInterval(id);
  }, []);

  const myTime = new Date();
  const partnerOffset = 3; // hours ahead (mock)
  const partnerTime = new Date(myTime.getTime() + partnerOffset * 3600000);

  return (
    <div className="card">
      <div className="card-title">📍 where you both are</div>
      <div className="location-row">
        <div className="location-item">
          <div className="location-city">{user.city}</div>
          <div className="location-time">{formatTime(myTime)}</div>
          <div className="location-label">Your time</div>
        </div>
        <div className="location-divider">✈️</div>
        <div className="location-item">
          <div className="location-city">London</div>
          <div className="location-time">{formatTime(partnerTime)}</div>
          <div className="location-label">Alex's time</div>
        </div>
      </div>
      <div className="tz-diff">+{partnerOffset}h apart — still close ♡</div>
    </div>
  );
}

// ─── Home Tab ─────────────────────────────────────────────────────────────────
function HomeTab({ user }) {
  const [hearts, setHearts] = useState([]);

  function sendHeart() {
    const h = { id: Date.now(), x: Math.random()*200 - 100 };
    setHearts(prev => [...prev, h]);
    setTimeout(() => setHearts(prev => prev.filter(hh=>hh.id!==h.id)), 2100);
  }

  return (
    <>
      <div className="card" style={{position:"relative",overflow:"visible"}}>
        <div className="card-title">💞 your connection</div>
        <div className="connected-banner">
          <span style={{fontSize:"1.5rem"}}>🔗</span>
          <div>
            <div style={{fontWeight:500}}>Paired with Alex</div>
            <div style={{fontSize:"0.78rem",opacity:0.75,marginTop:2}}>Connected · {user.partnerCode} · since today</div>
          </div>
        </div>
        <div style={{textAlign:"center",marginTop:20}}>
          <button
            onClick={sendHeart}
            style={{
              background:"linear-gradient(135deg,#f8cdd5,#f0a0b0)",
              border:"none",
              borderRadius:"50%",
              width:72, height:72,
              fontSize:"2rem",
              cursor:"pointer",
              boxShadow:"0 4px 16px rgba(201,125,110,0.3)",
              transition:"transform 0.15s",
            }}
            onMouseDown={e=>e.currentTarget.style.transform="scale(0.92)"}
            onMouseUp={e=>e.currentTarget.style.transform="scale(1)"}
          >💗</button>
          <div style={{fontSize:"0.8rem",color:"var(--muted)",marginTop:8,fontStyle:"italic",fontFamily:"'Lora',serif"}}>
            send a little heart to Alex
          </div>
          {hearts.map(h => (
            <span key={h.id} className="heart-float" style={{left:`calc(50% + ${h.x}px)`,top:-20,position:"absolute"}}>💗</span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">🌤 today's mood</div>
        <div style={{fontSize:"0.88rem",color:"var(--muted)",marginBottom:8}}>How are you feeling today?</div>
        <MoodPicker />
      </div>

      <div className="card">
        <div className="card-title">📅 recent moments</div>
        {SAMPLE_UPDATES.slice(0,2).map((u,i) => (
          <UpdateItem key={i} item={u} />
        ))}
      </div>
    </>
  );
}

function MoodPicker() {
  const [mood, setMood] = useState(null);
  const moods = [
    ["😊","Happy"],["😴","Tired"],["🥰","Loving"],["😤","Stressed"],
    ["🌟","Excited"],["😌","Calm"],["🤔","Thinking"],["🥳","Celebratory"],
  ];
  return (
    <div className="mood-row">
      {moods.map(([e,l]) => (
        <button key={l} className={`mood-btn ${mood===l?"active":""}`} onClick={()=>setMood(l)}>
          {e} {l}
        </button>
      ))}
    </div>
  );
}

// ─── Updates Tab ─────────────────────────────────────────────────────────────
function UpdatesTab({ user }) {
  const [updates, setUpdates] = useState(SAMPLE_UPDATES);
  const [text, setText] = useState("");

  function post() {
    if (!text.trim()) return;
    setUpdates(prev => [{ who:"me", avatar: user.avatar, name:"You", text, time:"Just now" }, ...prev]);
    setText("");
  }

  return (
    <div className="card">
      <div className="section-header">📝 daily updates</div>
      <div className="update-input-row">
        <input
          className="update-input"
          placeholder="Share what you're up to... ✨"
          value={text}
          onChange={e=>setText(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&post()}
        />
        <button className="btn-send" onClick={post}>→</button>
      </div>
      {updates.length === 0 && <div className="empty-state">No updates yet — be the first to share! 🌸</div>}
      {updates.map((u,i) => <UpdateItem key={i} item={u} />)}
    </div>
  );
}

function UpdateItem({ item }) {
  return (
    <div className="update-item">
      <div className="update-avatar">{item.avatar}</div>
      <div className="update-body">
        <div className="update-header">
          <span className="update-who">{item.name}</span>
          <span className="update-time">{item.time}</span>
        </div>
        <div className="update-text">{item.text}</div>
      </div>
    </div>
  );
}

// ─── Messages Tab ─────────────────────────────────────────────────────────────
function MessagesTab({ user }) {
  const [messages, setMessages] = useState(SAMPLE_MESSAGES);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  function send() {
    if (!text.trim()) return;
    const now = new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
    setMessages(prev => [...prev, { from:"me", text, time: now }]);
    setText("");
    // Simulate partner reply
    setTimeout(() => {
      const replies = ["💗","haha exactly!","miss you too 🥺","omg yes!","tell me more","😊✨","can't wait to talk later!","that sounds amazing 🌟"];
      const r = replies[Math.floor(Math.random()*replies.length)];
      setMessages(prev => [...prev, { from:"them", text: r, time: new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) }]);
    }, 1400);
  }

  return (
    <div className="card">
      <div className="section-header">💬 messages with Alex</div>
      <div className="messages-wrap">
        {messages.map((m,i) => (
          <div key={i} className={`msg-bubble ${m.from==="me"?"msg-me":"msg-them"}`}>
            {m.text}
            <div className="msg-meta">{m.time}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="msg-input-row">
        <input
          className="update-input"
          placeholder="Say something sweet... 💌"
          value={text}
          onChange={e=>setText(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&send()}
        />
        <button className="btn-send" onClick={send}>→</button>
      </div>
    </div>
  );
}
