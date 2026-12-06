
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState({
    total_users: 0,
    active_users: 0,
    staff_users: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  // Load dashboard statistics and users
  useEffect(() => {
    const loadAdminDashboard = async () => {
      try {
        const response = await api.get(
          "accounts/admin/dashboard/"
        );
        setStats(response.data);
      } catch (err) {
        console.error("Admin dashboard error:", err);

        if (err.response?.status === 403) {
          setError("Access denied. Administrators only.");
        } else {
          setError("Unable to load dashboard statistics.");
        }
      } finally {
        setLoading(false);
      }
    };

    const loadUsers = async () => {
      try {
        const response = await api.get(
          "accounts/admin/users/"
        );
        setUsers(response.data);
      } catch (err) {
        console.error("Users loading error:", err);
        setUsersError("Unable to load users.");
      } finally {
        setUsersLoading(false);
      }
    };

    loadAdminDashboard();
    loadUsers();
  }, []);

  // Activate or deactivate a user
  const toggleUserStatus = async (userId) => {
    try {
      await api.patch(
        `accounts/admin/users/${userId}/status/`
      );

      const response = await api.get(
        "accounts/admin/users/"
      );
      setUsers(response.data);

      const statsResponse = await api.get(
        "accounts/admin/dashboard/"
      );
      setStats(statsResponse.data);
    } catch (err) {
      console.error("User status update error:", err);
      alert("Unable to update user status.");
    }
  };

  // Delete a user
  const deleteUser = async (userId, username) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${username}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      await api.delete(
        `accounts/admin/users/${userId}/delete/`
      );

      const response = await api.get(
        "accounts/admin/users/"
      );
      setUsers(response.data);

      const statsResponse = await api.get(
        "accounts/admin/dashboard/"
      );
      setStats(statsResponse.data);
    } catch (err) {
      console.error("User deletion error:", err);
      alert(
        err.response?.data?.error ||
        "Unable to delete user."
      );
    }
  };

  // Filter users
  const filteredUsers = users.filter((user) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      user.username.toLowerCase().includes(search) ||
      (user.email || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.is_active) ||
      (statusFilter === "inactive" && !user.is_active);

    const matchesRole =
      roleFilter === "all" ||
      (roleFilter === "admin" && user.is_staff) ||
      (roleFilter === "normal" && !user.is_staff);

    return matchesSearch && matchesStatus && matchesRole;
  });

  // Current logged-in user
  const currentUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  // Dashboard statistics cards
  const statCards = [
    {
      icon: "👥",
      label: "Total Users",
      value: stats.total_users,
      note: "Registered accounts",
      tone: "green",
    },
    {
      icon: "✓",
      label: "Active Users",
      value: stats.active_users,
      note: "Currently active accounts",
      tone: "blue",
    },
    {
      icon: "🛡️",
      label: "Staff Members",
      value: stats.staff_users,
      note: "Administrator accounts",
      tone: "purple",
    },
  ];

  return (
    <div className="refrigerator-layout">
      <Sidebar />

      <div className="main-wrapper">
        <Navbar />

        <main className="main-content dashboard-page admin-dashboard-page">

          {/* PAGE HEADING */}
          <div className="dashboard-heading">
            <div>
              <p className="dashboard-eyebrow">
                ADMINISTRATION
              </p>

              <h1>
                Admin <span>Dashboard</span>
              </h1>

              <p className="dashboard-subtitle">
                Manage FrigLab and monitor your platform.
              </p>
            </div>

            <div className="dashboard-date">
              <span className="date-dot" />
              Administrator Panel
            </div>
          </div>

          {error && (
            <div className="admin-error">
              {error}
            </div>
          )}

          {!error && (
            <>
              {/* STATISTICS */}
              <section className="dashboard-stats-grid admin-stats-grid">
                {statCards.map((item) => (
                  <article
                    className="dashboard-stat-card"
                    key={item.label}
                  >
                    <div
                      className={`dashboard-stat-icon ${item.tone}`}
                    >
                      {item.icon}
                    </div>

                    <div className="dashboard-stat-label">
                      {item.label}
                    </div>

                    <div className="dashboard-stat-value">
                      {loading ? "..." : item.value}
                    </div>

                    <div className="dashboard-stat-note">
                      {item.note}
                    </div>
                  </article>
                ))}
              </section>

              {/* WELCOME PANEL */}
              <section className="dashboard-panel admin-welcome-panel">
                <div className="dashboard-panel-header">
                  <div>
                    <p className="dashboard-eyebrow">
                      CONTROL CENTER
                    </p>

                    <h2>
                      Welcome to FrigLab Administration
                    </h2>
                  </div>

                  <span className="admin-shield">
                    🛡️
                  </span>
                </div>

                <p className="dashboard-panel-description">
                  This is your central space for monitoring FrigLab
                  users and managing the platform.
                </p>

                <div className="admin-info-note">
                  <span>i</span>
                  <p>
                    Manage registered users, account statuses
                    and administrator access from this panel.
                  </p>
                </div>
              </section>

              {/* REGISTERED USERS */}
              <section className="dashboard-panel admin-users-panel">

                <div className="dashboard-panel-header">
                  <div>
                    <p className="dashboard-eyebrow">
                      USER MANAGEMENT
                    </p>

                    <h2>Registered Users</h2>
                  </div>

                  <span className="dashboard-small-pill">
                    {filteredUsers.length} / {users.length} Users
                  </span>
                </div>

                {/* SEARCH AND FILTERS */}
                <div className="admin-user-filters">

                  <input
                    type="text"
                    className="admin-search-input"
                    placeholder="Search by username or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  <select
                    className="admin-filter-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>

                  <select
                    className="admin-filter-select"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <option value="all">All Roles</option>
                    <option value="admin">Admins</option>
                    <option value="normal">Normal Users</option>
                  </select>

                </div>

                {/* USERS LIST */}
                {usersLoading ? (
                  <p className="dashboard-panel-description">
                    Loading users...
                  </p>
                ) : usersError ? (
                  <div className="admin-error">
                    {usersError}
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <p className="dashboard-panel-description">
                    No users match your search or filters.
                  </p>
                ) : (
                  <div className="admin-users-list">

                    {filteredUsers.map((user) => (
                      <div
                        className="admin-user-row"
                        key={user.id}
                      >

                        <div className="admin-user-avatar">
                          {user.username.charAt(0).toUpperCase()}
                        </div>

                        <div className="admin-user-info">
                          <strong>{user.username}</strong>
                          <span>
                            {user.email || "No email provided"}
                          </span>
                        </div>

                        <span
                          className={`admin-user-status ${
                            user.is_active ? "active" : "inactive"
                          }`}
                        >
                          {user.is_active ? "Active" : "Inactive"}
                        </span>

                        {user.is_staff && (
                          <span className="admin-user-role">
                            Admin
                          </span>
                        )}

                        <button
                          className={`admin-toggle-button ${
                            user.is_active
                              ? "deactivate"
                              : "activate"
                          }`}
                          onClick={() => toggleUserStatus(user.id)}
                        >
                          {user.is_active
                            ? "Deactivate"
                            : "Activate"}
                        </button>

                        {user.id !== currentUser.id && (
                          <button
                            className="admin-delete-button"
                            onClick={() =>
                              deleteUser(user.id, user.username)
                            }
                          >
                            Delete
                          </button>
                        )}

                      </div>
                    ))}

                  </div>
                )}

              </section>
            </>
          )}

        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
