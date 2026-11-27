import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api`;

function resize(file, max = 900) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * scale;
      c.height = img.height * scale;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.src = URL.createObjectURL(file);
  });
}

export default function Upload() {
  const nav = useNavigate();
  const [form, setForm] = useState({ title: "", style: "Abstract", price: "", type: "buy", imageUrl: "" });
  const [msg, setMsg] = useState("");
  const token = localStorage.getItem("token");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const pick = async (e) => {
    const file = e.target.files[0];
    if (file) setForm({ ...form, imageUrl: await resize(file) });
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API}/paintings`,
        { ...form, price: Number(form.price) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      nav("/");
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  if (!token) return <main> Please login first.</main>;

  return (
    <main>
      <form className="form" onSubmit={submit}>
        <h1>List your painting</h1>
        <input name="title" placeholder="Title" value={form.title} onChange={change} required />
        <select name="style" value={form.style} onChange={change}>
          <option>Abstract</option>
          <option>Landscape</option>
          <option>Floral</option>
          <option>Urban</option>
          <option>Wildlife</option>
          <option>Portrait</option>
        </select>
        <input name="price" type="number" min="1" placeholder="Price (₹)" value={form.price} onChange={change} required />
        <select name="type" value={form.type} onChange={change}>
          <option value="buy">Fixed price</option>
          <option value="auction">Auction</option>
        </select>
        <input type="file" accept="image/*" onChange={pick} />
        {form.imageUrl && <img src={form.imageUrl} alt="preview" style={{ width: "100%", borderRadius: 12 }} />}
        {msg && <p style={{ color: "#c0392b" }}>{msg}</p>}
        <button className="btn">Publish</button>
      </form>
    </main>
  );
}