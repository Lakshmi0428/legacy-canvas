import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api`;

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    axios
      .get(`${API}/dashboard`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || "Error"));
  }, [token]);

  if (!token) return <main>Please <Link to="/login">log in</Link> first.</main>;
  if (error) return <main>{error}</main>;
  if (!data) return <main>Loading...</main>;

  const { stats, paintings } = data;
  const box = { border: "1px solid var(--line)", borderRadius: 12, padding: 16, background: "var(--card)" };

  return (
    <main>
      <h1>Sales dashboard</h1>
      <div className="grid">
        <div style={box}><div className="mut">Paintings listed</div><h1>{stats.total}</h1></div>
        <div style={box}><div className="mut">Sold</div><h1>{stats.sold}</h1></div>
        <div style={box}><div className="mut">Earned (paid)</div><h1>₹{stats.earned}</h1></div>
        <div style={box}><div className="mut">Payment pending</div><h1>₹{stats.pending}</h1></div>
      </div>

      <h3>Your paintings</h3>
      {paintings.length === 0 && <p className="mut">No paintings yet.</p>}
      {paintings.map((p) => (
        <p key={p._id}>
          <Link to={`/painting/${p._id}`}>{p.title}</Link>{" "}
          <span className="badge">
            {p.paymentStatus === "paid" ? "Paid" : p.status === "sold" ? "Sold, payment pending" : p.type === "auction" ? "Auction" : "Buy now"}
          </span>{" "}
          <span className="mut">
            {p.type === "auction" ? `${p.bids.length} bids · ` : ""}
            {p.status === "sold" ? `${p.soldToName} · ₹${p.soldAmount}` : `₹${p.price}`}
          </span>
        </p>
      ))}
    </main>
  );
}