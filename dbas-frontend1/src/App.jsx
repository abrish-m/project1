import { Routes, Route } from "react-router-dom";

import UserLogin from "./pages/UserLogin";
import UserDashboard from "./pages/UserDashboard.jsx";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedAdminRoute from "./ProtectedAdminRoute";

import "./App.css";

function App() {
  return (
    <Routes>

      {/* =========================
          USER ROUTES
          ========================= */}

      <Route
        path="/"
        element={<UserLogin />}
      />

      <Route
        path="/dashboard"
        element={<UserDashboard />}
      />


      {/* =========================
          ADMIN LOGIN
          ========================= */}

      <Route
        path="/admin"
        element={<AdminLogin />}
      />


      {/* =========================
          PROTECTED ADMIN DASHBOARD
          ========================= */}

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedAdminRoute>
            <AdminDashboard />
          </ProtectedAdminRoute>
        }
      />

    </Routes>
  );
}

export default App;