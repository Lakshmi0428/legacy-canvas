import { useState } from "react";
import axios from "axios";

const API = `${import.meta.env.VITE_API_URL || "http://127.0.0.1:5000"}/api`;

export default function Login() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "buyer" });
  const [msg, setMsg] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      const res = await axios.post(`${API}/auth/${mode}`, form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      window.location.href = "/";
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <main>
      <form className="form" onSubmit={submit}>
        <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
        {mode === "register" && (
          <>
            <input name="name" placeholder="Your name" value={form.name} onChange={change} required />
            <select name="role" value={form.role} onChange={change}>
              <option value="buyer">I want to buy art</option>
              <option value="artist">I am an artist</option>
            </select>
          </>
        )}
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required />
        {msg && <p style={{ color: "#c0392b" }}>{msg}</p>}
        <button className="btn">{mode === "login" ? "Login" : "Register"}</button>
        <p className="mut">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === "login" ? "register" : "login"); }}>
            {mode === "login" ? "Create account" : "Login"}
          </a>
        </p>
      </form>
    </main>
  );
}