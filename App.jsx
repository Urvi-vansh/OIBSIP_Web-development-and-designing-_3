import { useEffect, useMemo, useState } from "react";
import { ChefHat, LogOut, MailCheck, ShieldCheck, UserRound } from "lucide-react";
import { api } from "./api/client.js";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import UserDashboard from "./pages/UserDashboard.jsx";
import { useAuth } from "./context/AuthContext.jsx";

export default function App() {
  const { user, loading, logout } = useAuth();
  const [notice, setNotice] = useState("");
  const params = useMemo(() => new URLSearchParams(window.location.search), []);

  useEffect(() => {
    const verifyToken = params.get("token");
    if (window.location.pathname === "/verify-email" && verifyToken) {
      api("/auth/verify-email", { method: "POST", body: JSON.stringify({ token: verifyToken }) })
        .then((data) => setNotice(data.message))
        .catch((error) => setNotice(error.message));
    }
  }, [params]);

  if (loading) return <main className="center-screen">Loading kitchen...</main>;

  if (!user && window.location.pathname === "/reset-password") {
    return (
      <main className="auth-layout">
        <section className="auth-panel">
          <div className="brand big"><ChefHat size={34} /> Pizza Craft</div>
          <ResetPassword />
        </section>
      </main>
    );
  }

  if (!user) return <AuthPage notice={notice} />;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark"><ChefHat size={22} /></span> Pizza Craft</div>
        <div className="user-chip">
          {user.role === "admin" ? <ShieldCheck size={16} /> : <UserRound size={16} />}
          <span>{user.name}</span>
          <button className="icon-button" title="Logout" onClick={logout}><LogOut size={18} /></button>
        </div>
      </header>
      {notice && <div className="notice"><MailCheck size={18} /> {notice}</div>}
      {user.role === "admin" ? <AdminDashboard /> : <UserDashboard />}
    </div>
  );
}
