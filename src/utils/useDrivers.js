import { useEffect, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { firestore } from "../firebase";

// Reusable hook to subscribe to drivers for dropdowns
const useDrivers = () => {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(firestore, "drivers"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setDrivers(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err?.message || "Failed to load drivers");
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  return { drivers, loading, error };
};

export default useDrivers;
