import { useEffect, useState } from "react";
import api from "../services/api";
import EmergencyAlerts from "../components/EmergencyAlerts";

export default function AdminDashboard() {
  const [data, setData] = useState({
    residents: [],
    shops: [],
    overview: {},
  });

  const [form, setForm] = useState({
    name: "",
    category: "Grocery",
    description: "",
    owner: "",
  });

  const [keeper, setKeeper] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [post, setPost] = useState({
    type: "event",
    title: "",
    description: "",
    eventDate: "",
    eventTime: "",
    location: "",
  });

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // Load admin dashboard data
  const load = async () => {
    try {
      const [u, s, o] = await Promise.all([
        api.get("/admin/residents"),
        api.get("/admin/shops"),
        api.get("/admin/overview"),
      ]);

      setData({
        residents: u.data,
        shops: s.data,
        overview: o.data,
      });

      setErr("");
    } catch (e) {
      setErr(
        e.response?.data?.message ||
          "Could not load admin data"
      );
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Common action handler
  const action = async (fn) => {
    setErr("");
    setMsg("");

    try {
      const r = await fn();
      setMsg(r.data.message || "Saved successfully");
      await load();
    } catch (e) {
      setErr(
        e.response?.data?.message || "Action failed"
      );
    }
  };

  // Create another admin
  const createAdmin = (e) => {
    e.preventDefault();

    action(() =>
      api.post("/admin/create-admin", adminForm).then((r) => {
        setAdminForm({
          name: "",
          email: "",
          password: "",
        });

        return r;
      })
    );
  };

  // Create shopkeeper
  const createKeeper = (e) => {
    e.preventDefault();

    action(() =>
      api.post("/admin/shopkeepers", keeper).then((r) => {
        setKeeper({
          name: "",
          email: "",
          password: "",
        });

        return r;
      })
    );
  };

  // Create shop
  const createShop = (e) => {
    e.preventDefault();

    action(() =>
      api.post("/admin/shops", form).then((r) => {
        setForm({
          name: "",
          category: "Grocery",
          description: "",
          owner: "",
        });

        return r;
      })
    );
  };

  // Publish event or announcement
  const createPost = (e) => {
    e.preventDefault();

    action(() =>
      api.post("/community", post).then((r) => {
        setPost({
          type: "event",
          title: "",
          description: "",
          eventDate: "",
          eventTime: "",
          location: "",
        });

        return r;
      })
    );
  };

  return (
    <main className="dashboard">

      {/* Page Header */}
      <div className="page-heading">
        <div>
          <div className="eyebrow">MANAGEMENT</div>

          <h1>Apartment Admin</h1>

          <p className="muted">
            Manage admins, residents, local shops and
            community updates.
          </p>
        </div>

        <button
          className="btn btn-light"
          onClick={load}
        >
          Refresh data
        </button>
      </div>

      {msg && (
        <div className="alert success">
          {msg}
        </div>
      )}

      {err && (
        <div className="alert error">
          {err}
        </div>
      )}

      {/* Dashboard Statistics */}
      <div className="stats">
        {[
          ["Residents & users", data.overview.users],
          ["Shops", data.overview.shops],
          ["Orders", data.overview.orders],
          ["Community posts", data.overview.events],
        ].map((x) => (
          <div className="stat" key={x[0]}>
            <span>{x[0]}</span>
            <strong>{x[1] ?? "—"}</strong>
          </div>
        ))}
      </div>

      {/* Emergency SOS Alerts */}
      <EmergencyAlerts />

      {/* Create Accounts */}
      <div className="two-col">

        <section className="panel">
          <h2>Create Admin Account</h2>

          <form
            className="stack-form"
            onSubmit={createAdmin}
          >
            <input
              placeholder="Full name"
              value={adminForm.name}
              onChange={(e) =>
                setAdminForm({
                  ...adminForm,
                  name: e.target.value,
                })
              }
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={adminForm.email}
              onChange={(e) =>
                setAdminForm({
                  ...adminForm,
                  email: e.target.value,
                })
              }
              required
            />

            <input
              type="password"
              minLength="6"
              placeholder="Password (6+ characters)"
              value={adminForm.password}
              onChange={(e) =>
                setAdminForm({
                  ...adminForm,
                  password: e.target.value,
                })
              }
              required
            />

            <button className="btn btn-primary">
              Create Admin
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Create Shopkeeper Account</h2>

          <form
            className="stack-form"
            onSubmit={createKeeper}
          >
            <input
              placeholder="Full name"
              value={keeper.name}
              onChange={(e) =>
                setKeeper({
                  ...keeper,
                  name: e.target.value,
                })
              }
              required
            />

            <input
              type="email"
              placeholder="Email"
              value={keeper.email}
              onChange={(e) =>
                setKeeper({
                  ...keeper,
                  email: e.target.value,
                })
              }
              required
            />

            <input
              type="password"
              minLength="6"
              placeholder="Password (6+ characters)"
              value={keeper.password}
              onChange={(e) =>
                setKeeper({
                  ...keeper,
                  password: e.target.value,
                })
              }
              required
            />

            <button className="btn btn-primary">
              Create Shopkeeper
            </button>
          </form>
        </section>

      </div>

      {/* Residents and Shopkeepers */}
      <section className="panel">

        <div className="section-heading">
          <h2>Residents & Shopkeepers</h2>

          <span className="pill">
            {data.residents.length} users
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Flat</th>
                <th>Role</th>
                <th>Approval</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {data.residents.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.flatNumber || "—"}</td>
                  <td>{u.role}</td>

                  <td>
                    <span
                      className={`pill ${
                        u.isApproved ? "green" : "yellow"
                      }`}
                    >
                      {u.isApproved
                        ? "Approved"
                        : "Pending"}
                    </span>
                  </td>

                  <td>
                    {u.role === "resident" &&
                      !u.isApproved && (
                        <button
                          className="btn btn-small btn-primary"
                          onClick={() =>
                            action(() =>
                              api.put(
                                `/admin/residents/${u._id}/approve`,
                                {}
                              )
                            )
                          }
                        >
                          Approve
                        </button>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!data.residents.length && (
            <p className="empty">
              No residents/shopkeepers registered yet.
            </p>
          )}
        </div>

      </section>

      {/* Shop Management */}
      <div className="two-col">

        <section className="panel">
          <h2>Assign Shop</h2>

          <form
            className="stack-form"
            onSubmit={createShop}
          >
            <input
              placeholder="Shop name"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
              required
            />

            <select
              value={form.category}
              onChange={(e) =>
                setForm({
                  ...form,
                  category: e.target.value,
                })
              }
            >
              <option>Grocery</option>
              <option>Dairy</option>
              <option>Vegetables</option>
              <option>Bakery</option>
              <option>Pharmacy</option>
              <option>Other</option>
            </select>

            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
            />

            <select
              value={form.owner}
              onChange={(e) =>
                setForm({
                  ...form,
                  owner: e.target.value,
                })
              }
              required
            >
              <option value="">
                Choose approved shopkeeper
              </option>

              {data.residents
                .filter(
                  (u) =>
                    u.role === "shopkeeper" &&
                    u.isApproved
                )
                .map((u) => (
                  <option value={u._id} key={u._id}>
                    {u.name} ({u.email})
                  </option>
                ))}
            </select>

            <button className="btn btn-primary">
              Create Shop
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Apartment Shops</h2>

          <div className="card-grid">
            {data.shops.map((s) => (
              <article className="mini-card" key={s._id}>
                <h3>{s.name}</h3>

                <p>
                  {s.category} ·{" "}
                  {s.owner?.name || "Shopkeeper"}
                </p>

                <p className="muted">
                  {s.description}
                </p>

                <span
                  className={`pill ${
                    s.isActive ? "green" : "yellow"
                  }`}
                >
                  {s.isActive ? "Active" : "Inactive"}
                </span>

                <button
                  className="btn btn-light btn-small"
                  onClick={() =>
                    action(() =>
                      api.patch(
                        `/admin/shops/${s._id}/toggle`,
                        {}
                      )
                    )
                  }
                >
                  {s.isActive
                    ? "Deactivate"
                    : "Activate"}
                </button>
              </article>
            ))}
          </div>

          {!data.shops.length && (
            <p className="empty">
              Create a shop and assign a shopkeeper.
            </p>
          )}
        </section>

      </div>

      {/* Events and Announcements */}
      <section className="panel">
        <h2>Events & Announcements</h2>

        <p className="muted">
          Published posts create in-app notifications
          for all approved residents.
        </p>

        <form
          className="stack-form"
          onSubmit={createPost}
        >
          <div className="form-grid">

            <select
              value={post.type}
              onChange={(e) =>
                setPost({
                  ...post,
                  type: e.target.value,
                })
              }
            >
              <option value="event">
                Community event
              </option>

              <option value="announcement">
                Announcement
              </option>
            </select>

            <input
              placeholder="Title"
              value={post.title}
              onChange={(e) =>
                setPost({
                  ...post,
                  title: e.target.value,
                })
              }
              required
            />

            <input
              placeholder="Location"
              value={post.location}
              onChange={(e) =>
                setPost({
                  ...post,
                  location: e.target.value,
                })
              }
            />

            <input
              type="date"
              value={post.eventDate}
              onChange={(e) =>
                setPost({
                  ...post,
                  eventDate: e.target.value,
                })
              }
            />

            <input
              type="time"
              value={post.eventTime}
              onChange={(e) =>
                setPost({
                  ...post,
                  eventTime: e.target.value,
                })
              }
            />

          </div>

          <textarea
            placeholder="Details / message"
            value={post.description}
            onChange={(e) =>
              setPost({
                ...post,
                description: e.target.value,
              })
            }
          />

          <button className="btn btn-primary">
            Publish & Notify Residents
          </button>
        </form>
      </section>

    </main>
  );
}