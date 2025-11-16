import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc } from "firebase/firestore";
import { firestore } from "../firebase";
import useBuses from "../utils/useBuses";
import useRoutes from "../utils/useRoutes";
import useDrivers from "../utils/useDrivers";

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
    <div className="card" style={{ width: "100%", maxWidth: 640 }}>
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

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({
    enrollment: "",
    name: "",
    phone: "",
    busId: "",
    bus: "",
    driverId: "",
    driver: "",
    address: "",
    routeId: "",
    route: "",
    fees: "Paid",
    class: "",
    email: "",
    status: "Active",
  });
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const { buses, loading: busesLoading, error: busesError } = useBuses();
  const { routes, loading: routesLoading, error: routesError } = useRoutes();
  const { drivers, loading: driversLoading, error: driversError } = useDrivers();

  const busMap = useMemo(() => {
    const map = new Map();
    buses.forEach((bus) => {
      map.set(bus.id, bus.busNumber || bus.number || "");
    });
    return map;
  }, [buses]);

  const routeMap = useMemo(() => {
    const map = new Map();
    routes.forEach((route) => {
      map.set(route.id, route.routeName || route.name || "");
    });
    return map;
  }, [routes]);

  const driverMap = useMemo(() => {
    const map = new Map();
    drivers.forEach((driver) => {
      map.set(driver.id, driver.name || "");
    });
    return map;
  }, [drivers]);

  const filteredStudents = useMemo(() => {
    const term = search.toLowerCase();
    if (!term) return students;
    return students.filter((s) => {
      const fields = [
        s.enrollment,
        s.name,
        s.phone,
        s.bus,
        s.busNumber,
        busMap.get(s.busId),
        s.driver,
        driverMap.get(s.driverId),
        s.address,
        s.route,
        s.routeName,
        routeMap.get(s.routeId),
        s.class,
        s.email,
        s.status,
      ];
      return fields.some((f) => (f || "").toString().toLowerCase().includes(term));
    });
  }, [students, search, busMap, routeMap, driverMap]);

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

  const resetForm = () =>
    setAddForm({
      enrollment: "",
      name: "",
      phone: "",
      busId: "",
      bus: "",
      driverId: "",
      driver: "",
      address: "",
      routeId: "",
      route: "",
      fees: "Paid",
      class: "",
      email: "",
      status: "Active",
    });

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
    if (!addForm.enrollment.trim()) {
      setError("Enrollment number is required");
      return;
    }
    if (!addForm.name.trim()) {
      setError("Student name is required");
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "students"), {
        enrollment: addForm.enrollment.trim(),
        name: addForm.name.trim(),
        phone: addForm.phone.trim(),
        busId: addForm.busId,
        bus: addForm.bus.trim(),
        driverId: addForm.driverId,
        driver: addForm.driver.trim(),
        address: addForm.address.trim(),
        routeId: addForm.routeId,
        route: addForm.route.trim(),
        fees: addForm.fees.trim() || "Paid",
        class: addForm.class.trim(),
        email: addForm.email.trim(),
        status: addForm.status.trim() || "Active",
      });
      setShowAdd(false);
      setSuccess("Student added successfully");
      resetForm();
    } catch (err) {
      setError(err?.message || "Failed to add student");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (student) => {
    if (!student.id) return;
    setError(null);
    const enrollment = prompt("Enrollment No", student.enrollment || "") || student.enrollment;
    const name = prompt("Name", student.name || "") || student.name;
    const phone = prompt("Phone Number", student.phone || "") || student.phone;
    const bus = prompt("Bus Number", student.bus || "") || student.bus;
    const driver = prompt("Driver", student.driver || "") || student.driver;
    const address = prompt("Address", student.address || "") || student.address;
    const route = prompt("Route", student.route || "") || student.route;
    const fees = prompt("Bus Fees Paid", student.fees || student.busFeesPaid || "Paid") || student.fees;
    const className = prompt("Class", student.class || "") || student.class;
    const email = prompt("Email Address", student.email || "") || student.email;
    const status = prompt("Status", student.status || "Active") || student.status;
    try {
      await updateDoc(doc(firestore, "students", student.id), {
        enrollment,
        name,
        phone,
        bus,
        driver,
        address,
        route,
        fees,
        class: className,
        email,
        status,
      });
    } catch (err) {
      setError(err?.message || "Failed to update student");
    }
  };

  const handleDelete = async (student) => {
    if (!student.id) return;
    const confirmed = window.confirm(`Delete student ${student.name}?`);
    if (!confirmed) return;
    try {
      await deleteDoc(doc(firestore, "students", student.id));
    } catch (err) {
      setError(err?.message || "Failed to delete student");
    }
  };

  return (
    <div className="students-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Manage Students</h2>
          <p className="subtitle">Manage enrollments, fees, and transport assignments.</p>
        </div>
        <div className="header-actions">
          <input
            className="search-input"
            placeholder="Search students"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-secondary" onClick={handleAdd}>Add Students</button>
          <button className="btn btn-primary" onClick={() => students[0] && handleEdit(students[0])}>Edit Students</button>
        </div>
      </div>

      {success ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#15803d", fontWeight: 700 }}>
          {success}
        </div>
      ) : null}

      {showAdd ? (
        <Modal title="Add Student" onClose={() => setShowAdd(false)}>
          <form className="driver-form" onSubmit={handleSubmit}>
            <div className="grid-two-cols" style={{ gap: 12 }}>
              <label className="form-field">
                <span>Enrollment No</span>
                <input
                  className="input input-soft"
                  value={addForm.enrollment}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, enrollment: e.target.value }))}
                  required
                />
              </label>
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
                <span>Phone Number</span>
                <input
                  className="input input-soft"
                  value={addForm.phone}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, phone: e.target.value }))}
                />
              </label>
              <label className="form-field">
                <span>Bus</span>
                <select
                  className="input input-soft"
                  value={addForm.busId}
                  onChange={(e) => {
                    const selected = buses.find((b) => b.id === e.target.value);
                    setAddForm((prev) => ({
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
                <span>Driver</span>
                <select
                  className="input input-soft"
                  value={addForm.driverId}
                  onChange={(e) => {
                    const selected = drivers.find((d) => d.id === e.target.value);
                    setAddForm((prev) => ({
                      ...prev,
                      driverId: e.target.value,
                      driver: selected ? selected.name || "" : "",
                    }));
                  }}
                  disabled={driversLoading || !!driversError}
                >
                  <option value="">{driversLoading ? "Loading drivers..." : "Select driver"}</option>
                  {drivers.map((driver) => (
                    <option key={driver.id} value={driver.id}>
                      {driver.name || "(No name)"}
                    </option>
                  ))}
                </select>
                {driversError ? (
                  <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{driversError}</span>
                ) : null}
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
                <select
                  className="input input-soft"
                  value={addForm.routeId}
                  onChange={(e) => {
                    const selected = routes.find((r) => r.id === e.target.value);
                    setAddForm((prev) => ({
                      ...prev,
                      routeId: e.target.value,
                      route: selected ? selected.routeName || selected.name || "" : "",
                    }));
                  }}
                  disabled={routesLoading || !!routesError}
                >
                  <option value="">{routesLoading ? "Loading routes..." : "Select route"}</option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.routeName || route.name || "(No name)"}
                    </option>
                  ))}
                </select>
                {routesError ? (
                  <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{routesError}</span>
                ) : null}
              </label>
              <label className="form-field">
                <span>Bus Fees Paid</span>
                <input
                  className="input input-soft"
                  value={addForm.fees}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, fees: e.target.value }))}
                />
              </label>
              <label className="form-field">
                <span>Class</span>
                <input
                  className="input input-soft"
                  value={addForm.class}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, class: e.target.value }))}
                />
              </label>
              <label className="form-field">
                <span>Email Address</span>
                <input
                  className="input input-soft"
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm((prev) => ({ ...prev, email: e.target.value }))}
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
            </div>
            {error ? (
              <div style={{ color: "#dc2626", fontWeight: 700, fontSize: 13, marginTop: 8 }}>{error}</div>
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
          <h3>Students</h3>
        </div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Enrollment No</th>
                <th>Name</th>
                <th>Phone Number</th>
                <th>Bus Number</th>
                <th>Driver</th>
                <th>Address</th>
                <th>Route</th>
                <th>Bus Fees Paid</th>
                <th>Class</th>
                <th>Email Address</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: "center", color: "#dc2626", fontWeight: 700 }}>
                    {error}
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: "center", color: "var(--text-muted)", padding: 16 }}>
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
                      Loading students...
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No students found.
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: "center", color: "var(--text-muted)" }}>
                    No students match this search.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id || student.enrollment}>
                    <td>{student.enrollment}</td>
                    <td>{student.name}</td>
                    <td>{student.phone}</td>
                    <td>{busMap.get(student.busId) || student.bus || student.busNumber || "—"}</td>
                    <td>{driverMap.get(student.driverId) || student.driver || "—"}</td>
                    <td>{student.address}</td>
                    <td>{routeMap.get(student.routeId) || student.route || student.routeName || "—"}</td>
                    <td>{student.fees || student.busFeesPaid}</td>
                    <td>{student.class}</td>
                    <td>{student.email}</td>
                    <td>
                      <span className="badge" style={{ background: "#e6f7f8", color: "#06b6c9" }}>
                        {student.status || "Active"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <button className="btn btn-secondary" style={{ padding: "8px 12px" }} onClick={() => handleEdit(student)}>
                          Edit
                        </button>
                        <button className="icon-btn" aria-label={`Delete ${student.name}`} onClick={() => handleDelete(student)}>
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

export default ManageStudents;
