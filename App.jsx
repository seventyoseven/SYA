import { useState, useEffect, useRef } from "react";
import {
  pairId,
  getProfile,
  upsertProfile,
  getPairing,
  setPairing,
  getMessages,
  sendMessage,
  getUpdates,
  postUpdate,
  sendHeart,
  subscribeToTable,
} from "./lib/store";

const SESSION_KEY = "together_session";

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
const MOODS = [
  ["😊","Happy"],["😴","Tired"],["🥰","Loving"],["😤","Stressed"],
  ["🌟","Excited"],["😌","Calm"],["🤔","Thinking"],["🥳","Celebratory"],
];
const TIMEZONES = [
  { label: "UTC-8 · Los Angeles", offset: -8 },
  { label: "UTC-6 · Chicago", offset: -6 },
  { label: "UTC-5 · New York", offset: -5 },
  { label: "UTC+0 · London", offset: 0 },
  { label: "UTC+1 · Paris/Berlin", offset: 1 },
  { label: "UTC+2 · Cairo/Athens", offset: 2 },
  { label: "UTC+3 · Nairobi/Moscow", offset: 3 },
  { label: "UTC+4 · Dubai", offset: 4 },
  { label: "UTC+5:30 · Mumbai/Delhi", offset: 5.5 },
  { label: "UTC+8 · Singapore/Beijing", offset: 8 },
  { label: "UTC+9 · Tokyo/Seoul", offset: 9 },
  { label: "UTC+10 · Sydney", offset: 10 },
];

function generateCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function formatTimeAtOffset(offsetHours) {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const target = new Date(utcMs + offsetHours * 3600000);
  return target.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// ─── Onboarding ──────────────────────────────────────────────────────────────
function Onboarding({ onComplete }) {
  const [tab, setTab] = useState("create");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(0);
  const [myCode] = useState(generateCode);
  const [partnerCode, setPartnerCode] = useState("");
  const [city, setCity] = useState("");
  const [tz, setTz] = useState(0);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  async function next() {
    if (step < 2) {
      setStep(s => s + 1);
      return;
    }
    setSaving(true);
    await onComplete(
      {
        code: myCode,
        name: name.trim() || "You",
        avatar: AVATARS[avatar],
        city: city.trim() || "Your City",
        tz,
      },
      partnerCode.trim() || null
    );
    setSaving(false);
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
            <label className="field-label">Your timezone</label>
            <select className="field" value={tz} onChange={e=>setTz(parseFloat(e.target.value))}>
              {TIMEZONES.map(t => <option key={t.label} value={t.offset}>{t.label}</option>)}
            </select>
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
                <label className="field-label" style={{marginTop:8}}>Enter partner's code (optional — you can also connect later)</label>
                <input className="field" placeholder="e.g. AB3X9K" value={partnerCode} onChange={e=>setPartnerCode(e.target.value.toUpperCase())} />
              </>
            )}
            <p className="connection-string">💌 Once both codes match, you're connected — for good, on this app</p>
            <button className="btn-primary" style={{marginTop:16}} onClick={next} disabled={saving}>
              {saving ? "Setting things up…" : "Enter Together ♡"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── My Profile ──────────────────────────────────────────────────────────────
function MyProfile({ user, onUpdate, onSwitchAccount }) {
  const st = STATUSES.find(s=>s.id===user.status) || STATUSES[0];

  return (
    <div className="card profile-card">
      <div className="avatar-lg">
        {user.avatar}
        <span className="status-dot" style={{background: st.color}} />
      </div>
      <div className="profile-name">{user.name}</div>
      <div className="profile-code">Your code: {user.code}</div>
      <div className="status-picker">
        {STATUSES.map(s => (
          <button key={s.id} className={`status-chip ${user.status===s.id?"active":""}`} onClick={()=>onUpdate({status:s.id})}>
            {s.emoji} {s.label}
          </button>
        ))}
      </div>
      <button className="switch-account" style={{marginTop:14}} onClick={onSwitchAccount}>Not you? Switch account</button>
    </div>
  );
}

// ─── Partner Card ─────────────────────────────────────────────────────────────
function PartnerCard({ user, partner, onLink }) {
  const [code, setCode] = useState("");
  const [linking, setLinking] = useState(false);

  if (!partner) {
    return (
      <div className="card">
        <div className="card-title">🔗 connect with your partner</div>
        <p style={{fontSize:"0.85rem", color:"var(--muted)", marginBottom:12, lineHeight:1.5}}>
          Share your code <strong style={{color:"var(--deep)"}}>{user.code}</strong> with them, or enter theirs below to link up.
        </p>
        <input className="field" placeholder="Partner's code" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} />
        <button
          className="btn-primary"
          disabled={!code.trim() || linking}
          onClick={async ()=>{ setLinking(true); await onLink(code.trim()); setLinking(false); }}
        >
          {linking ? "Connecting…" : "Connect"}
        </button>
      </div>
    );
  }

  const st = STATUSES.find(s=>s.id===partner.status) || STATUSES[0];
  return (
    <div className="card partner-big">
      <div className="avatar-lg" style={{margin:0}}>
        {partner.avatar || "❔"}
        <span className="status-dot" style={{background: st.color}} />
      </div>
      <div className="partner-info">
        <div className="partner-name">{partner.name || "Your partner"}</div>
        <div className="partner-status-text">{st.emoji} {st.label}</div>
        <div style={{fontSize:"0.75rem",color:"var(--muted)",marginTop:4}}>Connected · {partner.code}</div>
      </div>
    </div>
  );
}

// ─── Location Card ────────────────────────────────────────────────────────────
function LocationCard({ user, partner }) {
  const [, forceTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => forceTick(t=>t+1), 30000);
    return () => clearInterval(id);
  }, []);

  const myTime = formatTimeAtOffset(user.tz ?? 0);

  if (!partner) {
    return (
      <div className="card">
        <div className="card-title">📍 where you are</div>
        <div className="location-row">
          <div className="location-item">
            <div className="location-city">{user.city}</div>
            <div className="location-time">{myTime}</div>
            <div className="location-label">Your time</div>
          </div>
        </div>
      </div>
    );
  }

  const partnerTz = partner.tz ?? 0;
  const partnerTime = formatTimeAtOffset(partnerTz);
  const diff = Math.round((partnerTz - (user.tz ?? 0)) * 10) / 10;

  return (
    <div className="card">
      <div className="card-title">📍 where you both are</div>
      <div className="location-row">
        <div className="location-item">
          <div className="location-city">{user.city}</div>
          <div className="location-time">{myTime}</div>
          <div className="location-label">Your time</div>
        </div>
        <div className="location-divider">✈️</div>
        <div className="location-item">
          <div className="location-city">{partner.city || "?"}</div>
          <div className="location-time">{partnerTime}</div>
          <div className="location-label">{partner.name || "Partner"}'s time</div>
        </div>
      </div>
      <div className="tz-diff">
        {diff === 0 ? "same time zone ♡" : `${diff > 0 ? "+" : ""}${diff}h apart — still close ♡`}
      </div>
    </div>
  );
}

// ─── Home Tab ─────────────────────────────────────────────────────────────────
function HomeTab({ user, partner, onUpdateMood }) {
  const [hearts, setHearts] = useState([]);
  const [recent, setRecent] = useState([]);
  const pid = partner ? pairId(user.code, partner.code) : null;

  useEffect(() => {
    if (!pid) { setRecent([]); return; }
    let cancelled = false;

    getUpdates(pid).then(u => { if (!cancelled) setRecent(u.slice(0,2)); });

    const unsubUpdates = subscribeToTable("updates", pid, (row) => {
      setRecent(prev => [row, ...prev].slice(0,2));
    });
    const unsubHearts = subscribeToTable("hearts", pid, (row) => {
      if (row.from_code === user.code) return; // don't re-animate our own heart
      const h = { id: `${row.id}-${Math.random()}`, x: Math.random()*200-100 };
      setHearts(prev => [...prev, h]);
      setTimeout(() => setHearts(prev => prev.filter(x=>x.id!==h.id)), 2100);
    });

    return () => { cancelled = true; unsubUpdates(); unsubHearts(); };
  }, [pid, user.code]);

  async function handleSendHeart() {
    const h = { id: `${Date.now()}-${Math.random()}`, x: Math.random()*200 - 100 };
    setHearts(prev => [...prev, h]);
    setTimeout(() => setHearts(prev => prev.filter(hh=>hh.id!==h.id)), 2100);
    if (pid) await sendHeart(pid, user.code);
  }

  return (
    <>
      <div className="card" style={{position:"relative",overflow:"visible"}}>
        <div className="card-title">💞 your connection</div>
        {partner ? (
          <div className="connected-banner">
            <span style={{fontSize:"1.5rem"}}>🔗</span>
            <div>
              <div style={{fontWeight:500}}>Paired with {partner.name || partner.code}</div>
              <div style={{fontSize:"0.78rem",opacity:0.75,marginTop:2}}>Connected · {partner.code}</div>
            </div>
          </div>
        ) : (
          <div className="connected-banner">
            <span style={{fontSize:"1.5rem"}}>⏳</span>
            <div>
              <div style={{fontWeight:500}}>Not connected yet</div>
              <div style={{fontSize:"0.78rem",opacity:0.75,marginTop:2}}>Share your code from the sidebar to pair up</div>
            </div>
          </div>
        )}
        <div style={{textAlign:"center",marginTop:20}}>
          <button
            onClick={handleSendHeart}
            disabled={!partner}
            style={{
              background: partner ? "linear-gradient(135deg,#f8cdd5,#f0a0b0)" : "#ddd",
              border:"none",
              borderRadius:"50%",
              width:72, height:72,
              fontSize:"2rem",
              cursor: partner ? "pointer" : "not-allowed",
              boxShadow: partner ? "0 4px 16px rgba(201,125,110,0.3)" : "none",
              transition:"transform 0.15s",
            }}
            onMouseDown={e=>{ if(partner) e.currentTarget.style.transform="scale(0.92)"; }}
            onMouseUp={e=>{ e.currentTarget.style.transform="scale(1)"; }}
          >💗</button>
          <div style={{fontSize:"0.8rem",color:"var(--muted)",marginTop:8,fontStyle:"italic",fontFamily:"'Lora',serif"}}>
            {partner ? `send a little heart to ${partner.name || "them"}` : "connect with your partner to send hearts"}
          </div>
          {hearts.map(h => (
            <span key={h.id} className="heart-float" style={{left:`calc(50% + ${h.x}px)`,top:-20,position:"absolute"}}>💗</span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">🌤 today's mood</div>
        <div style={{fontSize:"0.88rem",color:"var(--muted)",marginBottom:8}}>How are you feeling today?</div>
        <MoodPicker mood={user.mood} onPick={onUpdateMood} />
        {partner?.mood && (
          <div style={{fontSize:"0.8rem",color:"var(--muted)",marginTop:12,fontStyle:"italic",fontFamily:"'Lora',serif"}}>
            {partner.name || "Your partner"} is feeling {partner.mood.toLowerCase()} today
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">📅 recent moments</div>
        {!pid && <div className="empty-state">Connect with your partner to see shared moments</div>}
        {pid && recent.length === 0 && <div className="empty-state">No moments shared yet</div>}
        {pid && recent.map((u,i) => (
          <UpdateItem key={u.id ?? i} item={u} meCode={user.code} partner={partner} />
        ))}
      </div>
    </>
  );
}

function MoodPicker({ mood, onPick }) {
  return (
    <div className="mood-row">
      {MOODS.map(([e,l]) => (
        <button key={l} className={`mood-btn ${mood===l?"active":""}`} onClick={()=>onPick(l)}>
          {e} {l}
        </button>
      ))}
    </div>
  );
}

// ─── Updates Tab ─────────────────────────────────────────────────────────────
function UpdatesTab({ user, partner }) {
  const [updates, setUpdates] = useState([]);
  const [text, setText] = useState("");
  const pid = partner ? pairId(user.code, partner.code) : null;

  useEffect(() => {
    if (!pid) { setUpdates([]); return; }
    let cancelled = false;
    getUpdates(pid).then(u => { if (!cancelled) setUpdates(u); });
    const unsub = subscribeToTable("updates", pid, (row) => {
      setUpdates(prev => [row, ...prev]);
    });
    return () => { cancelled = true; unsub(); };
  }, [pid]);

  async function post() {
    if (!text.trim() || !pid) return;
    const t = text.trim();
    setText("");
    await postUpdate(pid, user.code, user.avatar, t, "Just now");
  }

  return (
    <div className="card">
      <div className="section-header">📝 daily updates</div>
      {!pid && <div className="empty-state">Connect with your partner from the sidebar to start sharing updates 🌸</div>}
      {pid && (
        <>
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
          {updates.map((u,i) => <UpdateItem key={u.id ?? i} item={u} meCode={user.code} partner={partner} />)}
        </>
      )}
    </div>
  );
}

function UpdateItem({ item, meCode, partner }) {
  const isMe = item.from_code === meCode;
  const name = isMe ? "You" : (partner?.name || "Partner");
  return (
    <div className="update-item">
      <div className="update-avatar">{item.avatar}</div>
      <div className="update-body">
        <div className="update-header">
          <span className="update-who">{name}</span>
          <span className="update-time">{item.time}</span>
        </div>
        <div className="update-text">{item.text}</div>
      </div>
    </div>
  );
}

// ─── Messages Tab ─────────────────────────────────────────────────────────────
function MessagesTab({ user, partner }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const bottomRef = useRef(null);
  const pid = partner ? pairId(user.code, partner.code) : null;

  useEffect(() => {
    if (!pid) { setMessages([]); return; }
    let cancelled = false;
    getMessages(pid).then(m => { if (!cancelled) setMessages(m); });
    const unsub = subscribeToTable("messages", pid, (row) => {
      setMessages(prev => [...prev, row]);
    });
    return () => { cancelled = true; unsub(); };
  }, [pid]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  async function send() {
    if (!text.trim() || !pid) return;
    const now = new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
    const t = text.trim();
    setText("");
    await sendMessage(pid, user.code, t, now);
  }

  return (
    <div className="card">
      <div className="section-header">💬 messages{partner?.name ? ` with ${partner.name}` : ""}</div>
      {!pid && <div className="empty-state">Connect with your partner from the sidebar to start messaging 💌</div>}
      {pid && (
        <>
          <div className="messages-wrap">
            {messages.length === 0 && <div className="empty-state">No messages yet — say hi! 💌</div>}
            {messages.map((m,i) => (
              <div key={m.id ?? i} className={`msg-bubble ${m.from_code===user.code?"msg-me":"msg-them"}`}>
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
        </>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState(null);
  const [partner, setPartner] = useState(null);
  const [tab, setTab] = useState("home");

  // Resume an existing session on load
  useEffect(() => {
    (async () => {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        try {
          const { code } = JSON.parse(raw);
          const profile = await getProfile(code);
          if (profile) setUser({ code, ...profile });
        } catch (e) { /* ignore malformed session */ }
      }
      setBooting(false);
    })();
  }, []);

  // Poll for the partner pairing + their live profile (cheap, low-frequency)
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    async function poll() {
      const partnerCode = await getPairing(user.code);
      if (!partnerCode) { if (!cancelled) setPartner(null); return; }
      const partnerProfile = await getProfile(partnerCode);
      if (!cancelled) setPartner({ code: partnerCode, ...(partnerProfile || {}) });
    }
    poll();
    const id = setInterval(poll, 5000);
    return () => { cancelled = true; clearInterval(id); };
  }, [user?.code]);

  async function handleOnboardComplete(profile, partnerCodeInput) {
    await upsertProfile(profile.code, {
      name: profile.name, avatar: profile.avatar, city: profile.city, tz: profile.tz,
      status: "online", mood: null,
    });
    localStorage.setItem(SESSION_KEY, JSON.stringify({ code: profile.code }));
    if (partnerCodeInput) await setPairing(profile.code, partnerCodeInput);
    setUser({ code: profile.code, name: profile.name, avatar: profile.avatar, city: profile.city, tz: profile.tz, status: "online", mood: null });
  }

  function updateMyProfile(patch) {
    setUser(u => {
      const merged = { ...u, ...patch };
      upsertProfile(u.code, {
        name: merged.name, avatar: merged.avatar, city: merged.city, tz: merged.tz,
        status: merged.status, mood: merged.mood,
      });
      return merged;
    });
  }

  async function linkPartner(code) {
    if (!user || !code) return;
    await setPairing(user.code, code);
    const partnerProfile = await getProfile(code);
    setPartner({ code, ...(partnerProfile || {}) });
  }

  function switchAccount() {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
    setPartner(null);
    setTab("home");
  }

  if (booting) {
    return (
      <div className="screen">
        <div className="onboard-card">
          <div className="logo">to<span>gether</span></div>
          <p style={{color:"var(--muted)",fontSize:"0.9rem",marginTop:12}}>Loading your space…</p>
        </div>
      </div>
    );
  }

  if (!user) return <Onboarding onComplete={handleOnboardComplete} />;

  return (
    <div className="app">
      <div className="main-layout">
        <aside className="sidebar">
          <MyProfile user={user} onUpdate={updateMyProfile} onSwitchAccount={switchAccount} />
          <PartnerCard user={user} partner={partner} onLink={linkPartner} />
          <LocationCard user={user} partner={partner} />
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
          {tab === "home"     && <HomeTab user={user} partner={partner} onUpdateMood={(m)=>updateMyProfile({mood:m})} />}
          {tab === "updates"  && <UpdatesTab user={user} partner={partner} />}
          {tab === "messages" && <MessagesTab user={user} partner={partner} />}
        </main>
      </div>
    </div>
  );
}
