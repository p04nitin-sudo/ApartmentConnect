import { useEffect, useState } from "react";
import api from "../services/api";
import EmergencySOS from "../components/EmergencySOS";

export default function ResidentDashboard() {

  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [shop, setShop] = useState(null);
  const [cart, setCart] = useState([]);

  const [orders, setOrders] = useState([]);
  const [posts, setPosts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [payment, setPayment] = useState("COD");
  const [delivery, setDelivery] = useState("Delivery");

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // Load dashboard data
  const load = async () => {
    try {
      const [s, o, p, n] = await Promise.all([
        api.get("/resident/shops"),
        api.get("/orders/my-orders"),
        api.get("/resident/community"),
        api.get("/resident/notifications")
      ]);

      setShops(s.data);
      setOrders(o.data);
      setPosts(p.data);
      setNotifications(n.data);

      setErr("");

    } catch (e) {
      setErr(
        e.response?.data?.message ||
        "Could not load resident dashboard"
      );
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Open shop
  const open = async (s) => {
    setShop(s);

    try {
      const r = await api.get(
        `/resident/products/${s._id}`
      );

      setProducts(r.data);

    } catch (e) {
      setErr(
        e.response?.data?.message ||
        "Products failed to load"
      );
    }
  };

  // Add product to cart
  const add = (p) => {
    setCart((prev) => {
      const found = prev.find(
        (x) => x._id === p._id
      );

      if (found) {
        return prev.map((x) =>
          x._id === p._id
            ? {
                ...x,
                quantity: Math.min(
                  x.stock,
                  x.quantity + 1
                )
              }
            : x
        );
      }

      return [
        ...prev,
        {
          ...p,
          quantity: 1,
          shopId: shop._id
        }
      ];
    });
  };

  const total = cart.reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );

  // Checkout
  const checkout = async () => {
    if (!cart.length) {
      return setErr("Cart is empty");
    }

    if (cart.some((p) => p.shopId !== cart[0].shopId)) {
      return setErr(
        "Place separate orders for different shops"
      );
    }

    try {
      const r = await api.post("/orders", {
        shopId: cart[0].shopId,

        items: cart.map((p) => ({
          productId: p._id,
          quantity: p.quantity
        })),

        paymentMethod: payment,
        deliveryMethod: delivery
      });

      setMsg(r.data.message);
      setCart([]);

      load();

    } catch (e) {
      setErr(
        e.response?.data?.message ||
        "Order failed"
      );
    }
  };

  // RSVP
  const rsvp = async (id, response) => {
    try {
      await api.put(
        `/resident/events/${id}/rsvp`,
        { response }
      );

      setMsg("RSVP saved");
      load();

    } catch (e) {
      setErr(
        e.response?.data?.message ||
        "RSVP failed"
      );
    }
  };

  // Product search and category filter
  const filtered = products.filter((p) => (
    (
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase())
    ) &&
    (category === "All" || p.category === category)
  ));

  return (
    <main className="dashboard">

      {/* Header */}
      <div className="page-heading">

        <div>
          <div className="eyebrow">
            NEIGHBOURHOOD MARKETPLACE
          </div>

          <h1>Resident Dashboard</h1>

          <p className="muted">
            Order daily essentials from shops inside your apartment.
          </p>
        </div>

        <button
          className="btn btn-light"
          onClick={load}
        >
          Refresh
        </button>

      </div>

      {/* Success and Error Messages */}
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

      {/* Emergency SOS */}
      <EmergencySOS />

      {/* Apartment Shops */}
      <section className="panel">

        <h2>Apartment Shops</h2>

        <div className="card-grid">

          {shops.map((s) => (
            <article className="mini-card" key={s._id}>

              <div className="shop-icon">
                {s.category === "Dairy"
                  ? "🥛"
                  : s.category === "Vegetables"
                  ? "🥦"
                  : "🛒"}
              </div>

              <h3>{s.name}</h3>

              <p>{s.category}</p>

              <p className="muted">
                {s.description}
              </p>

              <button
                className="btn btn-primary"
                onClick={() => open(s)}
              >
                Browse products
              </button>

            </article>
          ))}

        </div>

        {!shops.length && (
          <p className="empty">
            No active shops in your apartment yet.
          </p>
        )}

      </section>

      {/* Products */}
      {shop && (
        <section className="panel">

          <div className="section-heading">

            <h2>{shop.name} Products</h2>

            <button
              className="btn btn-light btn-small"
              onClick={() => setShop(null)}
            >
              Close shop
            </button>

          </div>

          <div className="filter-row">

            <input
              placeholder="Search products"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option>All</option>

              {[...new Set(
                products.map((p) => p.category)
              )].map((c) => (
                <option key={c}>{c}</option>
              ))}

            </select>

          </div>

          <div className="card-grid">

            {filtered.map((p) => (
              <article className="mini-card" key={p._id}>

                <h3>{p.name}</h3>

                <p className="muted">
                  {p.description}
                </p>

                <strong>
                  ₹{p.price} / {p.unit}
                </strong>

                <p>Available: {p.stock}</p>

                <button
                  className="btn btn-primary"
                  disabled={!p.stock}
                  onClick={() => add(p)}
                >
                  Add to cart
                </button>

              </article>
            ))}

          </div>

          {!filtered.length && (
            <p className="empty">
              No matching products.
            </p>
          )}

        </section>
      )}

      {/* Cart */}
      <section className="panel">

        <h2>
          Cart ({cart.reduce(
            (n, p) => n + p.quantity,
            0
          )} items)
        </h2>

        {cart.map((p) => (
          <div className="cart-row" key={p._id}>

            <span>
              {p.name} × {p.quantity}
            </span>

            <strong>
              ₹{p.price * p.quantity}
            </strong>

            <div className="actions">

              <button
                className="btn btn-light btn-small"
                onClick={() =>
                  setCart(
                    cart.map((x) =>
                      x._id === p._id
                        ? {
                            ...x,
                            quantity: Math.max(
                              1,
                              x.quantity - 1
                            )
                          }
                        : x
                    )
                  )
                }
              >
                −
              </button>

              <button
                className="btn btn-light btn-small"
                onClick={() =>
                  setCart(
                    cart.map((x) =>
                      x._id === p._id
                        ? {
                            ...x,
                            quantity: Math.min(
                              x.stock,
                              x.quantity + 1
                            )
                          }
                        : x
                    )
                  )
                }
              >
                +
              </button>

              <button
                className="btn btn-light btn-small"
                onClick={() =>
                  setCart(
                    cart.filter((x) => x._id !== p._id)
                  )
                }
              >
                Remove
              </button>

            </div>

          </div>
        ))}

        {cart.length > 0 && (
          <div className="checkout">

            <div className="form-grid">

              <label>
                Payment

                <select
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                >
                  <option value="COD">
                    Cash on Delivery
                  </option>

                  <option value="Online">
                    Online (demo)
                  </option>

                </select>

              </label>

              <label>
                Fulfilment

                <select
                  value={delivery}
                  onChange={(e) => setDelivery(e.target.value)}
                >
                  <option>Delivery</option>
                  <option>Pickup</option>
                </select>

              </label>

            </div>

            <h3>Total ₹{total}</h3>

            <button
              className="btn btn-primary"
              onClick={checkout}
            >
              Place order
            </button>

          </div>
        )}

        {!cart.length && (
          <p className="empty">
            Your cart is empty. Browse a shop to add groceries.
          </p>
        )}

      </section>

      {/* My Orders */}
      <section className="panel">

        <h2>My Orders</h2>

        {orders.map((o) => (
          <article className="order-card" key={o._id}>

            <div>

              <h3>
                {o.shop?.name || "Apartment shop"}
              </h3>

              <p>
                {o.items.map((i) =>
                  `${i.name} × ${i.quantity}`
                ).join(", ")}
              </p>

              <strong>₹{o.totalAmount}</strong>

              <p className="muted">
                {new Date(o.createdAt).toLocaleString()}
                {" · "}
                {o.deliveryMethod}
                {" · "}
                {o.paymentMethod}
              </p>

            </div>

            <span className={`pill ${
              o.status === "Delivered"
                ? "green"
                : "yellow"
            }`}>
              {o.status}
            </span>

          </article>
        ))}

        {!orders.length && (
          <p className="empty">
            Your orders will appear here.
          </p>
        )}

      </section>

      {/* Events */}
      <section className="panel">

        <h2>Events & Announcements</h2>

        {posts.map((p) => (
          <article className="community-card" key={p._id}>

            <span className="pill">
              {p.type}
            </span>

            <h3>{p.title}</h3>

            <p>{p.description}</p>

            {p.type === "event" && (
              <>
                <p>
                  📅{" "}
                  {p.eventDate
                    ? new Date(p.eventDate).toLocaleDateString()
                    : "Date TBA"}
                  {" "}
                  {p.eventTime || ""}
                  {" · "}
                  📍 {p.location || "Apartment community"}
                </p>

                <div className="actions">

                  <button
                    className="btn btn-primary btn-small"
                    onClick={() => rsvp(p._id, "Going")}
                  >
                    Going
                  </button>

                  <button
                    className="btn btn-light btn-small"
                    onClick={() => rsvp(p._id, "Not Going")}
                  >
                    Not Going
                  </button>

                  <span className="muted">
                    {p.rsvps?.length || 0} RSVPs
                  </span>

                </div>
              </>
            )}

          </article>
        ))}

        {!posts.length && (
          <p className="empty">
            No upcoming events or announcements.
          </p>
        )}

      </section>

      {/* Notifications */}
      <section className="panel">

        <h2>Notifications</h2>

        {notifications.map((n) => (
          <article
            className={`notification ${
              n.read ? "read" : "unread"
            }`}
            key={n._id}
          >

            <div>
              <strong>{n.title}</strong>

              <p>{n.message}</p>

              <small>
                {new Date(n.createdAt).toLocaleString()}
              </small>
            </div>

            {!n.read && (
              <button
                className="btn btn-light btn-small"
                onClick={async () => {
                  await api.put(
                    `/resident/notifications/${n._id}/read`,
                    {}
                  );

                  load();
                }}
              >
                Mark read
              </button>
            )}

          </article>
        ))}

        {!notifications.length && (
          <p className="empty">
            You are all caught up.
          </p>
        )}

      </section>

    </main>
  );
}