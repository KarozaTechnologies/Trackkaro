import { useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { ref, set } from "firebase/database";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import useBuses from "../utils/useBuses";
import useRoutes from "../utils/useRoutes";
import useLiveBusLocation from "../utils/useLiveBusLocation";
import { calculateETA } from "../utils/calculateETA";
import { database, firestore } from "../firebase";
import { googleMapsApiKey } from "../utils/mapsConfig";

const DEFAULT_CENTER = { lat: 22.3039, lng: 70.8022 }; // Rajkot, Gujarat fallback

const LiveTracking = () => {
  const { buses, loading: busesLoading, error: busesError } = useBuses();
  const { routes, loading: routesLoading, error: routesError } = useRoutes();
  const [selectedBusId, setSelectedBusId] = useState("");
  const [dbError, setDbError] = useState(null);
  const [simulating, setSimulating] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [etaMinutes, setEtaMinutes] = useState(null);
  const mapRef = useRef(null);
  const simIntervalRef = useRef(null);

  const { isLoaded, loadError } = useLoadScript({ googleMapsApiKey });

  const { location, lastUpdated, isOnline, error: locationError } = useLiveBusLocation(selectedBusId);

  const selectedBusLabel = useMemo(() => {
    const bus = buses.find((b) => b.id === selectedBusId);
    return bus?.busNumber || bus?.number || "";
  }, [buses, selectedBusId]);

  const selectedRoute = useMemo(() => {
    const bus = buses.find((b) => b.id === selectedBusId);
    if (!bus) return null;
    const byId = routes.find((r) => r.id === bus.routeId);
    if (byId) return byId;
    const byName = routes.find((r) => r.routeName && r.routeName === bus.routeName);
    return byName || (bus.routeName ? { routeName: bus.routeName } : null);
  }, [buses, routes, selectedBusId]);

  const routePath = useMemo(() => {
    const raw = selectedRoute?.path;
    if (!raw || !Array.isArray(raw)) return [];
    return raw
      .map((p) => ({ lat: Number(p.lat), lng: Number(p.lng) }))
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
  }, [selectedRoute]);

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
    if (!location || !routePath.length) {
      setEtaMinutes(null);
      return;
    }
    const eta = calculateETA(location.lat, location.lng, routePath, null);
    const etaValue = Number.isFinite(eta) ? eta : null;
    setEtaMinutes(etaValue);

    if (etaValue != null && selectedBusId) {
      const busRef = doc(firestore, "buses", selectedBusId);
      updateDoc(busRef, { etaMinutes: etaValue }).catch(() => {});
    }
  }, [location, routePath, selectedBusId]);

  const handleSeedDemo = async () => {
    setDbError(null);
    setSeeding(true);
    try {
      const path = [
        { lat: 22.3039, lng: 70.8022 },
        { lat: 22.3076, lng: 70.8115 },
        { lat: 22.3124, lng: 70.8208 },
        { lat: 22.3189, lng: 70.8295 },
        { lat: 22.3252, lng: 70.8382 },
        { lat: 22.3324, lng: 70.8467 },
      ];

      const routeDoc = await addDoc(collection(firestore, "routes"), {
        routeName: "Rajkot Demo Route",
        source: "Rajkot Bus Stand",
        destination: "Crystal Mall",
        path,
      });

      const busDoc = await addDoc(collection(firestore, "buses"), {
        busNumber: "RJ-DEMO-001",
        routeId: routeDoc.id,
        routeName: "Rajkot Demo Route",
        source: "Rajkot Bus Stand",
        destination: "Crystal Mall",
      });

      setSelectedBusId(busDoc.id);
    } catch (err) {
      setDbError(err?.message || "Failed to seed demo data");
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    if (!mapRef.current || !routePath.length) return;
    const bounds = new window.google.maps.LatLngBounds();
    routePath.forEach((pt) => bounds.extend(pt));
    if (location) bounds.extend(location);
    mapRef.current.fitBounds(bounds, 48);
  }, [routePath, location]);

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

  const mapCenter = location || routePath[0] || DEFAULT_CENTER;

  return (
    <div className="routes-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Live Tracking</h2>
          <p className="subtitle">Monitor buses in real time on the map.</p>
        </div>
      </div>

      <div
        className="rounded-card"
        style={{
          padding: 16,
          marginBottom: 16,
          background: "#fff",
          boxShadow: "0 10px 30px rgba(15, 118, 110, 0.08)",
          border: "1px solid var(--border-soft)",
        }}
      >
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <label className="form-field" style={{ minWidth: 220 }}>
            <span>Bus Number</span>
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

          <button
            className="btn btn-secondary"
            type="button"
            disabled={!selectedBusId}
            onClick={() => setSimulating((prev) => !prev)}
          >
            {simulating ? "Stop Demo Movement" : "Start Demo Movement"}
          </button>

          <button
            className="btn btn-primary"
            type="button"
            onClick={handleSeedDemo}
            disabled={seeding}
          >
            {seeding ? "Seeding..." : "Seed Demo Route"}
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12,
            marginTop: 14,
          }}
        >
          <div className="soft-tile">
            <div className="soft-label">Bus</div>
            <div className="soft-value">{selectedBusLabel || "—"}</div>
          </div>
          <div className="soft-tile">
            <div className="soft-label">Route</div>
            <div className="soft-value">{selectedRoute?.routeName || "—"}</div>
          </div>
          <div className="soft-tile">
            <div className="soft-label">Source</div>
            <div className="soft-value">{selectedRoute?.source || "—"}</div>
          </div>
          <div className="soft-tile">
            <div className="soft-label">Destination</div>
            <div className="soft-value">{selectedRoute?.destination || "—"}</div>
          </div>
        </div>
      </div>

      {dbError ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#dc2626", fontWeight: 700 }}>
          {dbError}
        </div>
      ) : null}

      <div
        className="rounded-card"
        style={{
          padding: 0,
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 10px 30px rgba(15, 118, 110, 0.08)",
          border: "1px solid var(--border-soft)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "14px 18px",
            borderBottom: "1px solid var(--border-soft)",
            background: "linear-gradient(120deg, rgba(45, 212, 191, 0.08), rgba(56, 189, 248, 0.05))",
          }}
        >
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
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            {etaMinutes != null ? (
              <span style={{ color: "var(--text-primary)", fontWeight: 700 }}>
                Estimated Arrival: {etaMinutes} mins
              </span>
            ) : null}
            {dbError ? <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{dbError}</span> : null}
          </div>
        </div>
        {!isLoaded ? (
          <div style={{ padding: 24, textAlign: "center", color: "var(--text-muted)" }}>
            Loading map...
          </div>
        ) : loadError ? (
          <div style={{ padding: 24, textAlign: "center", color: "#dc2626", fontWeight: 700 }}>
            Failed to load Google Maps
          </div>
        ) : (
          <GoogleMap
            onLoad={(map) => {
              mapRef.current = map;
            }}
            mapContainerStyle={{ width: "100%", height: "clamp(360px, 60vh, 640px)" }}
            zoom={location ? 14 : 5}
            center={mapCenter}
            options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}
          >
            {location ? (
              <Marker
                position={location}
                title={selectedBusLabel || "Bus"}
                animation={window.google?.maps?.Animation?.DROP}
                label={selectedBusLabel ? { text: String(selectedBusLabel), color: "#0f172a", fontSize: "12px", fontWeight: "700" } : undefined}
                icon={{
                  url: "https://maps.gstatic.com/mapfiles/ms2/micons/bus.png",
                  scaledSize: window.google?.maps ? new window.google.maps.Size(36, 36) : undefined,
                  labelOrigin: new window.google.maps.Point(18, -8),
                }}
              />
            ) : null}
          </GoogleMap>
        )}
      </div>
    </div>
  );
};

export default LiveTracking;
