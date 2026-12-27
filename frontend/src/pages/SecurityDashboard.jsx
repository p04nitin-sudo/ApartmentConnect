import EmergencyAlerts from "../components/EmergencyAlerts";

export default function SecurityDashboard() {
  return (
    <main className="dashboard">
      <div className="page-heading">
        <div>
          <div className="eyebrow">APARTMENT SAFETY</div>

          <h1>Security Dashboard</h1>

          <p className="muted">
            Monitor and respond to emergency alerts
            reported by residents.
          </p>
        </div>
      </div>

      <EmergencyAlerts />

      <section className="panel">
        <h3>Security Instructions</h3>

        <p className="muted">
          Monitor active alerts and acknowledge them
          as soon as possible.
        </p>

        <p className="muted">
          This dashboard does not replace emergency
          services. Contact the appropriate emergency
          service for urgent situations.
        </p>
      </section>
    </main>
  );
}