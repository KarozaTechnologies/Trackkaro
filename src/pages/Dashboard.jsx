import { useEffect, useMemo, useRef, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { ref, set } from "firebase/database";
import useBuses from "../utils/useBuses";
import useRoutes from "../utils/useRoutes";
import useLiveBusLocation from "../utils/useLiveBusLocation";
import { firestore, database, auth } from "../firebase";
import { googleMapsApiKey } from "../utils/mapsConfig";

const StatCard = ({ title, value, delta, accent }) => (
  <div className="card stat-card">
    <div className="stat-card__head">
      <span className="stat-card__title">{title}</span>
      {accent ? <span className="stat-dot" style={{ background: accent }} /> : null}
    </div>
    <div className="stat-card__value">{value}</div>
    {delta ? <div className="stat-card__delta">{delta}</div> : null}
  </div>
);

const kmBetween = (a, b) => {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

const pathDistanceKm = (path = []) => {
  if (!Array.isArray(path) || path.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < path.length; i += 1) {
    const prev = path[i - 1];
    const curr = path[i];
    if (prev?.lat != null && prev?.lng != null && curr?.lat != null && curr?.lng != null) {
      total += kmBetween({ lat: Number(prev.lat), lng: Number(prev.lng) }, { lat: Number(curr.lat), lng: Number(curr.lng) });
    }
  }
  return total;
};

const DEFAULT_CENTER = { lat: 22.3039, lng: 70.8022 }; // Rajkot, Gujarat

const LiveMapDemoCard = () => {
  const { buses, loading: busesLoading, error: busesError } = useBuses();
  const [selectedBusId, setSelectedBusId] = useState("");
  const [dbError, setDbError] = useState(null);
  const [simulating, setSimulating] = useState(false);
  const mapRef = useRef(null);
  const simIntervalRef = useRef(null);

  const { isLoaded, loadError } = useLoadScript({ googleMapsApiKey });
  const { location, lastUpdated, isOnline, error: locationError } = useLiveBusLocation(selectedBusId);

  const selectedBusLabel = useMemo(() => {
    const bus = buses.find((b) => b.id === selectedBusId);
    return bus?.busNumber || bus?.number || "";
  }, [buses, selectedBusId]);

  useEffect(() => {
    setDbError(locationError || null);
    if (locationError) {
      setSimulating(false);
    }
  }, [locationError]);

  useEffect(() => {
    if (location && mapRef.current) {
      mapRef.current.panTo(location);
    }
  }, [location]);

  useEffect(() => {
    if (!simulating || !selectedBusId) {
      if (simIntervalRef.current) {
        clearInterval(simIntervalRef.current);
        simIntervalRef.current = null;
      }
      return undefined;
    }

    const writeRandomLocation = async () => {
      const base = location || DEFAULT_CENTER;
      const jitter = () => (Math.random() - 0.5) * 0.0005; // very small hops for real-time feel
      const next = { lat: base.lat + jitter(), lng: base.lng + jitter() };
      try {
        await set(ref(database, `live_locations/${selectedBusId}`), {
          lat: next.lat,
          lng: next.lng,
          updatedAt: Date.now(),
        });
        setDbError(null);
      } catch (err) {
        setDbError(err?.message || "Failed to write simulated location");
      }
    };

    writeRandomLocation();
    simIntervalRef.current = setInterval(writeRandomLocation, 10000);

    return () => {
      if (simIntervalRef.current) {
        clearInterval(simIntervalRef.current);
        simIntervalRef.current = null;
      }
    };
  }, [simulating, selectedBusId, location]);

  const mapCenter = location || DEFAULT_CENTER;

  return (
    <div className="rounded-card block-card" style={{ paddingBottom: 0 }}>
      <div className="block-head" style={{ alignItems: "flex-start" }}>
        <div>
          <h3>Live Map Demo</h3>
          <span className="muted">Realtime bus feed with simulation toggle</span>
        </div>
        <button className="btn btn-secondary" type="button" disabled={!selectedBusId} onClick={() => setSimulating((prev) => !prev)}>
          {simulating ? "Stop Demo" : "Start Demo"}
        </button>
      </div>

      <div className="form-row" style={{ gap: 12, marginBottom: 12, flexWrap: "wrap" }}>
        <label className="form-field" style={{ minWidth: 220 }}>
          <span>Bus</span>
          <select
            className="input input-soft"
            value={selectedBusId}
            onChange={(e) => setSelectedBusId(e.target.value)}
            disabled={busesLoading || !!busesError}
          >
            <option value="">{busesLoading ? "Loading buses..." : "Select a bus"}</option>
            {buses.map((bus) => (
              <option key={bus.id} value={bus.id}>
                {bus.busNumber || bus.number || "(No number)"}
              </option>
            ))}
          </select>
          {busesError ? <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{busesError}</span> : null}
        </label>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            className="badge"
            style={{
              background: isOnline ? "#ecfdf3" : "#fef2f2",
              color: isOnline ? "#0f766e" : "#b91c1c",
              border: `1px solid ${isOnline ? "#99f6e4" : "#fecdd3"}`,
            }}
          >
            {selectedBusId ? (isOnline ? "Bus Online" : "Bus Offline") : "No bus selected"}
          </span>
          {lastUpdated ? (
            <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
              Last update: {new Date(Number(lastUpdated)).toLocaleTimeString()}
            </span>
          ) : null}
        </div>
      </div>

      {dbError ? (
        <div style={{ padding: "0 0 12px 0", color: "#dc2626", fontWeight: 700 }}>
          {dbError}
        </div>
      ) : null}

      <div style={{ borderRadius: 12, overflow: "hidden", border: "1px solid var(--border-soft)", boxShadow: "0 8px 24px rgba(15,118,110,0.08)" }}>
        {!isLoaded ? (
          <div style={{ padding: 20, textAlign: "center", color: "var(--text-muted)" }}>
            Loading map...
          </div>
        ) : loadError ? (
          <div style={{ padding: 20, textAlign: "center", color: "#dc2626", fontWeight: 700 }}>
            Failed to load Google Maps
          </div>
        ) : (
          <GoogleMap
            onLoad={(map) => {
              mapRef.current = map;
            }}
            mapContainerStyle={{ width: "100%", height: 340 }}
            zoom={location ? 14 : 5}
            center={mapCenter}
            options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
          >
            {location ? (
              <Marker
                position={location}
                title={selectedBusLabel || "Bus"}
                animation={window.google?.maps?.Animation?.DROP}
                icon={{
                  url: "https://maps.gstatic.com/mapfiles/ms2/micons/bus.png",
                  scaledSize: window.google?.maps ? new window.google.maps.Size(32, 32) : undefined,
                }}
              />
            ) : null}
          </GoogleMap>
        )}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [counts, setCounts] = useState({ buses: 0, routes: 0, students: 0, drivers: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [displayName, setDisplayName] = useState("User");
  const [greeting, setGreeting] = useState("Hello");
  const { routes } = useRoutes();
  const { buses } = useBuses();

  useEffect(() => {
    const cols = ["buses", "routes", "students", "drivers"];
    const settled = new Set();
    const unsubscribers = cols.map((col) =>
      onSnapshot(
        query(collection(firestore, col)),
        (snapshot) => {
          setCounts((prev) => ({ ...prev, [col]: snapshot.size }));
          settled.add(col);
          if (settled.size === cols.length) {
            setLoading(false);
          }
        },
        (err) => {
          setError(err?.message || "Failed to load dashboard data");
          setLoading(false);
        }
      )
    );
    return () => unsubscribers.forEach((u) => u());
  }, []);

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour < 12) setGreeting("Good morning");
      else if (hour < 18) setGreeting("Good afternoon");
      else setGreeting("Good evening");
    };
    updateGreeting();
    const id = setInterval(updateGreeting, 60 * 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      if (u) setDisplayName(u.displayName || u.email || "User");
    });
    const user = auth.currentUser;
    if (user) setDisplayName(user.displayName || user.email || "User");
    return () => unsub();
  }, []);

  const statCards = [
    { title: "Total Buses", value: loading ? "—" : counts.buses, delta: "+12 this week", accent: "#06b6c9" },
    { title: "Active Routes", value: loading ? "—" : counts.routes, delta: "+6 since yesterday", accent: "#0ea5e9" },
    { title: "Students", value: loading ? "—" : counts.students, delta: "Latest enrollments", accent: "#8b5cf6" },
    { title: "Drivers", value: loading ? "—" : counts.drivers, delta: "Staff on roster", accent: "#22c55e" },
  ];

  const totalDistanceKm = useMemo(() => routes.reduce((sum, r) => sum + pathDistanceKm(r.path || []), 0), [routes]);
  const totalFuelLiters = useMemo(() => totalDistanceKm * 0.35, [totalDistanceKm]); // demo factor 0.35 L/km
  const activeBuses = buses.length;

  const metricBars = useMemo(
    () => [
      { label: "Distance Covered", value: totalDistanceKm, unit: "km", color: "#0ea5e9", max: Math.max(50, totalDistanceKm * 1.2) },
      { label: "Fuel Consumed", value: totalFuelLiters, unit: "L", color: "#f97316", max: Math.max(30, totalFuelLiters * 1.2) },
      { label: "Active Buses", value: activeBuses, unit: "", color: "#10b981", max: Math.max(5, activeBuses * 1.5 || 5) },
    ],
    [totalDistanceKm, totalFuelLiters, activeBuses]
  );

  return (
    <div className="dashboard">
      <div className="dashboard__header">
        <div>
          <p className="eyebrow">Overview</p>
          <h2 className="dash-title">{greeting}, {displayName}</h2>
          <p className="subtitle">Here is the latest fleet performance snapshot.</p>
        </div>
      </div>

      <div className="stat-grid">
        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      {error ? (
        <div className="rounded-card" style={{ padding: "12px 14px", color: "#dc2626", fontWeight: 700 }}>
          {error}
        </div>
      ) : null}

      <div className="grid-two-cols">
        <LiveMapDemoCard />

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="rounded-card block-card">
            <div className="block-head">
              <h3>Fleet Metrics</h3>
              <span className="muted">Demo distance, fuel, active buses</span>
            </div>
            <div className="metrics-list" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {metricBars.map((m) => {
                const pct = m.max ? Math.min(100, (m.value / m.max) * 100) : 0;
                return (
                  <div key={m.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: "var(--text-muted)", fontSize: 13 }}>{m.label}</span>
                      <strong style={{ color: "var(--text-primary)" }}>
                        {m.value ? m.value.toFixed(m.value >= 100 ? 0 : 1) : "0"}
                        {m.unit ? ` ${m.unit}` : ""}
                      </strong>
                    </div>
                    <div style={{ width: "100%", height: 10, background: "#f3f4f6", borderRadius: 999, overflow: "hidden" }}>
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: `linear-gradient(90deg, ${m.color}, #0ea5e9)`
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-card block-card">
            <div className="block-head">
              <h3>Routes Snapshot</h3>
              <span className="muted">Recent demo routes with distance</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(routes || []).slice(0, 4).map((r) => {
                const km = pathDistanceKm(r.path || []);
                return (
                  <div key={r.id || r.routeName} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <strong>{r.routeName || "(No name)"}</strong>
                      <span style={{ color: "var(--text-muted)", fontSize: 13 }}>
                        {r.source || "—"} → {r.destination || "—"}
                      </span>
                    </div>
                    <span style={{ color: "var(--text-primary)", fontWeight: 700 }}>{km ? `${km.toFixed(km >= 100 ? 0 : 1)} km` : "—"}</span>
                  </div>
                );
              })}
              {(routes || []).length === 0 ? (
                <div style={{ color: "var(--text-muted)", textAlign: "center" }}>No routes yet.</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
