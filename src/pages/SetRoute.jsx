import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc } from "firebase/firestore";
import { firestore } from "../firebase";

const DeleteIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path d="M6 7h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M10 10v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M14 10v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M9 7h6l-.4-1.6a1 1 0 0 0-.97-.74H10.4a1 1 0 0 0-.97.74z" fill="currentColor" />
    <path d="M7 7h10v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

const Modal = ({ title, onClose, children }) => (
  <div
    className="modal-backdrop"
    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "grid", placeItems: "center", zIndex: 30 }}
    role="dialog"
    aria-modal="true"
  >
    <div className="card" style={{ width: "100%", maxWidth: 520 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>{title}</h3>
        <button className="icon-btn" aria-label="Close" onClick={onClose}>
          X
        </button>
      </div>
      {children}
    </div>
  </div>
);

const SetRoute = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ routeName: "", source: "", destination: "" });
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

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

  const filteredRoutes = useMemo(() => {
    const term = search.toLowerCase();
    if (!term) return routes;
    return routes.filter((r) => {
      const fields = [r.routeName, r.source, r.destination];
      return fields.some((f) => (f || "").toString().toLowerCase().includes(term));
    });
  }, [routes, search]);

  const resetForm = () => setAddForm({ routeName: "", source: "", destination: "" });

  const handleAdd = () => {
    setError(null);
    setSuccess(null);
    resetForm();
    setShowAdd(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!addForm.routeName.trim()) {
      setError("Route name is required");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "routes"), {
        routeName: addForm.routeName.trim(),
        source: addForm.source.trim(),
        destination: addForm.destination.trim(),
      });
      setShowAdd(false);
      setSuccess("Route added successfully");
      resetForm();
    } catch (err) {
      setError(err?.message || "Failed to add route");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (route) => {
    if (!route.id) return;
    setError(null);
    const routeName = prompt("Route Name", route.routeName || "") || route.routeName;
    const source = prompt("Source", route.source || "") || route.source;
    const destination = prompt("Destination", route.destination || "") || route.destination;
    try {
      await updateDoc(doc(firestore, "routes", route.id), { routeName, source, destination });
    } catch (err) {
      setError(err?.message || "Failed to update route");
    }
  };

  const handleDelete = async (route) => {
    if (!route.id) return;
    const confirmed = window.confirm(`Delete route ${route.number}?`);
    if (!confirmed) return;
    try {
      await deleteDoc(doc(firestore, "routes", route.id));
    } catch (err) {
      setError(err?.message || "Failed to delete route");
    }
  };

  return (
    <div className="routes-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Set Route</h2>
          <p className="subtitle">Create and manage bus routes, sources, and destinations.</p>
        </div>
        <div className="header-actions">
          <input
            className="search-input"
            placeholder="Search routes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-secondary" onClick={handleAdd}>Add Route</button>
          <button className="btn btn-primary" onClick={() => routes[0] && handleEdit(routes[0])}>Edit</button>
        </div>
      </div>

      {success ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#15803d", fontWeight: 700 }}>
          {success}
        </div>
      ) : null}

      {showAdd ? (
        <Modal title="Add Route" onClose={() => setShowAdd(false)}>
          <form className="driver-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Route Name</span>
              <input
                className="input input-soft"
                value={addForm.routeName}
                onChange={(e) => setAddForm((prev) => ({ ...prev, routeName: e.target.value }))}
                required
              />
            </label>
            <label className="form-field">
              <span>Source</span>
              <input
                className="input input-soft"
                value={addForm.source}
                onChange={(e) => setAddForm((prev) => ({ ...prev, source: e.target.value }))}
              />
            </label>
            <label className="form-field">
              <span>Destination</span>
              <input
                className="input input-soft"
                value={addForm.destination}
                onChange={(e) => setAddForm((prev) => ({ ...prev, destination: e.target.value }))}
              />
            </label>
            {error ? (
              <div style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{error}</div>
            ) : null}
            <div className="form-actions" style={{ justifyContent: "flex-end" }}>
              <button className="btn btn-secondary" type="button" onClick={() => setShowAdd(false)} disabled={submitting}>
                Cancel
              </button>
              <button className="btn btn-primary" type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      <div className="table-wrapper">
        <div className="table-toolbar">
          <h3>Routes</h3>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Route Name</th>
                <th>Source</th>
                <th>Destination</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "#dc2626", fontWeight: 700 }}>
                    {error}
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)", padding: 16 }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span
                        style={{
                          width: 18,
                          height: 18,
                          border: "2px solid #0ea5e9",
                          borderTopColor: "transparent",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                        }}
                      />
                      Loading routes...
                    </div>
                  </td>
                </tr>
              ) : routes.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No routes found.
                  </td>
                </tr>
              ) : filteredRoutes.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No routes match this search.
                  </td>
                </tr>
              ) : (
                filteredRoutes.map((route) => (
                  <tr key={route.id || route.routeName}>
                    <td>{route.routeName}</td>
                    <td>{route.source}</td>
                    <td>{route.destination}</td>
                    <td>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <button className="btn btn-secondary" style={{ padding: "8px 12px" }} onClick={() => handleEdit(route)}>
                          Edit
                        </button>
                        <button className="icon-btn" aria-label={`Delete ${route.number}`} onClick={() => handleDelete(route)}>
                          <DeleteIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SetRoute;
