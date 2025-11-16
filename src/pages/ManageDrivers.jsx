import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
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

const ManageDrivers = () => {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", phone: "", email: "", address: "", route: "", bus: "", busId: "", salary: "", status: "Active" });
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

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

  const filteredDrivers = useMemo(() => {
    const term = search.toLowerCase();
    if (!term) return drivers;
    return drivers.filter((d) => {
      const fields = [d.name, d.phone, d.email, d.address, d.route, d.bus, d.status];
      return fields.some((f) => (f || "").toString().toLowerCase().includes(term));
    });
  }, [drivers, search]);

  const resetForm = () => setAddForm({ name: "", phone: "", email: "", address: "", route: "", bus: "", busId: "", salary: "", status: "Active" });

  const handleAddQuick = () => {
    setError(null);
    setSuccess(null);
    resetForm();
    setShowAdd(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!addForm.name.trim()) {
      setError("Driver name is required");
      return;
    }
    if (!addForm.phone.trim()) {
      setError("Phone number is required");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "drivers"), {
        name: addForm.name.trim(),
        phone: addForm.phone.trim(),
        email: addForm.email.trim(),
        address: addForm.address.trim(),
        route: addForm.route.trim(),
        bus: addForm.bus.trim(),
        busId: addForm.busId,
        salary: addForm.salary.trim(),
        status: addForm.status.trim() || "Active",
      });
      setShowAdd(false);
      setSuccess("Driver added successfully");
      resetForm();
    } catch (err) {
      setError(err?.message || "Failed to add driver");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (driver) => {
    if (!driver.id) return;
    setError(null);
    const name = prompt("Driver name", driver.name || "") || driver.name;
    const phone = prompt("Phone number", driver.phone || "") || driver.phone;
    const email = prompt("Email", driver.email || "") || driver.email;
    const address = prompt("Address", driver.address || "") || driver.address;
    const route = prompt("Route", driver.route || "") || driver.route;
    const bus = prompt("Bus Number", driver.bus || "") || driver.bus;
    const salary = prompt("Salary", driver.salary || "") || driver.salary;
    const status = prompt("Status", driver.status || "Active") || driver.status;
    try {
      await updateDoc(doc(firestore, "drivers", driver.id), { name, phone, email, address, route, bus, salary, status });
    } catch (err) {
      setError(err?.message || "Failed to update driver");
    }
  };

  const handleDelete = async (driver) => {
    if (!driver.id) return;
    const confirmed = window.confirm(`Delete driver ${driver.name}?`);
    if (!confirmed) return;
    try {
      await deleteDoc(doc(firestore, "drivers", driver.id));
    } catch (err) {
      setError(err?.message || "Failed to delete driver");
    }
  };

  return (
    <div className="drivers-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Manage Drivers</h2>
          <p className="subtitle">View and manage all drivers, routes, and assignments.</p>
        </div>
        <div className="header-actions">
          <input
            className="search-input"
            placeholder="Search drivers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-secondary" onClick={() => navigate("/add-driver")}>Add Driver</button>
          <button className="btn btn-primary" onClick={handleAddQuick}>Quick Add</button>
        </div>
      </div>

      {success ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#15803d", fontWeight: 700 }}>
          {success}
        </div>
      ) : null}

      {showAdd ? (
        <Modal title="Add Driver" onClose={() => setShowAdd(false)}>
          <form className="driver-form" onSubmit={handleSubmit}>
            <label className="form-field">
              <span>Name</span>
              <input
                className="input input-soft"
                value={addForm.name}
                onChange={(e) => setAddForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
            </label>
            <label className="form-field">
              <span>Phone</span>
              <input
                className="input input-soft"
                value={addForm.phone}
                onChange={(e) => setAddForm((prev) => ({ ...prev, phone: e.target.value }))}
                required
              />
            </label>
            <label className="form-field">
              <span>Email</span>
              <input
                className="input input-soft"
                type="email"
                value={addForm.email}
                onChange={(e) => setAddForm((prev) => ({ ...prev, email: e.target.value }))}
              />
            </label>
            <label className="form-field">
              <span>Address</span>
              <input
                className="input input-soft"
                value={addForm.address}
                onChange={(e) => setAddForm((prev) => ({ ...prev, address: e.target.value }))}
              />
            </label>
            <label className="form-field">
              <span>Route</span>
              <input
                className="input input-soft"
                value={addForm.route}
                onChange={(e) => setAddForm((prev) => ({ ...prev, route: e.target.value }))}
              />
            </label>
            <label className="form-field">
              <span>Bus Number</span>
              <input
                className="input input-soft"
                value={addForm.bus}
                onChange={(e) => setAddForm((prev) => ({ ...prev, bus: e.target.value }))}
              />
            </label>
            <label className="form-field">
              <span>Salary</span>
              <input
                className="input input-soft"
                value={addForm.salary}
                onChange={(e) => setAddForm((prev) => ({ ...prev, salary: e.target.value }))}
              />
            </label>
            <label className="form-field">
              <span>Status</span>
              <input
                className="input input-soft"
                value={addForm.status}
                onChange={(e) => setAddForm((prev) => ({ ...prev, status: e.target.value }))}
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
          <h3>Drivers</h3>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Route</th>
                <th>Bus Number</th>
                <th>Salary</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", color: "#dc2626", fontWeight: 700 }}>
                    {error}
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: 16 }}>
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
                      Loading drivers...
                    </div>
                  </td>
                </tr>
              ) : filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No drivers match this search.
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((driver) => (
                  <tr key={driver.id || driver.name}>
                    <td>{driver.name}</td>
                    <td>{driver.phone}</td>
                    <td>{driver.email}</td>
                    <td>{driver.address}</td>
                    <td>{driver.route}</td>
                    <td>{driver.bus}</td>
                    <td>{driver.salary}</td>
                    <td>
                      <span className="badge" style={{ background: "#e6f7f8", color: "#06b6c9" }}>
                        {driver.status || "Active"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <button className="btn btn-secondary" style={{ padding: "8px 12px" }} onClick={() => handleEdit(driver)}>
                          Edit
                        </button>
                        <button className="icon-btn" aria-label={`Delete ${driver.name}`} onClick={() => handleDelete(driver)}>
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

export default ManageDrivers;
