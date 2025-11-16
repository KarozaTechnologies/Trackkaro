import { useEffect, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { firestore } from "../firebase";

// Hook to fetch buses for dropdowns
const useBuses = () => {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(firestore, "buses"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setBuses(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err?.message || "Failed to load buses");
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  return { buses, loading, error };
};

export default useBuses;
