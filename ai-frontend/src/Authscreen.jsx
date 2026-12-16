import { useState, useEffect } from "react";
import "./auth.css";
import * as db from "./database";
import PhoenixLoader from "./PhoenixLoader";
import ThemeIcon from "./ThemeIcon";

// Resolve the logo without a hard import: if the file is renamed or missing the
// build still succeeds and the brand panel simply shows the wordmark.
const logos = import.meta.glob("./assets/**/garuda-logo*.{png,svg,webp}", { eager: true, import: "default" });
const logo = Object.values(logos)[0];

// Works whether database.js exports `supabase` by name or as default.
const supabase = db.supabase ?? db.default;

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/>
  </svg>
);

const Brand = () => (
  <aside className="brand">
        {logo
          ? <img className="logo" src={logo} alt="Garuda AI logo" />
          : <span className="logo-emoji" role="img" aria-label="Garuda AI">🦅</span>}
        <p className="wordmark">Garuda AI</p>
        <h1 className="headline">Ask further.<br /><span>Fly faster.</span></h1>
        <p className="tagline">One account, every conversation saved and synced — sign in to pick up exactly where you left off.</p>
        <ul className="perks"><li>Synced chats</li><li>Image understanding</li><li>Works on every device</li></ul>
      </aside>
);

const SignIn = ({ onSubmit, onGoogle, onSignUp, onForgot }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [gLoading, setGLoading] = useState(false);

  const validate = () => {
    const e = {};
    const t = email.trim();
    if (!t) e.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(t)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Password is required.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (loading || !validate()) return;
    setLoading(true);
    try { await onSubmit?.({ email: email.trim(), password, remember }); }
    catch (err) { setErrors({ form: err?.message || "Sign in failed. Please try again." }); }
    finally { setLoading(false); }
  };

  const google = async () => {
    setErrors({});
    setGLoading(true);
    try { await onGoogle?.(); } // on success the browser redirects to Google
    catch (err) { setErrors({ form: err?.message || "Google sign-in failed. Please try again." }); setGLoading(false); }
  };

  return (
    <div className="card view-enter">
          {(loading || gLoading) && <PhoenixLoader overlay size={140} label="Signing you in" />}
          <h2>Welcome back</h2>
          <p className="sub">Sign in to continue the conversation.</p>

          <button type="button" className="google" onClick={google} disabled={gLoading}>
            {gLoading ? <span className="spinner" style={{ borderColor: "var(--border)", borderTopColor: "var(--accent)" }} /> : <GoogleIcon />} Continue with Google
          </button>
          <div className="divider">or use your email</div>

          <form onSubmit={submit} noValidate>
            {errors.form && <div className="banner" role="alert">{errors.form}</div>}

            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
              {errors.email && <span id="email-err" className="err" role="alert">{errors.email}</span>}
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <div className="input-wrap has-toggle">
                <input id="password" type={show ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password} aria-describedby={errors.password ? "pw-err" : undefined} />
                <button type="button" className="toggle" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
                  {show ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password && <span id="pw-err" className="err" role="alert">{errors.password}</span>}
            </div>

            <div className="row">
              <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label>
              {onForgot && <button type="button" className="link" onClick={onForgot}>Forgot password?</button>}
            </div>

            <button type="submit" className="btn" disabled={loading}>
              {loading ? (<><span className="spinner" /> Signing in…</>) : "Sign in"}
            </button>
          </form>

          <p className="foot">Don’t have an account? <button type="button" className="link" onClick={onSignUp}>Sign up</button></p>
        </div>
  );
};

const USES = ["Study & exams", "Coding", "Work & writing", "Creative ideas", "Just exploring"];
const TOTAL = 5;

const strengthOf = (p) => {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  return p ? Math.max(s, 1) : 0;
};

const SignUp = ({ onSubmit, onSignIn }) => {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [d, setD] = useState({ name: "", email: "", password: "", uses: [], agree: false });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k, v) => { setD((p) => ({ ...p, [k]: v })); setErr(""); };
  const first = d.name.trim().split(" ")[0];
  const sc = strengthOf(d.password);
  const labels = ["", "Weak", "Fair", "Good", "Strong"];

  const check = () => {
    if (step === 0 && d.name.trim().length < 2) return "Please tell us your name.";
    if (step === 1 && !/^\S+@\S+\.\S+$/.test(d.email.trim())) return "Enter a valid email address.";
    if (step === 2 && d.password.length < 8) return "Use at least 8 characters.";
    if (step === 4 && !d.agree) return "Please accept the terms to continue.";
    return "";
  };
  const go = (n) => { setDir(n > step ? 1 : -1); setStep(n); setErr(""); };
  const back = () => (step === 0 ? onSignIn() : go(step - 1));

  const next = async (e) => {
    e.preventDefault();
    if (loading) return;
    const m = check();
    if (m) { setErr(m); return; }
    if (step < TOTAL - 1) { go(step + 1); return; }
    setLoading(true);
    try {
      await onSubmit?.({ ...d, name: d.name.trim(), email: d.email.trim() });
      setDone(true);
    } catch (ex) { setErr(ex?.message || "Could not create your account. Please try again."); }
    finally { setLoading(false); }
  };

  if (done) {
    return (
      <div className="card up view-enter">
        <div className="done">
          <div className="tick" aria-hidden="true">✓</div>
          <h2 className="q">Welcome aboard, {first}!</h2>
          <p className="sub">We sent a confirmation link to <b>{d.email.trim()}</b>. Confirm it, then sign in.</p>
          <button type="button" className="btn" onClick={onSignIn}>Go to sign in</button>
        </div>
      </div>
    );
  }

  const field = (id, label, input) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {input}
      {err && <span id="su-err" className="err" role="alert">{err}</span>}
    </div>
  );
  const bad = { "aria-invalid": !!err, "aria-describedby": err ? "su-err" : undefined };

  return (
    <div className="card up view-enter">
      {loading && <PhoenixLoader overlay size={140} label="Creating your account" />}
      <div className="topbar">
        <button type="button" className="back" onClick={back} aria-label={step === 0 ? "Back to sign in" : "Previous question"}>← Back</button>
        <span>Step {step + 1} of {TOTAL}</span>
      </div>
      <div className="progress" role="progressbar" aria-valuemin="1" aria-valuemax={TOTAL} aria-valuenow={step + 1}>
        <i style={{ width: ((step + 1) / TOTAL) * 100 + "%" }} />
      </div>

      <div className="slider">
        <form key={step} className={"slide " + (dir > 0 ? "from-right" : "from-left")} onSubmit={next} noValidate>
          {step === 0 && (<>
            <h2 className="q">Let’s get you started</h2>
            <p className="sub">What should we call you?</p>
            {field("su-name", "Full name",
              <input id="su-name" autoFocus autoComplete="name" placeholder="e.g. Aarav Sharma" value={d.name} onChange={(e) => set("name", e.target.value)} {...bad} />)}
          </>)}

          {step === 1 && (<>
            <h2 className="q">Nice to meet you, {first}</h2>
            <p className="sub">What’s your email address?</p>
            {field("su-email", "Email",
              <input id="su-email" type="email" inputMode="email" autoFocus autoComplete="email" placeholder="you@example.com" value={d.email} onChange={(e) => set("email", e.target.value)} {...bad} />)}
          </>)}

          {step === 2 && (<>
            <h2 className="q">Create a password</h2>
            <p className="sub">Use 8+ characters. Mix in numbers and symbols to make it stronger.</p>
            {field("su-pw", "Password",
              <>
                <div className="input-wrap has-toggle">
                  <input id="su-pw" type={show ? "text" : "password"} autoFocus autoComplete="new-password" placeholder="Create a password" value={d.password} onChange={(e) => set("password", e.target.value)} {...bad} />
                  <button type="button" className="toggle" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>{show ? "Hide" : "Show"}</button>
                </div>
                <div className={"meter s" + sc} aria-hidden="true"><i /><i /><i /><i /></div>
                <div className="meter-label">{labels[sc] || "Password strength"}</div>
              </>)}
          </>)}

          {step === 3 && (<>
            <h2 className="q">What will you use Garuda AI for?</h2>
            <p className="sub">Pick any that fit. This helps us tailor your experience.</p>
            <div className="chips">
              {USES.map((u) => (
                <button type="button" key={u} className="chip" aria-pressed={d.uses.includes(u)}
                  onClick={() => set("uses", d.uses.includes(u) ? d.uses.filter((x) => x !== u) : [...d.uses, u])}>{u}</button>
              ))}
            </div>
          </>)}

          {step === 4 && (<>
            <h2 className="q">Almost there!</h2>
            <p className="sub">Double-check your details, then create your account.</p>
            <div className="summary">
              <div><b>Name:</b> {d.name.trim()}</div>
              <div><b>Email:</b> {d.email.trim()}</div>
              {d.uses.length > 0 && <div><b>Using it for:</b> {d.uses.join(", ")}</div>}
            </div>
            <label className="check" style={{ marginBottom: "1.2rem" }}>
              <input type="checkbox" checked={d.agree} onChange={(e) => set("agree", e.target.checked)} /> I agree to the Terms and Privacy Policy
            </label>
            {err && <span className="err" role="alert" style={{ marginBottom: "1rem" }}>{err}</span>}
          </>)}

          <button type="submit" className="btn" disabled={loading}>
            {loading ? (<><span className="spinner" /> Creating account…</>) : step === TOTAL - 1 ? "Create account" : "Continue →"}
          </button>
          {step === 3 && <button type="button" className="link skip" onClick={() => go(4)}>Skip for now</button>}
        </form>
      </div>

      <p className="foot">Already have an account? <button type="button" className="link" onClick={onSignIn}>Sign in</button></p>
    </div>
  );
};

/**
 * Drop-in replacement for the old AuthScreen. App.jsx keeps rendering
 * <AuthScreen t={t} isDark={isDark} onToggleTheme={...} /> and reacts to
 * supabase.auth.onAuthStateChange, so nothing else needs to change.
 */
export default function AuthScreen({ isDark, onToggleTheme }) {
  const [view, setView] = useState("in");
  // Follow the app's theme when App.jsx passes one, else the OS preference.
  const dark = typeof isDark === "boolean" ? isDark
    : typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

  // Neutralise html/body/#root defaults (e.g. Vite's centred, padded #root) only
  // while this screen is mounted, so the chat UI's own layout is never touched.
  useEffect(() => {
    const el = document.documentElement;
    el.classList.add("ga-auth-active");
    return () => el.classList.remove("ga-auth-active");
  }, []);

  const handleSignIn = async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error; // shown in the form; on success App.jsx swaps to the chat
  };

  const handleSignUp = async ({ name, email, password, uses }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, uses } },
    });
    if (error) throw error;
    // With email confirmation on, Supabase returns no error for an email that
    // is already registered, only a user with an empty identities list.
    if (data?.user?.identities?.length === 0) {
      throw new Error("An account with this email already exists. Try signing in instead.");
    }
  };

  const handleGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) throw error;
  };

  return (
    <div className="ga-auth" data-theme={dark ? "dark" : "light"}>
      <main className="page">
        <Brand />
        <section className="panel">
          {onToggleTheme && (
            <button type="button" className="theme-toggle" onClick={onToggleTheme}
              aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} title={dark ? "Light mode" : "Dark mode"}><ThemeIcon isDark={dark} /></button>
          )}
          {view === "in" ? (
            <SignIn key="in" onSubmit={handleSignIn} onGoogle={handleGoogle} onSignUp={() => setView("up")} />
          ) : (
            <SignUp key="up" onSubmit={handleSignUp} onSignIn={() => setView("in")} />
          )}
        </section>
      </main>
    </div>
  );
}