import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const syncPath = (path) => {
    if (window.location.pathname !== path) {
      window.history.replaceState({}, "", path);
    }
  };

  const loadSessionAndProfile = async () => {
    if (!API_URL) {
      setErrorMsg("Missing VITE_API_URL in your .env file.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const statusRes = await fetch(`${API_URL}/api/auth/status`, {
        credentials: "include",
      });
      const statusData = await statusRes.json();

      if (!statusRes.ok || !statusData.success || !statusData.authenticated) {
        setUser(null);
        syncPath("/");
        return;
      }

      const profileRes = await fetch(`${API_URL}/api/user/profile`, {
        credentials: "include",
      });
      const profileData = await profileRes.json();

      if (!profileRes.ok || !profileData.success || !profileData.user) {
        setUser(null);
        syncPath("/");
        return;
      }

      setUser(profileData.user);
      syncPath("/home");
    } catch (err) {
      setErrorMsg(
        "Unable to reach the backend server. If Render was sleeping, wait up to a minute and refresh."
      );
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessionAndProfile();
  }, []);

  const handleLogin = () => {
    window.location.href = `${API_URL}/api/auth/google`;
  };

  const handleLogout = async () => {
    setErrorMsg("");
    try {
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      setErrorMsg("Logout request encountered an error, clearing local view.");
    } finally {
      setUser(null);
      syncPath("/");
    }
  };

  if (loading) {
    return (
      <main
        style={{
          maxWidth: 420,
          margin: "5rem auto",
          padding: "2rem",
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <p>Checking authentication status...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main
        style={{
          maxWidth: 420,
          margin: "5rem auto",
          padding: "2rem",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
          textAlign: "center",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <h1 style={{ marginTop: 0 }}>Sign In</h1>
        <p style={{ color: "#4b5563" }}>
          Log in with your Google account to access your home page.
        </p>

        <button
          type="button"
          onClick={handleLogin}
          style={{
            marginTop: "1rem",
            padding: "0.75rem 1.5rem",
            fontSize: "1rem",
            fontWeight: 600,
            cursor: "pointer",
            borderRadius: 8,
            border: "1px solid #d1d5db",
            backgroundColor: "#ffffff",
          }}
        >
          Login with Google
        </button>

        {errorMsg && (
          <p style={{ color: "#b91c1c", marginTop: "1rem", fontSize: "0.9rem" }}>
            {errorMsg}
          </p>
        )}
      </main>
    );
  }

  return (
    <main
      style={{
        maxWidth: 440,
        margin: "5rem auto",
        padding: "2rem",
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        textAlign: "center",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1 style={{ marginTop: 0 }}>Home</h1>

      {user.profilePicture && (
        <img
          src={user.profilePicture}
          alt={user.fullName || "User profile"}
          width={96}
          height={96}
          referrerPolicy="no-referrer"
          style={{
            borderRadius: "9999px",
            objectFit: "cover",
            margin: "1rem auto",
            display: "block",
          }}
        />
      )}

      <h2 style={{ margin: "0.5rem 0 0.25rem" }}>{user.fullName}</h2>
      <p style={{ margin: 0, color: "#4b5563" }}>{user.email}</p>

      <button
        type="button"
        onClick={handleLogout}
        style={{
          marginTop: "1.5rem",
          padding: "0.65rem 1.4rem",
          fontSize: "0.95rem",
          fontWeight: 600,
          cursor: "pointer",
          borderRadius: 8,
          border: "none",
          backgroundColor: "#111827",
          color: "#ffffff",
        }}
      >
        Logout
      </button>

      {errorMsg && (
        <p style={{ color: "#b91c1c", marginTop: "1rem", fontSize: "0.9rem" }}>
          {errorMsg}
        </p>
      )}
    </main>
  );
}