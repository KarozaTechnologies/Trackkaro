import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDoc, collection } from "firebase/firestore";
import { firestore } from "../firebase";
import useRoutes from "../utils/useRoutes";
import useBuses from "../utils/useBuses";

const BackArrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <path d="m14 18-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const AddDriver = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    route: "",
    bus: "",
    busId: "",
    salary: "",
    status: "Active",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const { routes, loading: routesLoading, error: routesError } = useRoutes();
  const { buses, loading: busesLoading, error: busesError } = useBuses();

  const handleBack = () => navigate(-1);
  const handleCancel = () => navigate(-1);

  const handleChange = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.name) {
      setError("Name is required");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "drivers"), {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        route: form.route.trim(),
        bus: form.bus.trim(),
        busId: form.busId,
        salary: form.salary.trim(),
        status: form.status.trim() || "Active",
      });
      navigate("/manage-drivers");
    } catch (err) {
      setError(err?.message || "Failed to save driver");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="add-driver-page">
      <div className="add-driver-bar">
        <button className="back-btn" type="button" onClick={handleBack} aria-label="Back">
          <BackArrow />
        </button>
        <span className="add-driver-title">Add Driver</span>
      </div>

      <div className="form-card">
        <div className="upload-shell">
          <div className="upload-placeholder" role="button" tabIndex={0} aria-label="Upload driver photo">
            <span className="upload-icon">+</span>
            <span className="upload-text">Upload Driver Photo</span>
          </div>
        </div>

        <form className="driver-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="form-field">
              <span>Name</span>
              <input className="input input-soft" placeholder="Enter name" value={form.name} onChange={handleChange("name")} required />
            </label>
            <label className="form-field">
              <span>Phone Number</span>
              <input className="input input-soft" placeholder="Enter phone" value={form.phone} onChange={handleChange("phone")} />
            </label>
            <label className="form-field">
              <span>Email</span>
              <input className="input input-soft" type="email" placeholder="Enter email" value={form.email} onChange={handleChange("email")} />
            </label>
            <label className="form-field span-2">
              <span>Address</span>
              <input className="input input-soft" placeholder="Enter address" value={form.address} onChange={handleChange("address")} />
            </label>
            <label className="form-field">
              <span>Route</span>
              <select
                className="input input-soft"
                value={form.route}
                onChange={(e) => setForm((prev) => ({ ...prev, route: e.target.value }))}
                disabled={routesLoading || !!routesError}
              >
                <option value="">{routesLoading ? "Loading routes..." : "Select route"}</option>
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
              >
                <option value="">{busesLoading ? "Loading buses..." : "Select bus"}</option>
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
              <span>Salary</span>
              <input className="input input-soft" placeholder="₹32,000" value={form.salary} onChange={handleChange("salary")} />
            </label>
            <label className="form-field">
              <span>Status</span>
              <select className="input input-soft" value={form.status} onChange={handleChange("status")}> 
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>

          {error ? (
            <div style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{error}</div>
          ) : null}

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : "Add Driver"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDriver;
