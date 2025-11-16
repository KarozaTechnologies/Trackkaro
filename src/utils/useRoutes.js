import { useEffect, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { firestore } from "../firebase";

// Reusable hook to subscribe to routes for dropdowns
const useRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(firestore, "routes"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setRoutes(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err?.message || "Failed to load routes");
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  return { routes, loading, error };
};

export default useRoutes;
