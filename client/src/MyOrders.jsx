import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api`;

export default function MyOrders() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    axios
      .get(`${API}/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || "Error"));
  }, [token]);

  if (!token) return <main>Please <Link to="/login">log in</Link> first.</main>;
  if (error) return <main>{error}</main>;
  if (!data) return <main>Loading...</main>;

  const { bought, bidding } = data;

  return (
    <main>
      <h1>My orders</h1>

      <h3>My purchased paintings</h3>
      {bought.length === 0 && <p className="mut">You haven't bought any paintings yet.</p>}
      {bought.map((p) => (
        <p key={p._id}>
          <Link to={`/painting/${p._id}`}>{p.title}</Link> by {p.artist} · ₹{p.soldAmount}{" "}
          <span className="badge">
            {p.paymentStatus === "paid" ? "Paid" : "Payment pending"}
          </span>
        </p>
      ))}

      <h3>My active bids</h3>
      {bidding.length === 0 && <p className="mut">No active bids.</p>}
      {bidding.map((p) => {
        const top = p.bids[p.bids.length - 1];
        const mine = String(top.user) === JSON.parse(localStorage.getItem("user")).id;
        return (
          <p key={p._id}>
            <Link to={`/painting/${p._id}`}>{p.title}</Link> · Now ₹{top.amount}{" "}
            <span className="badge">{mine ? "You're leading" : "You've been outbide"}</span>
          </p>
        );
      })}
    </main>
  );
}