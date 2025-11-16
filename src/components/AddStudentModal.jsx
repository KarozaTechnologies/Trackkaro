import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { firestore } from "../firebase";
import useBuses from "../utils/useBuses";
import useRoutes from "../utils/useRoutes";

const AddStudentModal = ({ onClose, onCreated }) => {
  const { buses, loading: busesLoading, error: busesError } = useBuses();
  const { routes, loading: routesLoading, error: routesError } = useRoutes();
  const [form, setForm] = useState({
    enrollmentNo: "",
    name: "",
    phone: "",
    email: "",
    class: "",
    address: "",
    busId: "",
    routeId: "",
    feesPaid: "true",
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
    if (!form.enrollmentNo.trim()) {
      setError("Enrollment number is required");
      return;
    }
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }
    if (!form.busId) {
      setError("Select a bus");
      return;
    }
    if (!form.routeId) {
      setError("Select a route");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "students"), {
        enrollment: form.enrollmentNo.trim(),
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        class: form.class.trim(),
        address: form.address.trim(),
        busId: form.busId,
        routeId: form.routeId,
        feesPaid: form.feesPaid === "true",
        status: form.status || "Active",
      });
      if (onCreated) onCreated();
      onClose();
    } catch (err) {
      setError(err?.message || "Failed to add student");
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
      <div className="card" style={{ width: "100%", maxWidth: 640 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Add Student</h3>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            X
          </button>
        </div>

        <form className="driver-form" onSubmit={handleSubmit}>
          <div className="grid-two-cols" style={{ gap: 12 }}>
            <label className="form-field">
              <span>Enrollment No</span>
              <input
                className="input input-soft"
                value={form.enrollmentNo}
                onChange={handleChange("enrollmentNo")}
                required
              />
            </label>
            <label className="form-field">
              <span>Name</span>
              <input className="input input-soft" value={form.name} onChange={handleChange("name")} required />
            </label>
            <label className="form-field">
              <span>Phone</span>
              <input className="input input-soft" value={form.phone} onChange={handleChange("phone")} />
            </label>
            <label className="form-field">
              <span>Email</span>
              <input className="input input-soft" type="email" value={form.email} onChange={handleChange("email")} />
            </label>
            <label className="form-field">
              <span>Class</span>
              <input className="input input-soft" value={form.class} onChange={handleChange("class")} />
            </label>
            <label className="form-field">
              <span>Address</span>
              <input className="input input-soft" value={form.address} onChange={handleChange("address")} />
            </label>
            <label className="form-field">
              <span>Bus</span>
              <select
                className="input input-soft"
                value={form.busId}
                onChange={handleChange("busId")}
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
              <span>Fees Paid</span>
              <select className="input input-soft" value={form.feesPaid} onChange={handleChange("feesPaid")}>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </label>
            <label className="form-field">
              <span>Status</span>
              <select className="input input-soft" value={form.status} onChange={handleChange("status")}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>

          {error ? (
            <div style={{ color: "#dc2626", fontWeight: 700, fontSize: 13, marginTop: 8 }}>{error}</div>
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

export default AddStudentModal;
