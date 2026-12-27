import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

export default function EmergencyAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadAlerts = useCallback(async () => {
    try {
      const response = await api.get("/emergency/alerts");
      setAlerts(response.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load emergency alerts"
      );
    }
  }, []);

  useEffect(() => {
    loadAlerts();

    const timer = window.setInterval(loadAlerts, 15000);

    return () => window.clearInterval(timer);
  }, [loadAlerts]);

  const updateStatus = async (id, status) => {
    setBusyId(id);
    setError("");

    try {
      await api.patch(`/emergency/alerts/${id}/status`, {
        status
      });

      await loadAlerts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update emergency status"
      );
    } finally {
      setBusyId("");
    }
  };

  const activeCount = alerts.filter(
    (alert) =>
      alert.status !== "Resolved" &&
      alert.status !== "Cancelled"
  ).length;

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <h2>Emergency SOS Alerts</h2>
          <p className="muted">
            Emergency alerts from residents of your apartment.
          </p>
        </div>

        <div className="actions">
          <span className="pill red">
            {activeCount} Active
          </span>

          <button
            className="btn btn-light btn-small"
            onClick={loadAlerts}
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="alert error">
          {error}
        </div>
      )}

      {alerts.length > 0 ? (
        <div className="emergency-list">
          {alerts.map((alert) => {
            const resident = alert.resident || {};
            const location = alert.location;
            const busy = busyId === alert._id;

            return (
              <article
                className="emergency-alert-card"
                key={alert._id}
              >
                <div className="emergency-alert-top">
                  <div>
                    <span className="emergency-type">
                      {alert.type} Emergency
                    </span>

                    <h3>
                      {resident.name || "Resident"}
                      {" · "}
                      Flat {resident.flatNumber || "—"}
                    </h3>

                    <p className="muted">
                      {resident.phone || "Phone not available"}
                    </p>

                    <p className="muted">
                      {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span className="pill">
                    {alert.status}
                  </span>
                </div>

                {alert.message && (
                  <p className="emergency-message">
                    {alert.message}
                  </p>
                )}

                {location?.latitude != null &&
                  location?.longitude != null && (
                    <a
                      className="emergency-location"
                      href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Location on Google Maps
                    </a>
                  )}

                <div className="actions">
                  {alert.status === "Active" && (
                    <button
                      className="btn btn-light btn-small"
                      disabled={busy}
                      onClick={() =>
                        updateStatus(alert._id, "Acknowledged")
                      }
                    >
                      Acknowledge
                    </button>
                  )}

                  {alert.status !== "Resolved" &&
                    alert.status !== "Cancelled" && (
                      <button
                        className="btn btn-danger btn-small"
                        disabled={busy}
                        onClick={() =>
                          updateStatus(alert._id, "Resolved")
                        }
                      >
                        Mark Resolved
                      </button>
                    )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        !error && (
          <p className="empty">
            No emergency alerts reported yet.
          </p>
        )
      )}

      <p className="muted">
        Alerts refresh automatically every 15 seconds.
      </p>
    </section>
  );
}