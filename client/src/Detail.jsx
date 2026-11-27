import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { io } from "socket.io-client";

 const HOST = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const API = `${HOST}/api`;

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

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
}
function trackView(style) {
  try {
    const v = JSON.parse(localStorage.getItem("views")) || {};
    v[style] = (v[style] || 0) + 1;
    localStorage.setItem("views", JSON.stringify(v));
  } catch {
    /* ignore */
  }
}

function Countdown({ endsAt }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = new Date(endsAt) - now;
  if (ms <= 0) return <p className="mut">⏱ </p>;
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return <p className="mut">⏱ Ends in {h}h {m}m {s}s</p>;
}

export default function Detail() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [amount, setAmount] = useState("");
  const [msg, setMsg] = useState("");
  const [info, setInfo] = useState("");
  const token = localStorage.getItem("token");
  const user = getUser();
  const nav = useNavigate();

  useEffect(() => {
    axios
      .get(`${API}/paintings/${id}`)
      .then((r) => {
        setP(r.data);
       trackView(r.data.style);
})
      .catch(() => setP(false));

    const socket = io(HOST);
    socket.emit("join", id);
    socket.on("bid", (updated) => setP(updated));
    return () => socket.disconnect();
  }, [id]);

  if (p === null) return <main>Loading...</main>;
  if (p === false) return <main>Painting not found. <Link to="/">Back</Link></main>;

  const bids = p.bids || [];
  const current = bids.length ? bids[bids.length - 1].amount : p.price;
  const sold = p.status === "sold";
  const paid = p.paymentStatus === "paid";
  const isOwner = user && String(p.owner) === user.id;
  const youWon = user && sold && String(p.soldTo) === user.id;
  const headers = { Authorization: `Bearer ${token}` };

  const call = async (path, body = {}) => {
    setMsg("");
    try {
      await axios.post(`${API}/paintings/${id}/${path}`, body, { headers });
      setAmount("");
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  const addToCart = () => {
    const cart = getCart();
    if (!cart.includes(id)) cart.push(id);
    localStorage.setItem("cart", JSON.stringify(cart));
    setInfo("Added to cart");
  };

  const remove = async () => {
    if (!window.confirm("Delete this painting?")) return;
    try {
      await axios.delete(`${API}/paintings/${id}`, { headers });
      nav("/");
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <main>
      <Link to="/">← Back to gallery</Link>
      <div className="detail">
        {p.imageUrl ? (
          <img className="art big" src={p.imageUrl} alt={p.title} style={{ width: "100%", objectFit: "cover" }} />
        ) : (
          <div className="art big" style={{ background: gradient(p.title) }} />
        )}
        <div>
          <span className="badge">
            {paid ? "Paid" : sold ? "Sold" : p.type === "auction" ? "Auction" : "Buy now"}
          </span>
          <h1>{p.title}</h1>
          <p className="mut">{p.artist} · {p.style}</p>
          <p className="price" style={{ fontSize: 28 }}>₹{sold ? p.soldAmount : current}</p>
          {p.type === "auction" && !sold && p.endsAt && <Countdown endsAt={p.endsAt} />}
          {p.type === "auction" ? (
            <>
              {sold ? (
                <>
                  <p><b>Sold to {p.soldToName} for ₹{p.soldAmount}</b></p>
                  {paid ? (
                    <p><b>Payment received ✅</b></p>
                  ) : youWon ? (
                    <>
                      <p>You won this Painting!</p>
                      <button className="btn" onClick={() => call("pay")}>
                        Pay ₹{p.soldAmount} (demo)
                      </button>
                    </>
                  ) : isOwner ? (
                    <p className="mut">...</p>
                  ) : null}
                </>
              ) : isOwner ? (
                bids.length ? (
                  <button className="btn" onClick={() => call("accept")}>
                    Accept ₹{current} from {bids[bids.length - 1].name}
                  </button>
                ) : (
                  <p className="mut">No bids yet.</p>
                )
              ) : token ? (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input
                    type="number"
                    placeholder={`More than ₹${current}`}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    style={{ maxWidth: 180 }}
                  />
                  <button className="btn" onClick={() => call("bid", { amount: Number(amount) })}>
                    Place bid
                  </button>
                </div>
              ) : (
                <p><Link to="/login">Login</Link>to place a bid. </p>
              )}
              {msg && <p style={{ color: "#c0392b" }}>{msg}</p>}
              {isOwner && !sold && bids.length === 0 && (
              <button className="chip" onClick={remove}>Delete painting</button>
               )}
              <h3>Bid history</h3>
              {bids.length === 0 && <p className="mut"> No bids yet.</p>}
              {[...bids].reverse().map((b, i) => (
                <p key={i} className="mut">{b.name}: <b>₹{b.amount}</b></p>
              ))}
            </>
         ) : sold ? (
            <>
              <p><b>Sold to {p.soldToName} for ₹{p.soldAmount}</b></p>
              {paid ? (
                <p><b>Payment received ✅</b></p>
              ) : youWon ? (
                <button className="btn" onClick={() => call("pay")}>
                  Pay ₹{p.soldAmount} (demo)
                </button>
              ) : isOwner ? (
                <p className="mut">Waiting for the buyer's payment.</p>
              ) : null}
            </>
          ) : isOwner ? (
            <p className="mut">This is your own painting.</p>
          ) : !token ? (
            <p><Link to="/login">Login</Link> to buy</p>
          ) : (
            <>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button className="btn" onClick={addToCart}>Add to cart</button>
                <button className="btn" onClick={() => call("buy")}>Buy now (demo)</button>
              </div>
              {info && <p>{info} <Link to="/cart">View cart</Link></p>}
              {msg && <p style={{ color: "#c0392b" }}>{msg}</p>}
            </>
          )}
        </div>
      </div>
    </main>
  );
}