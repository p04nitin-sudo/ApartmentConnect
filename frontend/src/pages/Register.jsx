
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    joinCode: "",
    flatNumber: "",
    phone: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: name === "joinCode"
        ? value.toUpperCase()
        : value,
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setBusy(true);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        joinCode: form.joinCode.trim().toUpperCase(),
        flatNumber: form.flatNumber.trim(),
      };

      const r = await api.post("/auth/register", payload);

      setMessage(
        r.data.message ||
        "Registration successful. Wait for admin approval."
      );

      setForm({
        name: "",
        email: "",
        password: "",
        joinCode: "",
        flatNumber: "",
        phone: "",
      });

    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="eyebrow">
          JOIN YOUR COMMUNITY
        </div>

        <h1>Resident Registration</h1>

        <p className="muted">
          Register with your apartment Join Code.
          Admin approval is required before you can order.
        </p>

        {message && (
          <div className="alert success">
            {message}
          </div>
        )}

        {error && (
          <div className="alert error">
            {error}
          </div>
        )}

        <div className="form-grid">
          <label>
            Full Name
            <input
              name="name"
              type="text"
              value={form.name}
              onChange={change}
              placeholder="Your full name"
              required
            />
          </label>

          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              placeholder="your@email.com"
              required
            />
          </label>

          <label>
            Password (6+ characters)
            <input
              name="password"
              type="password"
              minLength="6"
              value={form.password}
              onChange={change}
              placeholder="Create password"
              required
            />
          </label>

          <label>
            Flat Number
            <input
              name="flatNumber"
              type="text"
              value={form.flatNumber}
              onChange={change}
              placeholder="A-204"
              required
            />
          </label>

          <label>
            Apartment Join Code
            <input
              name="joinCode"
              type="text"
              value={form.joinCode}
              onChange={change}
              placeholder="Provided by apartment admin"
              required
            />
          </label>

          <label>
            Phone (optional)
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={change}
              placeholder="Phone number"
            />
          </label>
        </div>

        <button
          type="submit"
          className="btn btn-primary full"
          disabled={busy}
        >
          {busy
            ? "Registering..."
            : "Create Resident Account"}
        </button>

        <p className="muted center">
          Already registered?{" "}
          <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  );
}
