import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

export default function EmergencySOS() {
  const [type, setType] = useState("Medical");
  const [message, setMessage] = useState("");
  const [shareLocation, setShareLocation] = useState(true);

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

  const getLocation = () => {
    return new Promise((resolve) => {
      if (!shareLocation || !navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        () => resolve(null),
        {
          enableHighAccuracy: true,
          timeout: 7000,
          maximumAge: 60000
        }
      );
    });
  };

  const sendSOS = async (e) => {
    e.preventDefault();

    setNotice("");
    setError("");

    const confirmed = window.confirm(
      `Send ${type} emergency alert to your apartment Admin and Security?`
    );

    if (!confirmed) return;

    setBusy(true);

    try {
      const location = await getLocation();

      const response = await api.post("/emergency/sos", {
        type,
        message: message.trim(),
        ...(location ? { location } : {})
      });

      setNotice(response.data.message);
      setMessage("");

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

        <div className="sos-mark">SOS</div>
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
          Emergency Type

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option>Medical</option>
            <option>Security</option>
            <option>Fire</option>
            <option>Other</option>
          </select>
        </label>

        <label>
          Emergency Details (Optional)

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={500}
            placeholder="Describe your emergency..."
          />

          <small>{message.length}/500</small>
        </label>

        <label className="sos-location-option">
          <input
            type="checkbox"
            checked={shareLocation}
            onChange={(e) =>
              setShareLocation(e.target.checked)
            }
          />

          Share my current location
        </label>

        <button
          type="submit"
          className="btn btn-danger sos-submit"
          disabled={busy}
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