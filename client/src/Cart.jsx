import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API =`${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api`;

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
}

export default function Cart() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [tick, setTick] = useState(0);
  const token = localStorage.getItem("token");

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await Promise.all(
        getCart().map((id) =>
          axios.get(`${API}/paintings/${id}`).then((r) => r.data).catch(() => null)
        )
      );
      if (active) setItems(res.filter((p) => p && p.status !== "sold"));
    })();
    return () => {
      active = false;
    };
  }, [tick]);

  const remove = (id) => {
    localStorage.setItem("cart", JSON.stringify(getCart().filter((x) => x !== id)));
    setTick((t) => t + 1);
  };

  const total = items.reduce((sum, p) => sum + p.price, 0);

  const payAll = async () => {
    setMsg("");
    try {
      for (const p of items) {
        await axios.post(`${API}/paintings/${p._id}/buy`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
        await axios.post(`${API}/paintings/${p._id}/pay`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      localStorage.setItem("cart", "[]");
      setMsg("Payment successful All paintings are now yours!");
      setItems([]);
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  if (!token) return <main>Please <Link to="/login">log in</Link> first.</main>;

  return (
    <main>
      <h1>Your cart</h1>
      {items.length === 0 && <p className="mut">Your cart is empty.</p>}
      {items.map((p) => (
        <p key={p._id}>
          <Link to={`/painting/${p._id}`}>{p.title}</Link> by {p.artist} — <b>₹{p.price}</b>{" "}
          <button className="chip" onClick={() => remove(p._id)}>Remove</button>
        </p>
      ))}
      {items.length > 0 && (
        <>
          <h3>Total: ₹{total}</h3>
          <button className="btn" onClick={payAll}>Pay ₹{total} (demo)</button>
        </>
      )}
      {msg && <p>{msg}</p>}
    </main>
  );
}