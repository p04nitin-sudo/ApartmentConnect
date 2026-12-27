import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useLocation
} from "react-router-dom";

import { useEffect, useState } from "react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import ShopkeeperDashboard from "./pages/ShopkeeperDashboard";
import ResidentDashboard from "./dashboards/ResidentDashboard";
import SecurityDashboard from "./pages/SecurityDashboard";

import "./App.css";

// Get logged-in user
function getStoredUser() {
  try {
    return JSON.parse(sessionStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

// Protected Route
function Guard({ roles, children }) {
  const user = getStoredUser();
  const token = sessionStorage.getItem("token");

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to={`/${user.role}`} replace />;
  }

  return children;
}

// Navigation
function Nav() {
  const [user, setUser] = useState(getStoredUser());

  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const refresh = () => {
      setUser(getStoredUser());
    };

    refresh();

    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
    };
  }, [location.pathname]);

  const logout = () => {
    sessionStorage.clear();
    setUser(null);
    nav("/login");
  };

  return (
    <header className="topbar">
      <Link className="brand" to="/">
        ApartmentConnect
      </Link>

      <nav>
        {user ? (
          <>
            <Link to={`/${user.role}`}>
              Dashboard
            </Link>

            <span className="nav-user">
              {user.name} · {user.role}
            </span>

            <button
              className="btn btn-light"
              onClick={logout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">
              Resident Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

// Main App
export default function App() {
  return (
    <BrowserRouter>
      <Nav />

      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <Guard roles={["admin"]}>
              <AdminDashboard />
            </Guard>
          }
        />

        {/* Shopkeeper Dashboard */}
        <Route
          path="/shopkeeper"
          element={
            <Guard roles={["shopkeeper"]}>
              <ShopkeeperDashboard />
            </Guard>
          }
        />

        {/* Resident Dashboard */}
        <Route
          path="/resident"
          element={
            <Guard roles={["resident"]}>
              <ResidentDashboard />
            </Guard>
          }
        />

        {/* Security Dashboard */}
        <Route
          path="/security"
          element={
            <Guard roles={["security"]}>
              <SecurityDashboard />
            </Guard>
          }
        />

        <Route
          path="/shops"
          element={<Navigate to="/resident" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}