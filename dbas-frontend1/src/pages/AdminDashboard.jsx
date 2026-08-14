import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAdminUsers,
  updateUserStatus,
  promoteUserToAdmin,
  adminLogout,
} from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingUser, setUpdatingUser] = useState(null);
  const [promotingUser, setPromotingUser] = useState(null);

  // =========================
  // LOAD USERS
  // =========================

  async function loadUsers() {
    try {
      setError("");

      const data = await getAdminUsers();

      setUsers(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  // =========================
  // LOGOUT
  // =========================

  function handleLogout() {
    adminLogout();
    navigate("/admin");
  }

  // =========================
  // ENABLE / DISABLE USER
  // =========================

  async function handleStatusChange(
    userId,
    currentStatus
  ) {
    const newStatus =
      currentStatus === "active"
        ? "disabled"
        : "active";

    try {
      setUpdatingUser(userId);
      setError("");

      await updateUserStatus(
        userId,
        newStatus
      );

      await loadUsers();
    } catch (error) {
      setError(error.message);
    } finally {
      setUpdatingUser(null);
    }
  }

  // =========================
  // PROMOTE USER TO ADMIN
  // =========================

  async function handlePromoteUser(
    userId,
    email
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to promote ${email} to administrator?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setPromotingUser(userId);
      setError("");

      await promoteUserToAdmin(userId);

      await loadUsers();
    } catch (error) {
      setError(error.message);
    } finally {
      setPromotingUser(null);
    }
  }

  // =========================
  // DASHBOARD
  // =========================

  return (
    <div>
      <h1>DBAS Admin Dashboard</h1>

      <p>Welcome, Administrator.</p>

      {/* =========================
          LOGOUT
      ========================= */}

      <button
        onClick={handleLogout}
        style={{
          marginBottom: "20px",
        }}
      >
        Logout
      </button>

      {/* =========================
          LOADING
      ========================= */}

      {loading && (
        <p>Loading users...</p>
      )}

      {/* =========================
          ERROR MESSAGE
      ========================= */}

      {error && (
        <p
          style={{
            color: "red",
            fontWeight: "bold",
          }}
        >
          {error}
        </p>
      )}

      {/* =========================
          USERS TABLE
      ========================= */}

      {!loading && (
        <table
          border="1"
          cellPadding="10"
        >
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Action</th>
              <th>Admin Role</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>

                <td>{user.email}</td>

                <td>{user.role}</td>

                <td>{user.status}</td>

                <td>{user.created_at}</td>

                {/* =========================
                    ENABLE / DISABLE
                ========================= */}

                <td>
                  <button
                    onClick={() =>
                      handleStatusChange(
                        user.id,
                        user.status
                      )
                    }
                    disabled={
                      updatingUser === user.id ||
                      promotingUser === user.id
                    }
                  >
                    {updatingUser === user.id
                      ? "Updating..."
                      : user.status === "active"
                      ? "Disable"
                      : "Enable"}
                  </button>
                </td>

                {/* =========================
                    PROMOTE TO ADMIN
                ========================= */}

                <td>
                  {user.role === "admin" ? (
                    <span>
                      Administrator
                    </span>
                  ) : (
                    <button
                      onClick={() =>
                        handlePromoteUser(
                          user.id,
                          user.email
                        )
                      }
                      disabled={
                        updatingUser === user.id ||
                        promotingUser === user.id
                      }
                    >
                      {promotingUser === user.id
                        ? "Promoting..."
                        : "Promote to Admin"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminDashboard;