import { useEffect, useState } from "react";
import { Link, Routes, Route } from "react-router-dom";
import axios from "axios";
import Detail from "./Detail.jsx";
import Login from "./Login.jsx";
import Upload from "./Upload.jsx";
import Cart from "./Cart.jsx";
import Dashboard from "./Dashboard.jsx";
import MyOrders from "./MyOrders.jsx";

const API = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api`;

function gradient(title) {
  let h = 0;
  for (const ch of title) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `linear-gradient(135deg, hsl(${h},60%,45%), hsl(${(h + 70) % 360},65%,65%))`;
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("theme", next);
}

function Header() {
  const user = getUser();
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };
  return (
    <header>
      <Link to="/" className="logo">Legacy &amp; Canvas</Link>
      <div>
        <button className="chip" onClick={toggleTheme}>🌓</button>
        {user ? (
          <>
            <span className="mut">Hi, {user.name} </span>
            {user.role === "artist" && <Link to="/sell" className="chip">Sell</Link>}
            {user.role === "artist" && <Link to="/dashboard" className="chip">Dashboard</Link>}
            <Link to="/orders" className="chip">My Orders</Link>
            <Link to="/cart" className="chip">Cart</Link>
            <button className="chip" onClick={logout}>Logout</button>
          </>
        ) : (
          <Link to="/login" className="chip">Login</Link>
        )}
      </div>
    </header>
  );
}

function PaintingCard({ p }) {
  return (
    <Link to={`/painting/${p._id}`} style={{ color: "inherit" }}>
      <div className="card">
        {p.imageUrl ? (
          <img className="art" src={p.imageUrl} alt={p.title} />
        ) : (
          <div className="art" style={{ background: gradient(p.title) }} />
        )}
        <div className="info">
          <span className="badge">
            {p.status === "sold" ? "Sold" : p.type === "auction" ? "Auction" : "Buy now"}
          </span>
          <h3>{p.title}</h3>
          <div className="mut">{p.artist} · {p.style}</div>
          <div className="price">₹{p.status === "sold" ? p.soldAmount : p.price}</div>
        </div>
      </div>
    </Link>
  );
}

function Gallery() {
  const [paintings, setPaintings] = useState([]);
  const [q, setQ] = useState("");
  const [style, setStyle] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${API}/paintings`)
      .then((res) => setPaintings(res.data))
      .catch(() => setError("Could not connect to the server"));
  }, []);

  const styles = ["All", ...new Set(paintings.map((p) => p.style))];
  const shown = paintings.filter(
    (p) =>
      (style === "All" || p.style === style) &&
      (p.title + p.artist).toLowerCase().includes(q.toLowerCase())
  );

  return (
    <main>
      <div className="hero">
        <h1>Art with a story</h1>
        <p>Discover original paintings from artists worldwide, each one with a story to tell.</p>
      </div>
      <input
        placeholder="Search title or artist"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="chips">
        {styles.map((s) => (
          <span
            key={s}
            className={"chip" + (style === s ? " on" : "")}
            onClick={() => setStyle(s)}
          >
            {s}
          </span>
        ))}
      </div>
      {error && <p>{error}</p>}
      <div className="grid">
        {shown.map((p) => (
          <PaintingCard key={p._id} p={p} />
        ))}
      </div>
    </main>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Gallery />} />
        <Route path="/painting/:id" element={<Detail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/sell" element={<Upload />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/orders" element={<MyOrders />} />
      </Routes>
    </>
  );
}