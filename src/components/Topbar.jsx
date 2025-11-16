import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { auth } from "../firebase";

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      d="M12 3a6 6 0 0 1 6 6v2.8c0 .5.2 1 .6 1.4l1.1 1.1c.6.6.2 1.7-.6 1.7H4.9c-.8 0-1.2-1-.6-1.7l1.1-1.1c.4-.4.6-.9.6-1.4V9a6 6 0 0 1 6-6Z"
      fill="currentColor"
    />
    <path d="M14.5 18a2.5 2.5 0 0 1-5 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Topbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [displayName, setDisplayName] = useState("User");
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);

  const targets = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Manage Buses", path: "/manage-buses" },
    { label: "Manage Drivers", path: "/manage-drivers" },
    { label: "Student Details", path: "/student-details" },
    { label: "Live Tracking", path: "/live-tracking" },
    { label: "Set Route", path: "/set-route" },
    { label: "Admin Notifications", path: "/admin-notifications" },
    { label: "Settings", path: "/settings" },
    { label: "Help", path: "/help" },
    { label: "Reports", path: "/reports" },
  ];

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || user.email || "User");
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    if (showUserMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showUserMenu]);

  const results = targets.filter((t) => t.label.toLowerCase().includes(query.toLowerCase()));

  const handleSelect = (path) => {
    navigate(path);
    setShowResults(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      setShowUserMenu(false);
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 className="page-title">Admin Dashboard</h1>
      </div>

      <div className="topbar-actions">
        <div className="search-wrapper" style={{ position: "relative" }}>
          <input
            className="search-input"
            type="search"
            placeholder="Search (pages)"
            aria-label="Search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) {
                handleSelect(results[0].path);
              }
              if (e.key === "Escape") {
                setShowResults(false);
              }
            }}
          />
          {showResults && query && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                background: "#fff",
                border: "1px solid var(--border-soft)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                borderRadius: 12,
                zIndex: 20,
                padding: 8,
              }}
            >
              {results.length ? (
                results.slice(0, 6).map((r) => (
                  <button
                    key={r.path}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(r.path)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "8px 10px",
                      border: "none",
                      background: "transparent",
                      borderRadius: 8,
                      cursor: "pointer",
                      color: "var(--text-primary)",
                    }}
                    className="search-result-item"
                  >
                    {r.label}
                  </button>
                ))
              ) : (
                <div style={{ padding: "8px 10px", color: "var(--text-muted)" }}>No matches</div>
              )}
            </div>
          )}
        </div>
        <button className="icon-btn" type="button" aria-label="Notifications" onClick={() => navigate("/admin-notifications")}>
          <BellIcon />
        </button>
        <div style={{ position: "relative" }} ref={userMenuRef}>
          <button
            className="user-btn"
            type="button"
            onClick={() => setShowUserMenu((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={showUserMenu}
          >
            <span className="avatar">{(displayName || "U").charAt(0).toUpperCase()}</span>
            <span className="user-name">{displayName}</span>
            <ChevronDown />
          </button>
          {showUserMenu ? (
            <div
              role="menu"
              style={{
                position: "absolute",
                right: 0,
                top: "calc(100% + 8px)",
                background: "#fff",
                border: "1px solid var(--border-light)",
                borderRadius: 12,
                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                padding: 8,
                minWidth: 180,
                zIndex: 25,
              }}
            >
              <div style={{ padding: "8px 10px", color: "var(--text-muted)", fontSize: 13 }}>
                Signed in as
                <div style={{ fontWeight: 700, color: "var(--text-dark)", marginTop: 2 }}>{displayName}</div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 12px",
                  border: "none",
                  background: "transparent",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 700,
                }}
              >
                Logout
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
