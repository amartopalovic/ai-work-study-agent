import { createContext, useContext, useEffect, useState } from "react";
import { getMe, logoutUser } from "../api/authApi.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    getMe()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  function loginSuccess(data) {
    localStorage.setItem("token", data.token);
    setUser(data.user);
  }

  // Tell the server first so it revokes the token; clear locally either way.
  async function logout() {
    try {
      await logoutUser();
    } catch {
      // Token already expired or server unreachable — the local clear still applies.
    }
    localStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, loginSuccess, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
