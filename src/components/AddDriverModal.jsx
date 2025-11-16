import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { firestore } from "../firebase";
import useBuses from "../utils/useBuses";
import useRoutes from "../utils/useRoutes";

const AddDriverModal = ({ onClose, onCreated }) => {
  const { buses, loading: busesLoading, error: busesError } = useBuses();
  const { routes, loading: routesLoading, error: routesError } = useRoutes();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    route: "",
    salary: "",
    busId: "",
    bus: "",
    status: "Active",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!form.phone.trim()) {
      setError("Phone is required");
      return;
    }
    if (!form.busId) return setError("Select a bus");
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "drivers"), {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        route: form.route.trim(),
        salary: form.salary.trim(),
        busId: form.busId,
        bus: form.bus.trim(),
        status: form.status || "Active",
      });
      if (onCreated) onCreated();
      onClose();
    } catch (err) {
      setError(err?.message || "Failed to add driver");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", display: "grid", placeItems: "center", zIndex: 40 }}
      role="dialog"
      aria-modal="true"
    >
      <div className="card" style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Add Driver</h3>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            X
          </button>
        </div>

        <form className="driver-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Name</span>
            <input
              className="input input-soft"
              value={form.name}
              onChange={handleChange("name")}
              required
            />
          </label>
          <label className="form-field">
            <span>Phone</span>
            <input
              className="input input-soft"
              value={form.phone}
              onChange={handleChange("phone")}
              required
            />
          </label>
          <label className="form-field">
            <span>Email</span>
            <input
              className="input input-soft"
              type="email"
              value={form.email}
              onChange={handleChange("email")}
            />
          </label>
          <label className="form-field">
            <span>Address</span>
            <input
              className="input input-soft"
              value={form.address}
              onChange={handleChange("address")}
            />
          </label>
          <label className="form-field">
            <span>Route</span>
            <select
              className="input input-soft"
              value={form.route}
              onChange={(e) => setForm((prev) => ({ ...prev, route: e.target.value }))}
              disabled={routesLoading || !!routesError}
            >
              <option value="">{routesLoading ? "Loading routes..." : "Select a route"}</option>
              {routes.map((route) => (
                <option key={route.id} value={route.routeName || route.name || ""}>
                  {route.routeName || route.name || "(No name)"}
                </option>
              ))}
            </select>
            {routesError ? (
              <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{routesError}</span>
            ) : null}
          </label>
          <label className="form-field">
            <span>Salary</span>
            <input
              className="input input-soft"
              value={form.salary}
              onChange={handleChange("salary")}
            />
          </label>
          <label className="form-field">
            <span>Bus</span>
            <select
              className="input input-soft"
              value={form.busId}
              onChange={(e) => {
                const selected = buses.find((b) => b.id === e.target.value);
                setForm((prev) => ({
                  ...prev,
                  busId: e.target.value,
                  bus: selected ? selected.busNumber || selected.number || "" : "",
                }));
              }}
              disabled={busesLoading || !!busesError}
              required
            >
              <option value="">{busesLoading ? "Loading buses..." : "Select a bus"}</option>
              {buses.map((bus) => (
                <option key={bus.id} value={bus.id}>
                  {bus.busNumber || bus.number || "(No number)"}
                </option>
              ))}
            </select>
            {busesError ? (
              <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{busesError}</span>
            ) : null}
          </label>
          <label className="form-field">
            <span>Status</span>
            <select className="input input-soft" value={form.status} onChange={handleChange("status")}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>

          {error ? (
            <div style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{error}</div>
          ) : null}

          <div className="form-actions" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-secondary" type="button" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDriverModal;
