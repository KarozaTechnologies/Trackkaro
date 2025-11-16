import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { firestore } from "../firebase";

const faqItems = [
  {
    question: "How do I track a bus?",
    answer: "Go to Live Tracking, pick a bus from the dropdown, and the map will show its live location, route, and ETA.",
  },
  {
    question: "Why is my ETA blank?",
    answer: "ETA shows only when the bus has a route path and a recent live location. Ensure the bus route has coordinates and the tracker is sending data.",
  },
  {
    question: "How do notifications work?",
    answer: "Admins can queue notifications from the Admin Notifications page. Automated alerts send when buses are close to arrival or significantly delayed.",
  },
];

const Help = () => {
  const [openIndex, setOpenIndex] = useState(0);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim() || !description.trim()) {
      setError("Title and description are required");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(firestore, "support_requests"), {
        title: title.trim(),
        description: description.trim(),
        status: "open",
        createdAt: serverTimestamp(),
      });
      setSuccess("Issue submitted. We will reach out soon.");
      setTitle("");
      setDescription("");
    } catch (err) {
      setError(err?.message || "Failed to submit issue");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="routes-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Help &amp; Support</h2>
          <p className="subtitle">FAQs, contact options, and a way to report issues.</p>
        </div>
      </div>

      {error ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#dc2626", fontWeight: 700 }}>
          {error}
        </div>
      ) : null}
      {success ? (
        <div className="rounded-card" style={{ padding: "10px 12px", marginBottom: 12, color: "#15803d", fontWeight: 700 }}>
          {success}
        </div>
      ) : null}

      <div className="rounded-card" style={{ padding: 16, background: "#fff", boxShadow: "0 10px 30px rgba(15, 118, 110, 0.08)", border: "1px solid var(--border-soft)", marginBottom: 16 }}>
        <div className="section-title" style={{ marginTop: 0 }}>FAQ</div>
        <div className="accordion">
          {faqItems.map((item, idx) => {
            const open = idx === openIndex;
            return (
              <div key={item.question} className="accordion-item" style={{ borderBottom: "1px solid var(--border-soft)" }}>
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="accordion-trigger"
                  style={{
                    width: "100%",
                    textAlign: "left",
                    background: "transparent",
                    border: "none",
                    padding: "12px 4px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                    fontWeight: 700,
                  }}
                >
                  <span>{item.question}</span>
                  <span style={{ fontSize: 18, color: "var(--text-muted)" }}>{open ? "-" : "+"}</span>
                </button>
                {open ? (
                  <div style={{ padding: "0 4px 12px", color: "var(--text-muted)" }}>{item.answer}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-card" style={{ padding: 16, background: "#fff", boxShadow: "0 10px 30px rgba(15, 118, 110, 0.08)", border: "1px solid var(--border-soft)", marginBottom: 16 }}>
        <div className="section-title" style={{ marginTop: 0 }}>Contact</div>
        <div style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
          <div><strong>Email:</strong> support@trackdash.app</div>
          <div><strong>Phone:</strong> +91 98765 43210</div>
        </div>
      </div>

      <div className="rounded-card" style={{ padding: 16, background: "#fff", boxShadow: "0 10px 30px rgba(15, 118, 110, 0.08)", border: "1px solid var(--border-soft)" }}>
        <div className="section-title" style={{ marginTop: 0 }}>Report an Issue</div>
        <form className="driver-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Issue Title</span>
            <input
              className="input input-soft"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief summary"
              required
            />
          </label>

          <label className="form-field">
            <span>Description</span>
            <textarea
              className="input input-soft"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue with details"
              required
            />
          </label>

          <div className="form-actions" style={{ justifyContent: "flex-end" }}>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => {
                setTitle("");
                setDescription("");
                setError(null);
                setSuccess(null);
              }}
              disabled={submitting}
            >
              Reset
            </button>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Help;
