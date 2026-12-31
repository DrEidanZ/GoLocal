import { useCallback, useEffect, useState } from "react";

import Main from "./components/Main";
import { API_BASE_URL, getAuthHeaders, getAuthToken } from "./lib/api";
import { readStoredJSON } from "./lib/storage";
import Login from "./pages/Login";
import Register from "./pages/Register";

const readStoredUser = () => {
  const user = readStoredJSON("golocal-user", null);
  return getAuthToken() && user && typeof user === "object" ? user : null;
};

function App() {
  const [user, setUser] = useState(readStoredUser);
  const [showRegister, setShowRegister] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("golocal-dark-mode") === "true"
  );

  const userId = user?.id;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("golocal-dark-mode", String(darkMode));
  }, [darkMode]);

  const updateUser = useCallback((nextUser) => {
    localStorage.setItem("golocal-user", JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const signIn = (nextUser) => {
    localStorage.setItem("golocal-active-tab", "explore");
    setShowRegister(false);
    setUser(nextUser);
  };

  const signOut = useCallback(() => {
    localStorage.removeItem("golocal-token");
    localStorage.removeItem("golocal-user");
    localStorage.setItem("golocal-active-tab", "explore");
    setUser(null);
  }, []);

  // Refresh the stored user so server-side changes, such as admin access,
  // apply on reload.
  useEffect(() => {
    if (!userId) return undefined;

    let cancelled = false;

    const verifySession = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: getAuthHeaders(),
        });
        if (cancelled) return;

        if (response.status === 401 || response.status === 403) {
          signOut();
          return;
        }
        if (!response.ok) throw new Error("Could not verify the session.");

        const data = await response.json();
        if (!cancelled && data.user) updateUser(data.user);
      } catch (error) {
        console.warn("Session verification failed:", error.message);
      }
    };

    verifySession();

    return () => {
      cancelled = true;
    };
  }, [userId, signOut, updateUser]);

  if (!user) {
    return showRegister ? (
      <Register
        onRegister={signIn}
        onBackToLogin={() => setShowRegister(false)}
      />
    ) : (
      <Login onLogin={signIn} onRegister={() => setShowRegister(true)} />
    );
  }

  return (
    <Main
      key={user.id}
      user={user}
      onLogout={signOut}
      onUserUpdate={updateUser}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((current) => !current)}
    />
  );
}

export default App;
