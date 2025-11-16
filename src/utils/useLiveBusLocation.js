import { useEffect, useMemo, useState } from "react";
import { onValue, ref } from "firebase/database";
import { database } from "../firebase";

const OFFLINE_THRESHOLD_MS = 30 * 1000; // 30 seconds

// Hook: subscribe to a bus' live location in Realtime Database at `live_locations/{busId}`
const useLiveBusLocation = (busId) => {
  const [location, setLocation] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!busId) {
      setLocation(null);
      setLastUpdated(null);
      return undefined;
    }
    const busRef = ref(database, `live_locations/${busId}`);
    setError(null);
    const unsub = onValue(
      busRef,
      (snap) => {
        const val = snap.val();
        if (!val || val.lat == null || val.lng == null) {
          setLocation(null);
          setLastUpdated(null);
          return;
        }
        setLocation({ lat: Number(val.lat), lng: Number(val.lng) });
        setLastUpdated(val.updatedAt || val.lastUpdated || null);
      },
      (err) => setError(err?.message || "Failed to read bus location")
    );
    return () => unsub();
  }, [busId]);

  const isOnline = useMemo(() => {
    if (!lastUpdated) return false;
    return Date.now() - Number(lastUpdated) < OFFLINE_THRESHOLD_MS;
  }, [lastUpdated]);

  return { location, lastUpdated, isOnline, error };
};

export default useLiveBusLocation;
