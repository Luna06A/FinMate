
import React, { useEffect, useState } from "react";
import {
  ShieldCheck, Users, UserCheck, UserX,
  Receipt, PiggyBank, Target, Search,
  RefreshCw, LogOut
} from "lucide-react";
import api from "./api";

const cards = [
  { key: "users", label: "Total users", icon: Users },
  { key: "activeUsers", label: "Active users", icon: UserCheck },
  { key: "inactiveUsers", label: "Inactive users", icon: UserX },
  { key: "transactions", label: "Transactions", icon: Receipt },
  { key: "budgets", label: "Budgets created", icon: PiggyBank },
  { key: "goals", label: "Savings goals", icon: Target }
];

export default function Admin({ user, onLogout }) {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData(query = search) {
    setLoading(true);
    setError("");

    try {
      const [statsResponse, usersResponse] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users", { params: { search: query } })
      ]);

      setStats(statsResponse.data);
      setUsers(usersResponse.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admin information."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData("");
  }, []);

  async function searchUsers(e) {
    e.preventDefault();
    loadData(search);
  }

  async function toggleStatus(account) {
    const nextStatus = account.isActive === false;

    if (!window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} ${account.name}'s account?`
    )) return;

    try {
      await api.patch(`/admin/users/${account._id}/status`, {
        isActive: nextStatus
      });

      setMessage(
        nextStatus ? "Account activated." : "Account deactivated."
      );

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update account status."
      );
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <div className="admin-eyebrow">
            <ShieldCheck size={16} /> FINMATE ADMINISTRATION
          </div>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.name}. Manage your application.</p>
        </div>

        <button className="admin-logout" onClick={onLogout}>
          <LogOut size={17} /> Logout
        </button>
      </header>

      {error && <div className="admin-error">{error}</div>}
      {message && <div className="admin-message">{message}</div>}

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Application overview</h2>
            <p>Aggregated platform statistics</p>
          </div>

          <button
            className="admin-refresh"
            onClick={() => loadData()}
            disabled={loading}
          >
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        <div className="admin-stats">
          {cards.map(({ key, label, icon: Icon }) => (
            <div className="admin-stat-card" key={key}>
              <div className="admin-stat-icon">
                <Icon size={21} />
              </div>
              <div className="admin-stat-label">{label}</div>
              <div className="admin-stat-value">
                {loading ? "..." : stats[key] ?? 0}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <h2>Account management</h2>
            <p>View and manage registered accounts</p>
          </div>
        </div>

        <form className="admin-search" onSubmit={searchUsers}>
          <Search size={18} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email..."
          />
          <button type="submit">Search</button>
        </form>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr><td colSpan="6">Loading accounts...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="6">No accounts found.</td></tr>
              ) : users.map(account => (
                <tr key={account._id}>
                  <td>{account.name}</td>
                  <td>{account.email}</td>
                  <td>
                    <span className="admin-role">
                      {account.role || "user"}
                    </span>
                  </td>
                  <td>
                    {account.createdAt
                      ? new Date(account.createdAt).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                  <td>
                    <span className={
                      account.isActive === false
                        ? "admin-status inactive"
                        : "admin-status active"
                    }>
                      {account.isActive === false ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td>
                    {account.role === "admin" ? (
                      <span className="admin-protected">Protected</span>
                    ) : (
                      <button
                        className={
                          account.isActive === false
                            ? "admin-activate"
                            : "admin-deactivate"
                        }
                        onClick={() => toggleStatus(account)}
                      >
                        {account.isActive === false
                          ? "Activate"
                          : "Deactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="admin-privacy">
          <ShieldCheck size={15} />
          Financial transactions, budgets and savings records are private
          and are never displayed in this admin panel.
        </p>
      </section>
    </div>
  );
}
