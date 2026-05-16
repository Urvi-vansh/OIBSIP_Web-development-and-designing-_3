import { useState } from "react";
import { KeyRound, LogIn, Mail, Pizza, ShieldCheck, UserPlus } from "lucide-react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const ADMIN_EMAIL = "admin@pizza.test";

export default function AuthPage({ notice }) {
  const { loginSession } = useAuth();
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("user");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState(notice || "");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "login") {
        const body = { ...form, role };
        const data = await api("/auth/login", { method: "POST", body: JSON.stringify(body) });
        loginSession(data.token, data.user);
      } else if (mode === "register") {
        const body = { ...form, role };
        const data = await api("/auth/register", { method: "POST", body: JSON.stringify(body) });
        setMessage(data.message);
        setMode("login");
      } else {
        const data = await api("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email: form.email }) });
        setMessage(data.message);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function resendVerification() {
    setBusy(true);
    setMessage("");
    try {
      const data = await api("/auth/resend-verification", {
        method: "POST",
        body: JSON.stringify({ email: form.email })
      });
      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-panel">
        <div className="auth-brand">
          <div className="brand big"><span className="brand-mark"><Pizza size={30} /></span> Pizza Craft</div>
          <p>Order custom pizzas and track every kitchen update.</p>
        </div>
        <div className="tabs">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}><LogIn size={16} /> Login</button>
          <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}><UserPlus size={16} /> Register</button>
          <button className={mode === "forgot" ? "active" : ""} onClick={() => setMode("forgot")}><KeyRound size={16} /> Reset</button>
        </div>
        <form onSubmit={submit} className="form-card">
          {mode === "register" && (
            <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          )}
          {(mode === "login" || mode === "register") && (
            <>
              <div className="role-row">
                <button
                  type="button"
                  className={`role-option ${role === "user" ? "selected" : ""}`}
                  onClick={() => {
                    setRole("user");
                    setForm((current) => current.email === ADMIN_EMAIL ? { ...current, email: "" } : current);
                  }}
                >
                  👤 User
                </button>
                <button
                  type="button"
                  className={`role-option ${role === "admin" ? "selected" : ""}`}
                  onClick={() => {
                    setRole("admin");
                    if (mode === "login") {
                      setForm((current) => ({ ...current, email: ADMIN_EMAIL }));
                    }
                  }}
                >
                  🔐 Admin
                </button>
              </div>
              <p className="role-note">
                {mode === "login" 
                  ? (role === "admin" ? "Admin login uses the single seeded admin account." : "Login as a normal user.")
                  : (role === "admin" ? "Register as an admin to manage inventory and orders." : "Register as a user to place orders.")
                }
              </p>
            </>
          )}
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          {mode !== "forgot" && (
            <label>Password<input type="password" minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          )}
          <button className="primary" disabled={busy}>
            <Mail size={18} /> {busy ? "Please wait..." : mode === "forgot" ? "Send reset link" : mode}
          </button>
          {mode === "login" && (
            <button className="link-button" type="button" onClick={resendVerification} disabled={busy || !form.email}>
              Resend verification email
            </button>
          )}
          {message && <p className="message">{message}</p>}
        </form>
        <div className="auth-footnote"><ShieldCheck size={15} /> Email verification and reset links are sent securely.</div>
      </section>
    </main>
  );
}
