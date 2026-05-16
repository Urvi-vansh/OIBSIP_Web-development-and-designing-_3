import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("pizza_user") || "null"));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("pizza_token")));

  useEffect(() => {
    if (!localStorage.getItem("pizza_token")) return;
    api("/auth/me")
      .then(({ user: currentUser }) => {
        setUser(currentUser);
        localStorage.setItem("pizza_user", JSON.stringify(currentUser));
      })
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, []);

  function loginSession(token, nextUser) {
    localStorage.setItem("pizza_token", token);
    localStorage.setItem("pizza_user", JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout() {
    localStorage.removeItem("pizza_token");
    localStorage.removeItem("pizza_user");
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, loginSession, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
