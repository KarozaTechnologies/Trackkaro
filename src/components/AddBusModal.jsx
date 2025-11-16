import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { firestore } from "../firebase";
import useRoutes from "../utils/useRoutes";

const AddBusModal = ({ onClose, onCreated }) => {
  const { routes, loading: routesLoading, error: routesError } = useRoutes();
  const [form, setForm] = useState({
    busNumber: "",
    registrationPlate: "",
    totalSeats: "",
    routeId: "",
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
    const seatsValue = parseInt(form.totalSeats, 10);
    if (!form.busNumber.trim()) {
      setError("Bus number is required");
      return;
    }
    if (!Number.isInteger(seatsValue) || seatsValue <= 0) {
      setError("Total seats must be a positive number");
      return;
    }
    if (!form.routeId) {
      setError("Select a route");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "buses"), {
        busNumber: form.busNumber.trim(),
        registrationPlate: form.registrationPlate.trim(),
        totalSeats: seatsValue,
        routeId: form.routeId,
        status: form.status || "Active",
      });
      if (onCreated) onCreated();
      onClose();
    } catch (err) {
      setError(err?.message || "Failed to add bus");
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
          <h3 style={{ margin: 0 }}>Add Bus</h3>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            X
          </button>
        </div>

        <form className="driver-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Bus Number</span>
            <input
              className="input input-soft"
              value={form.busNumber}
              onChange={handleChange("busNumber")}
              required
            />
          </label>
          <label className="form-field">
            <span>Registration Plate</span>
            <input
              className="input input-soft"
              value={form.registrationPlate}
              onChange={handleChange("registrationPlate")}
            />
          </label>
          <label className="form-field">
            <span>Total Seats</span>
            <input
              className="input input-soft"
              type="number"
              min="1"
              value={form.totalSeats}
              onChange={handleChange("totalSeats")}
              required
            />
          </label>
          <label className="form-field">
            <span>Route</span>
            <select
              className="input input-soft"
              value={form.routeId}
              onChange={handleChange("routeId")}
              disabled={routesLoading || !!routesError}
              required
            >
              <option value="">{routesLoading ? "Loading routes..." : "Select a route"}</option>
              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  {(route.routeName || route.name || "(No name)")} — {route.source} → {route.destination}
                </option>
              ))}
            </select>
            {routesError ? (
              <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{routesError}</span>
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

export default AddBusModal;
