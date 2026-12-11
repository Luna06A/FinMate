
import React, { useEffect, useMemo, useState } from "react";
import Admin from "./Admin";
import {
  Routes, Route, Navigate, NavLink, useNavigate
} from "react-router-dom";
import {
  Wallet, LayoutDashboard, ArrowLeftRight, PiggyBank, Target,
  Lightbulb, LogOut, Plus, Search, Download, Trash2, Menu, X,
  TrendingUp, IndianRupee, ShoppingBag, ShieldCheck, AlertTriangle
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";
import api from "./api";

const money = n => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
}).format(Number(n) || 0);

// ---------------- AUTHENTICATION ----------------

function Auth({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [err, setErr] = useState("");
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setErr("");

    try {
      const { data } = await api.post(`/auth/${mode}`, form);

      localStorage.setItem("finmate_token", data.token);
      onAuth(data.user);

      nav(data.user.role === "admin" ? "/admin" : "/");
    } catch (e) {
      setErr(
        e.response?.data?.message ||
        "Could not connect to server"
      );
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-brand">
        <div className="brand-mark"><Wallet /></div>
        <h1>FinMate</h1>
        <p>Make every rupee count.</p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <span className="eyebrow">WELCOME TO FINMATE</span>

        <h2>
          {mode === "login"
            ? "Sign in to your account"
            : "Create your account"}
        </h2>

        <p className="muted">
          Your personal space for smarter money decisions.
        </p>

        {mode === "register" && (
          <label>
            Full name
            <input
              required
              value={form.name}
              onChange={e =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Your name"
            />
          </label>
        )}

        <label>
          Email address
          <input
            required
            type="email"
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
            placeholder="you@example.com"
          />
        </label>

        <label>
          Password
          <input
            required
            minLength="8"
            type="password"
            value={form.password}
            onChange={e =>
              setForm({ ...form, password: e.target.value })
            }
            placeholder="At least 8 characters"
          />
        </label>

        {err && <div className="error">{err}</div>}

        <button className="primary full">
          {mode === "login" ? "Sign in" : "Create account"}
        </button>

        <p className="switch">
          {mode === "login"
            ? "New to FinMate?"
            : "Already have an account?"}{" "}

          <button
            type="button"
            className="link"
            onClick={() =>
              setMode(mode === "login" ? "register" : "login")
            }
          >
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>
      </form>

      <small className="muted">
        Secure personal finance workspace
      </small>
    </div>
  );
}

// ---------------- MAIN APPLICATION ----------------

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [mobile, setMobile] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    api.get("/auth/me")
      .then(r => setUser(r.data.user))
      .catch(() => {
        localStorage.removeItem("finmate_token");
      })
      .finally(() => setChecking(false));
  }, []);

  function logout() {
    localStorage.removeItem("finmate_token");
    setUser(null);
    nav("/login");
  }

  if (checking) {
    return <div className="loading">Loading FinMate…</div>;
  }

  if (!user) {
    return (
      <Routes>
        <Route
          path="*"
          element={<Auth onAuth={setUser} />}
        />
      </Routes>
    );
  }

  // ADMIN ROUTES
  if (user.role === "admin") {
    return (
      <Routes>
        <Route
          path="/admin"
          element={
            <Admin
              user={user}
              onLogout={logout}
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/admin" replace />}
        />
      </Routes>
    );
  }

  // NORMAL USER WORKSPACE
  return (
    <div className="app-shell">
      <aside className={mobile ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brand-mark"><Wallet /></div>
          <span>FinMate</span>

          <button
            className="mobile-close"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {[
            [LayoutDashboard, "Overview", "/"],
            [ArrowLeftRight, "Transactions", "/transactions"],
            [PiggyBank, "Budgets", "/budgets"],
            [Target, "Savings goals", "/goals"],
            [ShoppingBag, "Purchase Check", "/purchase-check"],
            [Lightbulb, "Smart insights", "/insights"]
          ].map(([Icon, label, path]) => (
            <NavLink
              end={path === "/"}
              onClick={() => setMobile(false)}
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
              to={path}
              key={path}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">
            {user.name?.[0]?.toUpperCase()}
          </div>

          <div className="user-meta">
            <b>{user.name}</b>
            <small>{user.email}</small>
          </div>

          <button
            className="icon-btn"
            title="Log out"
            onClick={logout}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {mobile && (
        <div
          className="scrim"
          onClick={() => setMobile(false)}
        />
      )}

      <main className="main">
        <header className="topbar">
          <button
            className="mobile-menu icon-btn"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>

          <div>
            <span className="muted">Personal finance / </span>
            <b>Workspace</b>
          </div>

          <div className="top-right">
            <span className="date-chip">
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric"
              })}
            </span>

            <div className="avatar small">
              {user.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>

        <div className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/purchase-check" element={<PurchaseCheck />} />
            <Route path="/insights" element={<Insights />} />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}

// ---------------- REUSABLE COMPONENTS ----------------

function PageHead({ eyebrow, title, desc, action }) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p className="muted">{desc}</p>
      </div>
      {action}
    </div>
  );
}

function Stat({ label, value, sub, icon: Icon, tone = "blue" }) {
  return (
    <div className="stat card">
      <div className="stat-top">
        <span>{label}</span>
        <span className={`stat-icon ${tone}`}>
          <Icon size={19} />
        </span>
      </div>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <IndianRupee />
      </div>
      {text}
    </div>
  );
}

// ---------------- DASHBOARD ----------------

function Dashboard() {
  const [data, setData] = useState(null);
  const [ins, setIns] = useState(null);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/dashboard"),
      api.get("/insights")
    ])
      .then(([a, b]) => {
        setData(a.data);
        setIns(b.data);
      })
      .catch(() => {
        setData({ recent: [] });
        setIns({ months: [], insights: [] });
      })
      .finally(() => setBusy(false));
  }, []);

  if (busy) {
    return <div className="loading">Preparing your overview…</div>;
  }

  const chart = ins?.months || [];

  return (
    <>
      <PageHead
        eyebrow="YOUR MONEY, AT A GLANCE"
        title="Your overview"
        desc="Here's your financial snapshot for this month."
        action={
          <NavLink className="primary" to="/transactions">
            <Plus size={17} /> Add transaction
          </NavLink>
        }
      />

      <div className="stats-grid">
        <Stat
          label="Total balance"
          value={money(data?.balance)}
          sub="All-time net balance"
          icon={Wallet}
        />

        <Stat
          label="Monthly income"
          value={money(data?.monthlyIncome)}
          sub="Income this month"
          icon={TrendingUp}
          tone="green"
        />

        <Stat
          label="Monthly expenses"
          value={money(data?.monthlyExpense)}
          sub="Expenses this month"
          icon={ArrowLeftRight}
          tone="orange"
        />

        <Stat
          label="Monthly savings"
          value={money(data?.savings)}
          sub="Income minus expenses"
          icon={PiggyBank}
          tone="purple"
        />
      </div>

      <div className="dashboard-grid">
        <section className="card chart-card">
          <div className="section-head">
            <div>
              <h3>Expense trend</h3>
              <p className="muted">Monthly expense history</p>
            </div>
            <span className="pill">Last 12 months</span>
          </div>

          {chart.length ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={chart}>
                <defs>
                  <linearGradient
                    id="area"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#6478e8"
                      stopOpacity={.22}
                    />
                    <stop
                      offset="100%"
                      stopColor="#6478e8"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#edf0f6"
                  vertical={false}
                />

                <XAxis
                  dataKey="_id"
                  tick={{ fontSize: 11, fill: "#9299aa" }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 11, fill: "#9299aa" }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip formatter={v => money(v)} />

                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#6579e8"
                  strokeWidth={3}
                  fill="url(#area)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Empty text="Add expenses to see your monthly trend." />
          )}
        </section>

        <section className="card insight-preview">
          <div className="section-head">
            <div>
              <h3><Lightbulb size={18} /> Smart insights</h3>
              <p className="muted">A little guidance for your money</p>
            </div>
          </div>

          {ins?.insights?.length ? (
            ins.insights.slice(0, 3).map((x, i) => (
              <div className={`insight-line ${x.kind}`} key={i}>
                <b>{x.title}</b>
                <p>{x.message}</p>
              </div>
            ))
          ) : (
            <Empty text="Your insights will appear as you add transactions and budgets." />
          )}

          <NavLink className="text-link" to="/insights">
            View all insights →
          </NavLink>
        </section>
      </div>

      <section className="card table-card">
        <div className="section-head">
          <div>
            <h3>Recent transactions</h3>
            <p className="muted">Your latest money movements</p>
          </div>
          <NavLink className="text-link" to="/transactions">
            View all →
          </NavLink>
        </div>

        <Recent rows={data?.recent || []} />
      </section>
    </>
  );
}

// ---------------- RECENT TRANSACTIONS ----------------

function Recent({ rows = [] }) {
  return rows.length ? (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>CATEGORY</th>
            <th>DATE</th>
            <th className="right">AMOUNT</th>
          </tr>
        </thead>

        <tbody>
          {rows.map(t => (
            <tr key={t._id}>
              <td>
                <b>{t.description || t.category}</b>
                <small className="sub-cell">{t.paymentMethod}</small>
              </td>

              <td>
                <span className="category">{t.category}</span>
              </td>

              <td>
                {new Date(t.date).toLocaleDateString("en-IN")}
              </td>

              <td className={`right amount ${t.type}`}>
                {t.type === "income" ? "+" : "−"}
                {money(t.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty text="No transactions yet. Add your first income or expense." />
  );
}

const categories = [
  "Food", "Transport", "Shopping", "Bills", "Health",
  "Education", "Entertainment", "Rent", "Salary",
  "Freelance", "Other"
];

// ---------------- TRANSACTIONS ----------------

function Transactions() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState(false);

  const [form, setForm] = useState({
    type: "expense",
    amount: "",
    category: "Food",
    description: "",
    paymentMethod: "UPI",
    date: new Date().toISOString().slice(0, 10)
  });

  const [error, setError] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/transactions", {
        params: search ? { search } : {}
      });
      setRows(data);
    } catch {
      setRows([]);
    }
  }

  useEffect(() => {
    load();
  }, [search]);

  async function save(e) {
    e.preventDefault();
    setError("");

    try {
      await api.post("/transactions", form);
      setShow(false);
      setForm({ ...form, amount: "", description: "" });
      load();
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to save transaction"
      );
    }
  }

  async function remove(id) {
    if (confirm("Delete this transaction?")) {
      await api.delete(`/transactions/${id}`);
      load();
    }
  }

  function exportCsv() {
    const csv = [
      "Type,Amount,Category,Description,Payment,Date",
      ...rows.map(t =>
        [
          t.type,
          t.amount,
          t.category,
          t.description,
          t.paymentMethod,
          new Date(t.date).toISOString().slice(0, 10)
        ]
          .map(v => `"${String(v ?? "").replaceAll('"', '""')}"`)
          .join(",")
      )
    ].join("\n");

    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv], { type: "text/csv" })
    );
    a.download = "finmate-transactions.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <PageHead
        eyebrow="MONEY MOVEMENT"
        title="Transactions"
        desc="Track every rupee coming in and going out."
        action={
          <div className="action-row">
            <button className="secondary" onClick={exportCsv}>
              <Download size={16} /> Export CSV
            </button>
            <button className="primary" onClick={() => setShow(true)}>
              <Plus size={17} /> Add transaction
            </button>
          </div>
        }
      />

      <section className="card table-card">
        <div className="toolbar">
          <div className="searchbox">
            <Search size={17} />
            <input
              placeholder="Search description or category…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <span className="muted">{rows.length} records</span>
        </div>

        <Recent rows={rows} />
      </section>

      {show && (
        <Modal
          title="Add transaction"
          close={() => setShow(false)}
        >
          <form onSubmit={save} className="form-grid">
            <label>
              Type
              <select
                value={form.type}
                onChange={e =>
                  setForm({ ...form, type: e.target.value })
                }
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>

            <label>
              Amount (₹)
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={form.amount}
                onChange={e =>
                  setForm({ ...form, amount: e.target.value })
                }
              />
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={e =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>

            <label>
              Date
              <input
                required
                type="date"
                value={form.date}
                onChange={e =>
                  setForm({ ...form, date: e.target.value })
                }
              />
            </label>

            <label className="span-2">
              Description
              <input
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="What was this for?"
              />
            </label>

            <label className="span-2">
              Payment method
              <select
                value={form.paymentMethod}
                onChange={e =>
                  setForm({ ...form, paymentMethod: e.target.value })
                }
              >
                {[
                  "UPI", "Cash", "Debit card", "Credit card",
                  "Bank transfer", "Other"
                ].map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            {error && <p className="error span-2">{error}</p>}

            <div className="modal-actions span-2">
              <button
                type="button"
                className="secondary"
                onClick={() => setShow(false)}
              >
                Cancel
              </button>
              <button className="primary">
                Save transaction
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

// ---------------- MODAL ----------------

function Modal({ title, close, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={e =>
        e.target === e.currentTarget && close()
      }
    >
      <div className="modal">
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ---------------- BUDGETS ----------------

function Budgets() {
  const [rows, setRows] = useState([]);

  const [form, setForm] = useState({
    category: "Food",
    limit: "",
    month: new Date().toISOString().slice(0, 7)
  });

  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setRows((await api.get("/budgets")).data);
    } catch {
      setRows([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    setError("");

    try {
      await api.post("/budgets", form);
      setShow(false);
      load();
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to save budget"
      );
    }
  }

  async function del(id) {
    if (confirm("Delete this budget?")) {
      await api.delete(`/budgets/${id}`);
      load();
    }
  }

  return (
    <>
      <PageHead
        eyebrow="SPENDING LIMITS"
        title="Budgets"
        desc="Give your money a plan, one category at a time."
        action={
          <button
            className="primary"
            onClick={() => setShow(true)}
          >
            <Plus size={17} /> Create budget
          </button>
        }
      />

      <div className="budget-grid">
        {rows.map(b => {
          const p = b.limit > 0
            ? Math.min(100, b.spent / b.limit * 100)
            : 0;

          return (
            <div className="card budget-card" key={b._id}>
              <div className="section-head">
                <div>
                  <span className="category">{b.category}</span>
                  <h2>
                    {money(b.spent)}
                    <small> of {money(b.limit)}</small>
                  </h2>
                </div>

                <button
                  className="icon-btn danger-text"
                  onClick={() => del(b._id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="progress">
                <span
                  style={{
                    width: `${p}%`,
                    background: p >= 100
                      ? "#e36b73"
                      : p >= 80
                        ? "#e9a44b"
                        : "#6579e8"
                  }}
                />
              </div>

              <div className="progress-meta">
                <span>{Math.round(p)}% used</span>
                <b>{money(Math.max(0, b.remaining))} left</b>
              </div>

              {p >= 100 ? (
                <p className="budget-alert danger">
                  Budget exceeded
                </p>
              ) : p >= 80 ? (
                <p className="budget-alert warning">
                  You're close to your limit
                </p>
              ) : (
                <p className="budget-alert">
                  You're within your budget
                </p>
              )}
            </div>
          );
        })}

        {!rows.length && (
          <div className="card">
            <Empty text="No budgets yet. Create a monthly category budget to get started." />
          </div>
        )}
      </div>

      {show && (
        <Modal
          title="Create monthly budget"
          close={() => setShow(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <label>
              Category
              <select
                value={form.category}
                onChange={e =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories
                  .filter(x => !["Salary", "Freelance"].includes(x))
                  .map(x => <option key={x}>{x}</option>)}
              </select>
            </label>

            <label>
              Monthly limit (₹)
              <input
                required
                type="number"
                min="1"
                value={form.limit}
                onChange={e =>
                  setForm({ ...form, limit: e.target.value })
                }
              />
            </label>

            <label className="span-2">
              Month
              <input
                type="month"
                required
                value={form.month}
                onChange={e =>
                  setForm({ ...form, month: e.target.value })
                }
              />
            </label>

            {error && <p className="error span-2">{error}</p>}

            <div className="modal-actions span-2">
              <button
                type="button"
                className="secondary"
                onClick={() => setShow(false)}
              >
                Cancel
              </button>
              <button className="primary">Save budget</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

// ---------------- SAVINGS GOALS ----------------

function Goals() {
  const [rows, setRows] = useState([]);
  const [show, setShow] = useState(false);

  const [form, setForm] = useState({
    title: "",
    targetAmount: "",
    targetDate: ""
  });

  const [error, setError] = useState("");

  async function load() {
    try {
      setRows((await api.get("/goals")).data);
    } catch {
      setRows([]);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    setError("");

    try {
      await api.post("/goals", form);
      setShow(false);
      setForm({
        title: "",
        targetAmount: "",
        targetDate: ""
      });
      load();
    } catch (e) {
      setError(
        e.response?.data?.message ||
        "Unable to create goal"
      );
    }
  }

  async function contribute(g) {
    const amount = Number(
      prompt("How much would you like to add? (₹)") || 0
    );

    if (amount > 0) {
      await api.put(`/goals/${g._id}`, {
        savedAmount: g.savedAmount + amount
      });
      load();
    }
  }

  async function del(id) {
    if (confirm("Delete this savings goal?")) {
      await api.delete(`/goals/${id}`);
      load();
    }
  }

  return (
    <>
      <PageHead
        eyebrow="FUTURE YOU WILL THANK YOU"
        title="Savings goals"
        desc="Turn your plans into achievable milestones."
        action={
          <button
            className="primary"
            onClick={() => setShow(true)}
          >
            <Plus size={17} /> New goal
          </button>
        }
      />

      <div className="goal-grid">
        {rows.map(g => {
          const p = g.targetAmount > 0
            ? Math.min(100, g.savedAmount / g.targetAmount * 100)
            : 0;

          return (
            <div className="card goal-card" key={g._id}>
              <div className="goal-symbol"><Target /></div>

              <button
                className="icon-btn goal-delete"
                onClick={() => del(g._id)}
              >
                <Trash2 size={16} />
              </button>

              <h3>{g.title}</h3>

              <p className="muted">
                Target{" "}
                {g.targetDate
                  ? new Date(g.targetDate).toLocaleDateString("en-IN")
                  : "date not set"}
              </p>

              <div className="goal-numbers">
                <b>{money(g.savedAmount)}</b>
                <span>of {money(g.targetAmount)}</span>
              </div>

              <div className="progress">
                <span style={{ width: `${p}%` }} />
              </div>

              <div className="progress-meta">
                <span>{Math.round(p)}% complete</span>
                <b>
                  {money(Math.max(0, g.targetAmount - g.savedAmount))}
                  {" "}to go
                </b>
              </div>

              <button
                className="secondary full contribute"
                onClick={() => contribute(g)}
                disabled={p >= 100}
              >
                {p >= 100
                  ? "Goal achieved ✓"
                  : "＋ Add savings"}
              </button>
            </div>
          );
        })}

        {!rows.length && (
          <div className="card">
            <Empty text="Create a savings goal for something that matters to you." />
          </div>
        )}
      </div>

      {show && (
        <Modal
          title="Create savings goal"
          close={() => setShow(false)}
        >
          <form className="form-grid" onSubmit={save}>
            <label className="span-2">
              Goal name
              <input
                required
                value={form.title}
                onChange={e =>
                  setForm({ ...form, title: e.target.value })
                }
                placeholder="e.g. New laptop"
              />
            </label>

            <label className="span-2">
              Target amount (₹)
              <input
                required
                type="number"
                min="1"
                value={form.targetAmount}
                onChange={e =>
                  setForm({ ...form, targetAmount: e.target.value })
                }
              />
            </label>

            <label className="span-2">
              Target date (optional)
              <input
                type="date"
                value={form.targetDate}
                onChange={e =>
                  setForm({ ...form, targetDate: e.target.value })
                }
              />
            </label>

            {error && <p className="error span-2">{error}</p>}

            <div className="modal-actions span-2">
              <button
                type="button"
                className="secondary"
                onClick={() => setShow(false)}
              >
                Cancel
              </button>
              <button className="primary">Create goal</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

// ---------------- PURCHASE CHECK ----------------

function PurchaseCheck() {
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState({
    item: "",
    amount: "",
    category: "Shopping",
    need: "want",
    urgency: "not-urgent",
    planned: "no"
  });

  useEffect(() => {
    let active = true;

    Promise.all([
      api.get("/budgets"),
      api.get("/goals")
    ])
      .then(([b, g]) => {
        if (!active) return;

        setBudgets(Array.isArray(b.data) ? b.data : []);
        setGoals(Array.isArray(g.data) ? g.data : []);
      })
      .catch(() => {
        if (active) {
          setLoadError(
            "We couldn't load your live budgets and goals. You can still use the purchase check, but the impact estimates may be unavailable."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const amount = Math.max(0, Number(form.amount) || 0);
  const currentMonth = new Date().toISOString().slice(0, 7);

  const matchingBudget = budgets.find(
    b =>
      b.category?.toLowerCase() === form.category.toLowerCase() &&
      (!b.month || String(b.month).slice(0, 7) === currentMonth)
  );

  const remainingBudget = matchingBudget
    ? Math.max(0, Number(matchingBudget.remaining) || 0)
    : null;

  const budgetExceeded =
    matchingBudget && amount > remainingBudget;

  const budgetUse =
    matchingBudget && remainingBudget > 0
      ? Math.min(999, amount / remainingBudget * 100)
      : null;

  const result = useMemo(() => {
    if (!amount) return null;

    let score = 65;

    if (form.need === "need") score += 18;
    else score -= 12;

    if (form.urgency === "urgent") score += 5;
    else score -= 5;

    if (form.planned === "yes") score += 10;
    else score -= 8;

    if (matchingBudget) {
      const rem = Math.max(
        0,
        Number(matchingBudget.remaining) || 0
      );

      if (amount > rem) score -= 25;
      else if (rem > 0 && amount / rem > .75) score -= 15;
      else if (rem > 0 && amount / rem > .4) score -= 7;
      else score += 5;
    }

    if (
      goals.length &&
      goals.some(
        g => Number(g.targetAmount) > Number(g.savedAmount)
      )
    ) {
      const nearestGap = Math.min(
        ...goals
          .map(g =>
            Math.max(
              0,
              Number(g.targetAmount) - Number(g.savedAmount)
            )
          )
          .filter(n => n > 0)
      );

      if (nearestGap > 0 && amount >= nearestGap * .25) {
        score -= 8;
      }
    }

    return Math.max(0, Math.min(100, score));
  }, [
    amount,
    form.need,
    form.urgency,
    form.planned,
    matchingBudget,
    goals
  ]);

  const verdict = result === null
    ? null
    : result >= 75
      ? {
          title: "Looks reasonable",
          message: "Your answers suggest this purchase may fit your current plan. Check the budget and goal impact before deciding.",
          tone: "good"
        }
      : result >= 50
        ? {
            title: "Pause and review",
            message: "This purchase could be manageable, but consider whether it is worth the trade-off.",
            tone: "warn"
          }
        : {
            title: "Consider waiting",
            message: "This purchase may put pressure on your spending plan. Waiting or choosing a lower-cost option could help.",
            tone: "bad"
          };

  return (
    <>
      <PageHead
        eyebrow="PAUSE BEFORE YOU PAY"
        title="Purchase Check"
        desc="See how a planned purchase could affect your budget and savings goals."
      />

      <div className="purchase-layout">
        <section className="card purchase-form-card">
          <div className="section-head">
            <div>
              <h3>What are you planning to buy?</h3>
              <p className="muted">
                A quick check before you spend.
              </p>
            </div>

            <span className="purchase-icon">
              <ShoppingBag size={20} />
            </span>
          </div>

          <form
            className="purchase-form"
            onSubmit={e => e.preventDefault()}
          >
            <label>
              Item name
              <input
                value={form.item}
                onChange={e =>
                  setForm({ ...form, item: e.target.value })
                }
                placeholder="e.g. Wireless headphones"
              />
            </label>

            <label>
              Purchase amount (₹)
              <input
                type="number"
                min="1"
                step="1"
                required
                value={form.amount}
                onChange={e =>
                  setForm({ ...form, amount: e.target.value })
                }
                placeholder="Enter the price"
              />
            </label>

            <label>
              Spending category
              <select
                value={form.category}
                onChange={e =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories
                  .filter(c => !["Salary", "Freelance"].includes(c))
                  .map(c => <option key={c}>{c}</option>)}
              </select>
            </label>

            <label>
              Is this a need or a want?
              <select
                value={form.need}
                onChange={e =>
                  setForm({ ...form, need: e.target.value })
                }
              >
                <option value="need">A need</option>
                <option value="want">A want</option>
              </select>
            </label>

            <label>
              How soon do you need it?
              <select
                value={form.urgency}
                onChange={e =>
                  setForm({ ...form, urgency: e.target.value })
                }
              >
                <option value="urgent">I need it now</option>
                <option value="not-urgent">It can wait</option>
              </select>
            </label>

            <label>
              Did you plan for this purchase?
              <select
                value={form.planned}
                onChange={e =>
                  setForm({ ...form, planned: e.target.value })
                }
              >
                <option value="yes">Yes, it was planned</option>
                <option value="no">No, it is unplanned</option>
              </select>
            </label>
          </form>

          <p className="purchase-disclaimer">
            Your answers are used for a simple rule-based estimate,
            not a credit or financial-risk assessment.
          </p>
        </section>

        <section className="purchase-results">
          {!amount ? (
            <div className="card purchase-empty">
              <div className="purchase-icon large">
                <ShoppingBag size={25} />
              </div>

              <h3>Your purchase impact will appear here</h3>

              <p className="muted">
                Enter an amount to see the score, budget impact
                and savings-goal trade-offs.
              </p>
            </div>
          ) : (
            <>
              <div className={`card score-card ${verdict.tone}`}>
                <div className="score-top">
                  <div>
                    <span className="eyebrow">
                      PURCHASE CHECK SCORE
                    </span>
                    <h2>
                      {result}<small>/100</small>
                    </h2>
                  </div>

                  <div className="score-symbol">
                    {result >= 75
                      ? <ShieldCheck />
                      : <AlertTriangle />}
                  </div>
                </div>

                <div className="score-track">
                  <span style={{ width: `${result}%` }} />
                </div>

                <h3>{verdict.title}</h3>
                <p>{verdict.message}</p>

                <div className="score-item">
                  {form.item || "Your planned purchase"} · {money(amount)}
                </div>
              </div>

              <div className="card impact-card">
                <div className="impact-heading">
                  <h3>Monthly budget impact</h3>
                  <span className="category">
                    {form.category}
                  </span>
                </div>

                {loading ? (
                  <p className="muted">Loading your budget…</p>
                ) : matchingBudget ? (
                  <>
                    <div className="impact-pair">
                      <span>Budget remaining before purchase</span>
                      <b>{money(remainingBudget)}</b>
                    </div>

                    <div className="impact-pair">
                      <span>Remaining after purchase</span>
                      <b className={budgetExceeded ? "impact-negative" : ""}>
                        {money(remainingBudget - amount)}
                      </b>
                    </div>

                    <div className="progress impact-progress">
                      <span
                        style={{
                          width: `${Math.min(
                            100,
                            remainingBudget > 0
                              ? amount / remainingBudget * 100
                              : amount > 0 ? 100 : 0
                          )}%`,
                          background: budgetExceeded
                            ? "#e36b73"
                            : "#6579e8"
                        }}
                      />
                    </div>

                    <p className={`impact-note ${budgetExceeded ? "negative" : ""}`}>
                      {budgetExceeded
                        ? `This purchase is ${money(amount - remainingBudget)} above your remaining category budget.`
                        : `${Math.round(budgetUse || 0)}% of your remaining ${form.category.toLowerCase()} budget would be used.`}
                    </p>
                  </>
                ) : (
                  <p className="muted">
                    No current-month budget was found for {form.category}.
                    Create one in Budgets to see a category-specific impact.
                  </p>
                )}
              </div>

              <div className="card impact-card">
                <h3>Savings goal impact</h3>

                {loading ? (
                  <p className="muted">Loading your savings goals…</p>
                ) : goals.length ? (
                  <>
                    <p className="muted goal-impact-intro">
                      If you redirected this purchase amount from money
                      intended for savings, here's the scale of the trade-off.
                    </p>

                    {goals.map(g => {
                      const gap = Math.max(
                        0,
                        Number(g.targetAmount) - Number(g.savedAmount)
                      );

                      const pct = gap > 0
                        ? Math.min(100, amount / gap * 100)
                        : 0;

                      return (
                        <div className="goal-impact-row" key={g._id}>
                          <div className="impact-pair">
                            <b>{g.title}</b>
                            <span>{money(gap)} remaining</span>
                          </div>

                          <div className="progress">
                            <span
                              style={{
                                width: `${pct}%`,
                                background: pct >= 100
                                  ? "#e36b73"
                                  : "#8b79d9"
                              }}
                            />
                          </div>

                          <small className="muted">
                            {gap === 0
                              ? "Goal already reached"
                              : `${money(amount)} equals ${Math.round(amount / gap * 100)}% of the remaining goal amount.`}
                          </small>
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <p className="muted">
                    No savings goals found. Add a goal to see how
                    this purchase compares with your savings target.
                  </p>
                )}
              </div>
            </>
          )}

          {loadError && <p className="error">{loadError}</p>}
        </section>
      </div>

      <div className="card purchase-footnote">
        <b>How the score works</b>
        <p className="muted">
          FinMate combines your need/want choice, urgency, whether
          the purchase was planned, available category budget and
          progress toward your goals. It is a transparent educational
          indicator, not a guarantee or professional financial advice.
          This check does not create a transaction or change your
          budgets or goals.
        </p>
      </div>
    </>
  );
}

// ---------------- SMART FINANCIAL INSIGHTS ----------------

function Insights() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/insights")
      .then(r => setData(r.data))
      .catch(() => setData({ insights: [] }));
  }, []);

  return (
    <>
      <PageHead
        eyebrow="MAKE INFORMED CHOICES"
        title="Smart financial insights"
        desc="Helpful observations from your own transaction history."
      />

      <div className="prediction-card">
        <div className="prediction-icon">
          <TrendingUp />
        </div>

        <div>
          <span className="eyebrow">
            ESTIMATED MONTH-END SPENDING
          </span>

          <h2>{money(data?.prediction)}</h2>

          <p>
            Method:{" "}
            {data?.predictionMethod === "linear-regression-trend"
              ? "Linear regression trend"
              : "Historical average"}
            {" "}· Based on your recorded expense history.
          </p>
        </div>
      </div>

      <div className="insight-grid">
        {data?.insights?.length ? (
          data.insights.map((x, i) => (
            <div
              className={`card insight-card ${x.kind}`}
              key={i}
            >
              <span className="insight-dot" />
              <div>
                <b>{x.title}</b>
                <p>{x.message}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="card">
            <Empty text="Add transactions and budgets to unlock personalized insights." />
          </div>
        )}
      </div>

      <div className="card note-card">
        <h3>How FinMate generates insights</h3>
        <p className="muted">
          Rule-based checks monitor category spending and budget
          thresholds. The prediction engine estimates monthly expenses
          from historical totals, using a least-squares linear trend
          when at least three months of data are available and a
          historical average otherwise. Predictions are estimates,
          not guarantees.
        </p>
      </div>
    </>
  );
}

export default App;
