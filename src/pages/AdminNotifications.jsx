import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { firestore } from "../firebase";
import useBuses from "../utils/useBuses";
import useStudents from "../utils/useStudents";

const AdminNotifications = () => {
  const { buses, loading: busesLoading, error: busesError } = useBuses();
  const { students, loading: studentsLoading, error: studentsError } = useStudents();

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [targetType, setTargetType] = useState("All");
  const [targetId, setTargetId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!title.trim() || !message.trim()) {
      setError("Title and message are required");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "notifications"), {
        title: title.trim(),
        message: message.trim(),
        targetType,
        targetId: targetType === "All" ? null : targetId || null,
        createdAt: serverTimestamp(),
        status: "queued",
      });
      setSuccess("Notification saved (queued).");
      setTitle("");
      setMessage("");
      setTargetId("");
      setTargetType("All");
    } catch (err) {
      setError(err?.message || "Failed to save notification");
    } finally {
      setSubmitting(false);
    }
  };

  const showBusSelect = targetType === "Bus";
  const showStudentSelect = targetType === "Student";

  return (
    <div className="routes-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Admin Notifications</h2>
          <p className="subtitle">Create and queue notifications for buses or students.</p>
        </div>
      </div>

      {success ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#15803d", fontWeight: 700 }}>
          {success}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#dc2626", fontWeight: 700 }}>
          {error}
        </div>
      ) : null}

      <div className="rounded-card" style={{ padding: 16, background: "#fff", boxShadow: "0 10px 30px rgba(15, 118, 110, 0.08)", border: "1px solid var(--border-soft)" }}>
        <form className="driver-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Title</span>
            <input
              className="input input-soft"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter notification title"
              required
            />
          </label>

          <label className="form-field">
            <span>Message</span>
            <textarea
              className="input input-soft"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter message body"
              required
            />
          </label>

          <label className="form-field">
            <span>Target</span>
            <select
              className="input input-soft"
              value={targetType}
              onChange={(e) => {
                setTargetType(e.target.value);
                setTargetId("");
              }}
            >
              <option value="All">All</option>
              <option value="Bus">Bus</option>
              <option value="Student">Student</option>
            </select>
          </label>

          {showBusSelect ? (
            <label className="form-field">
              <span>Select Bus</span>
              <select
                className="input input-soft"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                disabled={busesLoading || !!busesError}
                required
              >
                <option value="">{busesLoading ? "Loading buses..." : "Choose a bus"}</option>
                {buses.map((bus) => (
                  <option key={bus.id} value={bus.id}>
                    {bus.busNumber || bus.number || "(No number)"}
                  </option>
                ))}
              </select>
              {busesError ? <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{busesError}</span> : null}
            </label>
          ) : null}

          {showStudentSelect ? (
            <label className="form-field">
              <span>Select Student</span>
              <select
                className="input input-soft"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                disabled={studentsLoading || !!studentsError}
                required
              >
                <option value="">{studentsLoading ? "Loading students..." : "Choose a student"}</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name || student.fullName || "(No name)"}
                  </option>
                ))}
              </select>
              {studentsError ? <span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{studentsError}</span> : null}
            </label>
          ) : null}

          <div className="form-actions" style={{ justifyContent: "flex-end" }}>
            <button className="btn btn-secondary" type="button" onClick={() => {
              setTitle("");
              setMessage("");
              setTargetId("");
              setTargetType("All");
              setError(null);
              setSuccess(null);
            }} disabled={submitting}>
              Reset
            </button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Send"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminNotifications;
