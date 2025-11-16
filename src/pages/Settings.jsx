import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { firestore } from "../firebase";

const DEFAULTS = {
  appName: "TrackDash",
  etaBufferMinutes: 3,
  notificationsEnabled: true,
  defaultMapZoom: 13,
  etaRecalcSeconds: 15,
};

const Settings = () => {
  const [appName, setAppName] = useState(DEFAULTS.appName);
  const [etaBufferMinutes, setEtaBufferMinutes] = useState(DEFAULTS.etaBufferMinutes);
  const [notificationsEnabled, setNotificationsEnabled] = useState(DEFAULTS.notificationsEnabled);
  const [defaultMapZoom, setDefaultMapZoom] = useState(DEFAULTS.defaultMapZoom);
  const [etaRecalcSeconds, setEtaRecalcSeconds] = useState(DEFAULTS.etaRecalcSeconds);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const snap = await getDoc(doc(firestore, "settings", "app"));
        if (active && snap.exists()) {
          const data = snap.data() || {};
          setAppName(data.appName ?? DEFAULTS.appName);
          setEtaBufferMinutes(Number(data.etaBufferMinutes ?? DEFAULTS.etaBufferMinutes));
          setNotificationsEnabled(data.notificationsEnabled ?? DEFAULTS.notificationsEnabled);
          setDefaultMapZoom(Number(data.defaultMapZoom ?? DEFAULTS.defaultMapZoom));
          setEtaRecalcSeconds(Number(data.etaRecalcSeconds ?? DEFAULTS.etaRecalcSeconds));
        }
      } catch (err) {
        if (active) setError(err?.message || "Failed to load settings");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setToast(null);

    const etaBuffer = Number(etaBufferMinutes);
    const zoom = Number(defaultMapZoom);
    const recalc = Number(etaRecalcSeconds);

    if (!appName.trim()) {
      setError("App Name is required");
      return;
    }
    if (!Number.isFinite(etaBuffer) || etaBuffer < 0) {
      setError("ETA buffer must be 0 or greater");
      return;
    }
    if (!Number.isFinite(zoom) || zoom <= 0) {
      setError("Default map zoom must be greater than 0");
      return;
    }
    if (!Number.isFinite(recalc) || recalc <= 0) {
      setError("Recalculation interval must be greater than 0");
      return;
    }

    setSaving(true);
    try {
      await setDoc(
        doc(firestore, "settings", "app"),
        {
          appName: appName.trim(),
          etaBufferMinutes: etaBuffer,
          notificationsEnabled,
          defaultMapZoom: zoom,
          etaRecalcSeconds: recalc,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setSuccess("Settings saved");
      setToast("Settings saved successfully");
      setTimeout(() => setToast(null), 2500);
    } catch (err) {
      setError(err?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="routes-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Settings</h2>
          <p className="subtitle">Configure app defaults and map behavior.</p>
        </div>
      </div>

      {error ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#dc2626", fontWeight: 700 }}>
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#15803d", fontWeight: 700 }}>
          {success}
        </div>
      ) : null}

      {toast ? (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            right: 20,
            padding: "12px 14px",
            background: "#0f766e",
            color: "#fff",
            borderRadius: 10,
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
            zIndex: 1000,
            fontWeight: 700,
          }}
        >
          {toast}
        </div>
      ) : null}

      <div className="rounded-card" style={{ padding: 16, background: "#fff", boxShadow: "0 10px 30px rgba(15, 118, 110, 0.08)", border: "1px solid var(--border-soft)" }}>
        {loading ? (
          <p style={{ margin: 0, color: "var(--text-muted)" }}>Loading settings...</p>
        ) : (
          <form className="driver-form" onSubmit={handleSave}>
            <div className="section-title" style={{ marginTop: 0 }}>App Settings</div>
            <label className="form-field">
              <span>App Name</span>
              <input
                className="input input-soft"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Enter app name"
              />
            </label>

            <label className="form-field">
              <span>Default ETA buffer (minutes)</span>
              <input
                className="input input-soft"
                type="number"
                min="0"
                value={etaBufferMinutes}
                onChange={(e) => setEtaBufferMinutes(e.target.value)}
              />
            </label>

            <label className="form-field" style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <span style={{ minWidth: 220 }}>Enable notifications</span>
              <input
                type="checkbox"
                checked={!!notificationsEnabled}
                onChange={(e) => setNotificationsEnabled(e.target.checked)}
                style={{ width: 20, height: 20 }}
              />
            </label>

            <div className="section-title" style={{ marginTop: 12 }}>Map Settings</div>
            <label className="form-field">
              <span>Default map zoom</span>
              <input
                className="input input-soft"
                type="number"
                min="1"
                value={defaultMapZoom}
                onChange={(e) => setDefaultMapZoom(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>ETA recalculation interval (seconds)</span>
              <input
                className="input input-soft"
                type="number"
                min="1"
                value={etaRecalcSeconds}
                onChange={(e) => setEtaRecalcSeconds(e.target.value)}
              />
            </label>

            <div className="form-actions" style={{ justifyContent: "flex-end" }}>
              <button className="btn btn-secondary" type="button" onClick={() => {
                setAppName(DEFAULTS.appName);
                setEtaBufferMinutes(DEFAULTS.etaBufferMinutes);
                setNotificationsEnabled(DEFAULTS.notificationsEnabled);
                setDefaultMapZoom(DEFAULTS.defaultMapZoom);
                setEtaRecalcSeconds(DEFAULTS.etaRecalcSeconds);
                setError(null);
                setSuccess(null);
              }} disabled={saving}>
                Reset to defaults
              </button>
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Settings;
