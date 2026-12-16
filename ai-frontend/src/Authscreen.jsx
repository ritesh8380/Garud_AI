import { useState, useRef, useEffect } from "react";
import { supabase } from "./database";
import garudaLogo from "./assets/garuda-logo.png";

const PURPOSES = [
  { id: "study", label: "Studying & learning", icon: "📚" },
  { id: "code", label: "Coding & debugging", icon: "💻" },
  { id: "write", label: "Writing & content", icon: "✍️" },
  { id: "work", label: "Work & research", icon: "📊" },
  { id: "explore", label: "Just exploring", icon: "🚀" },
];

const SIGNUP_STEPS = [
  { key: "name", title: "What should we call you?", sub: "Your name helps us personalise the conversation." },
  { key: "email", title: "What's your email?", sub: "We'll use it to sign you in and sync your chats." },
  { key: "password", title: "Create a password", sub: "At least 6 characters. Make it a good one." },
  { key: "purpose", title: "What brings you to Garuda AI?", sub: "Pick the one that fits best — you can change it later." },
];

function buildAuthCSS(t) {
  return `
    .auth-shell { min-height: 100vh; width: 100%; display: flex; background: ${t.bg}; transition: background 0.3s; }

    /* ---------- theme button ---------- */
    .auth-theme-btn { position: fixed; top: 20px; right: 20px; z-index: 50; width: 44px; height: 44px; border-radius: 50%; border: 1px solid ${t.inputBorder}; background: ${t.inputBg}; color: ${t.text}; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.25); transition: transform 0.2s ease, border-color 0.2s ease, background 0.3s, color 0.3s; }
    .auth-theme-btn:hover { transform: rotate(15deg) scale(1.06); border-color: #ab68ff; }
    .auth-theme-btn:active { transform: scale(0.94); }

    /* ---------- left brand panel ---------- */
    .auth-panel { flex: 1; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; background: radial-gradient(900px 500px at 30% 20%, rgba(139,60,255,0.28), transparent 60%), linear-gradient(160deg, #150a24 0%, #1f1035 55%, #1d2a5c 120%); }
    .auth-panel::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px); background-size: 26px 26px; mask-image: radial-gradient(circle at 40% 40%, black 10%, transparent 70%); -webkit-mask-image: radial-gradient(circle at 40% 40%, black 10%, transparent 70%); pointer-events: none; }
    .auth-panel-inner { position: relative; z-index: 2; width: 100%; max-width: 520px; padding: 48px 56px; display: flex; flex-direction: column; align-items: flex-start; text-align: left; }

    .auth-logo-wrap { position: relative; width: clamp(150px, 26vh, 260px); margin-bottom: clamp(36px, 6vh, 64px); }
    .auth-logo-wrap::before { content: ''; position: absolute; inset: -30%; background: radial-gradient(circle, rgba(171,104,255,0.38), transparent 62%); filter: blur(18px); animation: logoGlow 4.5s ease-in-out infinite; z-index: 0; }
    .auth-logo { position: relative; z-index: 1; width: 100%; height: auto; display: block; animation: logoFloat 5.5s ease-in-out infinite; filter: drop-shadow(0 10px 24px rgba(120,60,255,0.35)); }
    @keyframes logoFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
    @keyframes logoGlow { 0%,100% { opacity: 0.55; transform: scale(0.96); } 50% { opacity: 1; transform: scale(1.04); } }

    .auth-eyebrow { font-family: 'Inter', sans-serif; font-size: 13px; letter-spacing: 0.3em; text-transform: uppercase; color: #c9a8ff; font-weight: 600; margin-bottom: 16px; animation: riseIn 0.6s 0.05s cubic-bezier(.2,.8,.3,1) both; }
    .auth-headline { font-family: 'Syne', sans-serif; font-size: clamp(34px, 5vh, 48px); font-weight: 800; line-height: 1.1; color: #fdfaff; letter-spacing: -0.02em; margin-bottom: 18px; animation: riseIn 0.6s 0.15s cubic-bezier(.2,.8,.3,1) both; }
    .auth-headline span { background: linear-gradient(90deg, #ffa43a, #ff5f7e 55%, #ab68ff); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .auth-sub { font-size: 16px; line-height: 1.7; color: #cbbfe6; max-width: 420px; animation: riseIn 0.6s 0.25s cubic-bezier(.2,.8,.3,1) both; }
    .auth-chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; animation: riseIn 0.6s 0.35s cubic-bezier(.2,.8,.3,1) both; }
    .auth-chip { font-size: 13px; padding: 9px 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.06); color: #e6dcff; backdrop-filter: blur(6px); }
    @keyframes riseIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

    /* ---------- right form side ---------- */
    .auth-form-side { flex: 1; display: flex; align-items: center; justify-content: center; padding: 32px; }
    .auth-card { width: 100%; max-width: 400px; text-align: left; animation: cardIn 0.5s cubic-bezier(.2,.8,.3,1) both; }
    @keyframes cardIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
    .auth-card-title { font-family: 'Syne', sans-serif; font-size: 28px; font-weight: 800; color: ${t.text}; margin-bottom: 6px; transition: color 0.3s; }
    .auth-card-sub { font-size: 14px; color: ${t.subText}; margin-bottom: 26px; }
    .auth-google-btn { width: 100%; height: 48px; border-radius: 12px; border: 1px solid ${t.inputBorder}; background: ${t.bg}; color: ${t.text}; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer; transition: background 0.2s, border-color 0.2s, transform 0.1s; }
    .auth-google-btn:hover { background: ${t.inputBg}; border-color: ${t.inputHoverBorder}; }
    .auth-google-btn:active { transform: scale(0.98); }
    .auth-divider { display: flex; align-items: center; gap: 12px; margin: 22px 0; color: ${t.subText}; font-size: 13px; }
    .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: ${t.inputBorder}; }
    .auth-field { margin-bottom: 16px; }
    .auth-field label { display: block; font-size: 13px; font-weight: 600; color: ${t.text}; margin-bottom: 8px; }
    .auth-input-wrap { position: relative; }
    .auth-field input[type="text"], .auth-field input[type="email"], .auth-field input[type="password"] { width: 100%; height: 48px; padding: 0 16px; border-radius: 12px; border: 1px solid ${t.inputBorder}; background: ${t.inputBg}; color: ${t.text}; font-family: 'Inter', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s, background 0.3s, box-shadow 0.2s; box-sizing: border-box; }
    .auth-field input:focus { border-color: #ab68ff; box-shadow: 0 0 0 3px rgba(171,104,255,0.18); }
    .auth-input-wrap input { padding-right: 64px !important; }
    .auth-show-btn { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #ab68ff; font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; padding: 6px 8px; border-radius: 6px; }
    .auth-show-btn:hover { background: rgba(171,104,255,0.12); }
    .auth-remember { display: flex; align-items: center; gap: 10px; font-size: 14px; color: ${t.subText}; margin: 2px 0 18px; cursor: pointer; user-select: none; }
    .auth-remember input { appearance: none; -webkit-appearance: none; width: 20px; height: 20px; border-radius: 6px; border: 1px solid ${t.inputBorder}; background: ${t.inputBg}; cursor: pointer; display: grid; place-content: center; transition: background 0.15s, border-color 0.15s; margin: 0; }
    .auth-remember input:checked { background: #8b3cff; border-color: #8b3cff; }
    .auth-remember input:checked::after { content: ''; width: 5px; height: 10px; border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-1px, -1px); }
    .auth-submit { width: 100%; height: 50px; border-radius: 12px; border: none; background: linear-gradient(90deg, #ab68ff, #8b3cff); color: #fff; font-family: 'Inter', sans-serif; font-size: 15px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 10px 26px rgba(139,60,255,0.35); transition: opacity 0.15s, transform 0.1s, box-shadow 0.2s; }
    .auth-submit:hover:not(:disabled) { opacity: 0.93; box-shadow: 0 12px 30px rgba(139,60,255,0.45); }
    .auth-submit:active:not(:disabled) { transform: scale(0.98); }
    .auth-submit:disabled { opacity: 0.6; cursor: not-allowed; }
    .auth-spinner { width: 14px; height: 14px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.4); border-top-color: #fff; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .auth-toggle { text-align: center; font-size: 14px; color: ${t.subText}; margin-top: 24px; }
    .auth-toggle button { background: none; border: none; color: #8b3cff; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; padding: 0; margin-left: 6px; }
    .auth-toggle button:hover { text-decoration: underline; }
    .auth-message { font-size: 13px; padding: 10px 12px; border-radius: 8px; margin-bottom: 16px; animation: msgIn 0.25s ease both; line-height: 1.5; }
    @keyframes msgIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
    .auth-message.error { background: rgba(239,68,68,0.1); color: #ef4444; border: 1px solid rgba(239,68,68,0.25); }
    .auth-message.info { background: rgba(16,163,127,0.1); color: #10a37f; border: 1px solid rgba(16,163,127,0.25); }

    /* ---------- sign-up wizard ---------- */
    .wiz-progress { display: flex; gap: 6px; margin-bottom: 8px; }
    .wiz-seg { flex: 1; height: 4px; border-radius: 4px; background: ${t.inputBorder}; overflow: hidden; position: relative; }
    .wiz-seg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #ab68ff, #8b3cff); transform: scaleX(0); transform-origin: left; transition: transform 0.45s cubic-bezier(.2,.8,.3,1); }
    .wiz-seg.done::after { transform: scaleX(1); }
    .wiz-count { font-size: 12px; color: ${t.subText}; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 22px; }
    .wiz-stage { position: relative; overflow: hidden; margin: 0 -4px; padding: 0 4px; }
    .wiz-step { animation: wizFwd 0.38s cubic-bezier(.2,.8,.3,1) both; }
    .wiz-step.back { animation-name: wizBack; }
    @keyframes wizFwd { from { opacity: 0; transform: translateX(36px); } to { opacity: 1; transform: none; } }
    @keyframes wizBack { from { opacity: 0; transform: translateX(-36px); } to { opacity: 1; transform: none; } }
    .wiz-q { font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 800; color: ${t.text}; line-height: 1.2; margin-bottom: 8px; }
    .wiz-hint { font-size: 14px; color: ${t.subText}; margin-bottom: 22px; line-height: 1.5; }
    .wiz-strength { display: flex; gap: 5px; margin: 10px 0 4px; }
    .wiz-strength i { flex: 1; height: 4px; border-radius: 3px; background: ${t.inputBorder}; transition: background 0.25s; }
    .wiz-strength-label { font-size: 12px; color: ${t.subText}; min-height: 16px; }
    .wiz-purposes { display: grid; gap: 10px; }
    .wiz-purpose { display: flex; align-items: center; gap: 14px; text-align: left; padding: 14px 16px; border-radius: 12px; border: 1px solid ${t.inputBorder}; background: ${t.inputBg}; color: ${t.text}; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; opacity: 0; animation: riseIn 0.4s cubic-bezier(.2,.8,.3,1) forwards; transition: border-color 0.18s, background 0.18s, transform 0.12s, box-shadow 0.2s; }
    .wiz-purpose:hover { border-color: #ab68ff; transform: translateY(-1px); }
    .wiz-purpose.selected { border-color: #8b3cff; background: rgba(139,60,255,0.12); box-shadow: 0 0 0 3px rgba(139,60,255,0.16); }
    .wiz-purpose-icon { font-size: 20px; width: 28px; text-align: center; }
    .wiz-purpose-label { flex: 1; }
    .wiz-purpose-check { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid ${t.inputBorder}; display: grid; place-content: center; transition: all 0.18s; flex-shrink: 0; }
    .wiz-purpose.selected .wiz-purpose-check { background: #8b3cff; border-color: #8b3cff; }
    .wiz-purpose.selected .wiz-purpose-check::after { content: ''; width: 4px; height: 8px; border: solid #fff; border-width: 0 2px 2px 0; transform: rotate(45deg) translate(-0.5px, -0.5px); }
    .wiz-actions { display: flex; gap: 10px; margin-top: 22px; }
    .wiz-back { height: 50px; padding: 0 20px; border-radius: 12px; border: 1px solid ${t.inputBorder}; background: transparent; color: ${t.text}; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: background 0.15s, border-color 0.15s; }
    .wiz-back:hover { background: ${t.inputBg}; border-color: ${t.inputHoverBorder}; }
    .wiz-actions .auth-submit { flex: 1; }
    .wiz-shake { animation: shake 0.35s ease; }
    @keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }

    .auth-mobile-brand { display: none; }
    @media (max-width: 900px) {
      .auth-panel { display: none; }
      .auth-form-side { padding: 24px; align-items: flex-start; padding-top: 72px; }
      .auth-mobile-brand { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-bottom: 26px; }
      .auth-mobile-brand img { width: 96px; height: auto; animation: logoFloat 5.5s ease-in-out infinite; filter: drop-shadow(0 6px 16px rgba(120,60,255,0.35)); }
      .auth-mobile-brand span { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 14px; letter-spacing: 0.26em; text-transform: uppercase; color: ${t.subText}; }
      .auth-theme-btn { top: 14px; right: 14px; width: 40px; height: 40px; }
    }
    @media (max-height: 640px) and (min-width: 901px) {
      .auth-logo-wrap { width: 120px; margin-bottom: 24px; }
      .auth-panel-inner { padding-top: 24px; padding-bottom: 24px; }
      .auth-chips { margin-top: 18px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .auth-logo, .auth-logo-wrap::before, .auth-card, .wiz-step, .wiz-purpose,
      .auth-eyebrow, .auth-headline, .auth-sub, .auth-chips, .auth-mobile-brand img { animation: none !important; opacity: 1 !important; }
    }
  `;
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 18 18">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.9c1.7-1.57 2.7-3.88 2.7-6.62z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.9-2.26c-.8.54-1.84.86-3.06.86-2.35 0-4.34-1.59-5.05-3.72H.95v2.33A9 9 0 0 0 9 18z"/>
      <path fill="#FBBC05" d="M3.95 10.7A5.4 5.4 0 0 1 3.66 9c0-.59.1-1.17.29-1.7V4.97H.95A9 9 0 0 0 0 9c0 1.45.35 2.83.95 4.03l3-2.33z"/>
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .95 4.97l3 2.33C4.66 5.17 6.65 3.58 9 3.58z"/>
    </svg>
  );
}

function ThemeIcon({ isDark }) {
  return isDark ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0..4
}

const STRENGTH_LABELS = ["", "Weak", "Okay", "Good", "Strong"];
const STRENGTH_COLORS = ["", "#ef4444", "#f5b942", "#4f8cff", "#10a37f"];

export default function AuthScreen({ t, isDark, onToggleTheme }) {
  const [mode, setMode] = useState("signin");

  // sign-in
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);

  // sign-up wizard
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState("fwd");
  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState("");
  const [shake, setShake] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const inputRef = useRef(null);

  // focus the input of each new wizard step
  useEffect(() => {
    if (mode !== "signup") return;
    const id = setTimeout(() => inputRef.current?.focus(), 380);
    return () => clearTimeout(id);
  }, [step, mode]);

  const switchMode = (next) => {
    setMode(next);
    setError(""); setInfo("");
    setStep(0); setDir("fwd");
    setShowPw(false);
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 380);
  };

  const handleGoogle = async () => {
    setError(""); setInfo(""); setGoogleLoading(true);
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (err) { setError(err.message); setGoogleLoading(false); }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError(""); setInfo("");
    if (!email || !password) { setError("Enter both an email and a password."); triggerShake(); return; }
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) throw err;
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const validateStep = () => {
    const key = SIGNUP_STEPS[step].key;
    if (key === "name" && name.trim().length < 2) return "Please tell us your name (at least 2 letters).";
    if (key === "email" && !/^\S+@\S+\.\S+$/.test(email.trim())) return "That email doesn't look right — please check it.";
    if (key === "password" && password.length < 6) return "Password should be at least 6 characters.";
    if (key === "purpose" && !purpose) return "Pick one so we can tailor your experience.";
    return "";
  };

  const handleSignUpNext = async (e) => {
    e.preventDefault();
    setError(""); setInfo("");
    const problem = validateStep();
    if (problem) { setError(problem); triggerShake(); return; }

    if (step < SIGNUP_STEPS.length - 1) {
      setDir("fwd");
      setStep(step + 1);
      return;
    }

    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: name.trim(), purpose } },
      });
      if (err) throw err;
      setInfo("Account created — check your inbox to confirm your email before signing in.");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    setError(""); setInfo("");
    setDir("back");
    setStep(Math.max(0, step - 1));
  };

  const strength = passwordStrength(password);
  const current = SIGNUP_STEPS[step];
  const isLast = step === SIGNUP_STEPS.length - 1;

  const renderStepBody = () => {
    switch (current.key) {
      case "name":
        return (
          <div className="auth-field">
            <input ref={inputRef} type="text" autoComplete="name" value={name}
              onChange={(e) => setName(e.target.value)} placeholder="Your full name" aria-label="Name" />
          </div>
        );
      case "email":
        return (
          <div className="auth-field">
            <input ref={inputRef} type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Email" />
          </div>
        );
      case "password":
        return (
          <div className="auth-field">
            <div className="auth-input-wrap">
              <input ref={inputRef} type={showPw ? "text" : "password"} autoComplete="new-password" value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" aria-label="Password" />
              <button type="button" className="auth-show-btn" onClick={() => setShowPw(v => !v)}>
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
            <div className="wiz-strength">
              {[1, 2, 3, 4].map(i => (
                <i key={i} style={{ background: i <= strength ? STRENGTH_COLORS[strength] : undefined }} />
              ))}
            </div>
            <div className="wiz-strength-label">{password ? STRENGTH_LABELS[strength] || "Too short" : ""}</div>
          </div>
        );
      case "purpose":
        return (
          <div className="wiz-purposes" role="radiogroup" aria-label="Purpose">
            {PURPOSES.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={purpose === p.id}
                className={`wiz-purpose ${purpose === p.id ? "selected" : ""}`}
                style={{ animationDelay: `${0.05 + i * 0.06}s` }}
                onClick={() => { setPurpose(p.id); setError(""); }}
              >
                <span className="wiz-purpose-icon">{p.icon}</span>
                <span className="wiz-purpose-label">{p.label}</span>
                <span className="wiz-purpose-check" />
              </button>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="auth-shell">
      <style>{buildAuthCSS(t)}</style>

      <button
        type="button"
        className="auth-theme-btn"
        onClick={onToggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Light mode" : "Dark mode"}
      >
        <ThemeIcon isDark={isDark} />
      </button>

      {/* ---------- brand panel ---------- */}
      <div className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-logo-wrap">
            <img className="auth-logo" src={garudaLogo} alt="Garuda AI logo" />
          </div>
          <div className="auth-eyebrow">Garuda AI</div>
          <div className="auth-headline">Ask further.<br /><span>Fly faster.</span></div>
          <div className="auth-sub">
            One account, every conversation saved and synced — sign in to pick up exactly where you left off.
          </div>
          <div className="auth-chips">
            <span className="auth-chip">Synced chats</span>
            <span className="auth-chip">Image understanding</span>
            <span className="auth-chip">Works on every device</span>
          </div>
        </div>
      </div>

      {/* ---------- form side ---------- */}
      <div className="auth-form-side">
        <div className="auth-card" key={mode}>
          <div className="auth-mobile-brand">
            <img src={garudaLogo} alt="Garuda AI" />
            <span>Garuda AI</span>
          </div>

          {mode === "signin" ? (
            <>
              <div className="auth-card-title">Welcome back</div>
              <div className="auth-card-sub">Sign in to continue the conversation.</div>

              {error && <div className="auth-message error">{error}</div>}
              {info && <div className="auth-message info">{info}</div>}

              <button className="auth-google-btn" onClick={handleGoogle} disabled={googleLoading} type="button">
                {googleLoading
                  ? <span className="auth-spinner" style={{ borderTopColor: t.text, borderColor: `${t.text}44` }} />
                  : <GoogleIcon />}
                Continue with Google
              </button>

              <div className="auth-divider">or use your email</div>

              <form onSubmit={handleSignIn} className={shake ? "wiz-shake" : ""}>
                <div className="auth-field">
                  <label htmlFor="email">Email</label>
                  <input id="email" type="email" autoComplete="email" value={email}
                    onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </div>
                <div className="auth-field">
                  <label htmlFor="password">Password</label>
                  <div className="auth-input-wrap">
                    <input id="password" type={showPw ? "text" : "password"} autoComplete="current-password"
                      value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
                    <button type="button" className="auth-show-btn" onClick={() => setShowPw(v => !v)}>
                      {showPw ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                <label className="auth-remember">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  Remember me
                </label>
                <button className="auth-submit" type="submit" disabled={loading}>
                  {loading && <span className="auth-spinner" />}
                  Sign in
                </button>
              </form>

              <div className="auth-toggle">
                Don't have an account?
                <button type="button" onClick={() => switchMode("signup")}>Sign up</button>
              </div>
            </>
          ) : (
            <>
              <div className="auth-card-title">Create your account</div>
              <div className="auth-card-sub">Just a few quick questions.</div>

              {error && <div className="auth-message error">{error}</div>}
              {info && <div className="auth-message info">{info}</div>}

              {!info && (
                <>
                  <div className="wiz-progress" aria-hidden="true">
                    {SIGNUP_STEPS.map((s, i) => (
                      <div key={s.key} className={`wiz-seg ${i <= step ? "done" : ""}`} />
                    ))}
                  </div>
                  <div className="wiz-count">Step {step + 1} of {SIGNUP_STEPS.length}</div>

                  <form onSubmit={handleSignUpNext}>
                    <div className="wiz-stage">
                      <div key={step} className={`wiz-step ${dir === "back" ? "back" : ""} ${shake ? "wiz-shake" : ""}`}>
                        <div className="wiz-q">{current.title}</div>
                        <div className="wiz-hint">{current.sub}</div>
                        {renderStepBody()}
                      </div>
                    </div>

                    <div className="wiz-actions">
                      {step > 0 && (
                        <button type="button" className="wiz-back" onClick={goBack}>Back</button>
                      )}
                      <button className="auth-submit" type="submit" disabled={loading}>
                        {loading && <span className="auth-spinner" />}
                        {isLast ? "Create account" : "Continue"}
                      </button>
                    </div>
                  </form>
                </>
              )}

              <div className="auth-toggle">
                Already have an account?
                <button type="button" onClick={() => switchMode("signin")}>Sign in</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}