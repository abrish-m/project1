import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../services/api";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await adminLogin(email, password);

      // =================================
      // CHECK WHETHER ADMIN LOGIN SUCCEEDED
      // =================================

      if (!data.access_token) {
        setError(
          data.message ||
            "Access denied. You are not an administrator."
        );

        return;
      }

      // =================================
      // SAVE JWT
      // =================================

      localStorage.setItem(
        "admin_token",
        data.access_token
      );

      // =================================
      // GO TO ADMIN DASHBOARD
      // =================================

      navigate("/admin/dashboard");

    } catch (error) {
      setError(
        error.message ||
          "Admin login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login">

      <h1>DBAS Admin Login</h1>

      <form onSubmit={handleLogin}>

        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />

        <br />
        <br />

        <input
          type="password"
          placeholder="Admin Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          required
        />

        <br />
        <br />

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Logging in..."
            : "Login"}
        </button>

        {error && (
          <p style={{ color: "red" }}>
            {error}
          </p>
        )}

      </form>

    </div>
  );
}

export default AdminLogin;