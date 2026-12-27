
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

  const [installPrompt, setInstallPrompt] = useState(
    window.deferredInstallPrompt || null
  );

  const [isInstalled, setIsInstalled] = useState(false);
  const [installMessage, setInstallMessage] = useState("");

  const nav = useNavigate();
  const location = useLocation();

  // PWA installation events
  useEffect(() => {
    const checkInstalled = () => {
      const installed =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;

      setIsInstalled(installed);
    };

    const handleInstallAvailable = () => {
      setInstallPrompt(window.deferredInstallPrompt || null);
      setInstallMessage("");
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      window.deferredInstallPrompt = null;
      setInstallMessage("ApartmentConnect installed successfully!");
    };

    checkInstalled();

    window.addEventListener(
      "pwa-install-available",
      handleInstallAvailable
    );

    window.addEventListener(
      "pwa-app-installed",
      handleAppInstalled
    );

    return () => {
      window.removeEventListener(
        "pwa-install-available",
        handleInstallAvailable
      );

      window.removeEventListener(
        "pwa-app-installed",
        handleAppInstalled
      );
    };
  }, []);

  // Install App
  const handleInstall = async () => {
    setInstallMessage("");

    const promptEvent =
      window.deferredInstallPrompt || installPrompt;

    if (!promptEvent) {
      setInstallMessage(
        "Install option is not available right now. Please use your browser menu to install ApartmentConnect."
      );
      return;
    }

    try {
      // Open Chrome installation prompt
      const promptPromise = promptEvent.prompt();

      window.deferredInstallPrompt = null;
      setInstallPrompt(null);

      await promptPromise;

      const result = await promptEvent.userChoice;

      if (result.outcome === "accepted") {
        setInstallMessage("Installation started!");
      } else {
        setInstallMessage("Installation was cancelled.");
      }
    } catch (error) {
      console.error("PWA installation error:", error);

      setInstallMessage(
        "Unable to open install prompt. Please use your browser menu."
      );
    }
  };

  // Refresh logged-in user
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
              type="button"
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

        {!isInstalled && (
          <button
            className="btn btn-light"
            onClick={handleInstall}
            type="button"
          >
            ⬇ Install App
          </button>
        )}
      </nav>

      {installMessage && (
        <span className="install-message">
          {installMessage}
        </span>
      )}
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

        <Route
          path="/admin"
          element={
            <Guard roles={["admin"]}>
              <AdminDashboard />
            </Guard>
          }
        />

        <Route
          path="/shopkeeper"
          element={
            <Guard roles={["shopkeeper"]}>
              <ShopkeeperDashboard />
            </Guard>
          }
        />

        <Route
          path="/resident"
          element={
            <Guard roles={["resident"]}>
              <ResidentDashboard />
            </Guard>
          }
        />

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
