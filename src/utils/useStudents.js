import { useEffect, useState } from "react";
import { collection, onSnapshot, query } from "firebase/firestore";
import { firestore } from "../firebase";

// Subscribe to students collection for dropdowns
const useStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(firestore, "students"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setStudents(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
        setLoading(false);
      },
      (err) => {
        setError(err?.message || "Failed to load students");
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  return { students, loading, error };
};

export default useStudents;
