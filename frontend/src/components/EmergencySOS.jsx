
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

export default function EmergencySOS() {
  const [type, setType] = useState("");
  const [message, setMessage] = useState("");

  const [alerts, setAlerts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadMyAlerts = useCallback(async () => {
    try {
      const response = await api.get("/emergency/my-alerts");
      setAlerts(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load SOS history"
      );
    }
  }, []);

  useEffect(() => {
    loadMyAlerts();
  }, [loadMyAlerts]);

  const sendSOS = async (e) => {
    e.preventDefault();

    setNotice("");
    setError("");

    const cleanMessage = message.trim();

    if (!type) {
      setError("Please select an emergency type");
      return;
    }

    if (cleanMessage.length < 5) {
      setError("Please enter at least 5 characters in emergency details");
      return;
    }

    const confirmed = window.confirm(
      `Send ${type} emergency alert to your apartment Admin and Security?`
    );

    if (!confirmed) return;

    setBusy(true);

    try {
      const response = await api.post("/emergency/sos", {
        type,
        message: cleanMessage
      });

      setNotice(response.data.message);
      setMessage("");
      setType("");

      await loadMyAlerts();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "SOS could not be sent"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel sos-panel">

      <div className="sos-intro">
        <div>
          <div className="eyebrow">
            EMERGENCY SUPPORT
          </div>

          <h2>Emergency SOS</h2>

          <p className="muted">
            Need immediate assistance? Send an emergency
            alert to your apartment Admin and Security team.
          </p>
        </div>

        <div
          className="sos-mark"
          style={{
            color: "#DC2626",
            background: "#FEE2E2",
            border: "1px solid #FCA5A5",
            fontWeight: "800"
          }}
        >
          SOS
        </div>
      </div>

      {notice && (
        <div className="alert success">
          {notice}
        </div>
      )}

      {error && (
        <div className="alert error">
          {error}
        </div>
      )}

      <form onSubmit={sendSOS} className="sos-form">

        <label>
          Emergency Type *

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
          >
            <option value="" disabled>
              Select Emergency Type
            </option>

            <option value="Medical">Medical</option>
            <option value="Security">Security</option>
            <option value="Fire">Fire</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label>
          Emergency Details *

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            minLength={5}
            maxLength={500}
            required
            placeholder="Describe your emergency (minimum 5 characters)..."
          />

          <small>
            {message.length}/500 characters (minimum 5)
          </small>
        </label>

        <button
          type="submit"
          className="btn sos-submit"
          disabled={busy}
          style={{
            background: busy ? "#EF4444" : "#DC2626",
            color: "#FFFFFF",
            border: "1px solid #DC2626",
            fontWeight: "700",
            cursor: busy ? "not-allowed" : "pointer",
            transition: "background 0.2s ease"
          }}
          onMouseEnter={(e) => {
            if (!busy) {
              e.currentTarget.style.background = "#B91C1C";
            }
          }}
          onMouseLeave={(e) => {
            if (!busy) {
              e.currentTarget.style.background = "#DC2626";
            }
          }}
        >
          {busy ? "Sending SOS..." : "Send Emergency SOS"}
        </button>

      </form>

      <div className="sos-disclaimer">
        This feature sends an in-app alert. It does not call
        emergency services or guarantee an immediate response.
        For life-threatening emergencies, contact emergency
        services directly.
      </div>

      <div className="sos-history">

        <div className="section-heading">
          <h3>My SOS History</h3>

          <button
            type="button"
            className="btn btn-light btn-small"
            onClick={loadMyAlerts}
          >
            Refresh
          </button>
        </div>

        {alerts.length > 0 ? (
          alerts.map((alert) => (
            <div
              className="sos-history-row"
              key={alert._id}
            >
              <div>
                <strong>
                  {alert.type} Emergency
                </strong>

                <p className="muted">
                  {new Date(alert.createdAt).toLocaleString()}
                </p>
              </div>

              <span className={`pill ${
                alert.status === "Resolved"
                  ? "green"
                  : alert.status === "Active"
                  ? "red"
                  : "yellow"
              }`}>
                {alert.status}
              </span>
            </div>
          ))
        ) : (
          <p className="empty">
            No emergency alerts yet.
          </p>
        )}

      </div>
    </section>
  );
}
