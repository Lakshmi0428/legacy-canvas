import { randomUUID } from "crypto";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const makeToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: "Email already used" });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role });
    res.status(201).json({
      token: makeToken(user),
      user: { id: user._id, name, email, role: user.role },
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: "Wrong email or password" });
  res.json({
    token: makeToken(user),
    user: { id: user._id, name: user.name, email, role: user.role },
  });
});

router.post("/demo", async (req, res) => {
  try {
    const role = req.body.role === "artist" ? "artist" : "buyer";
    const email = `demo-${role}@legacycanvas.demo`;
    let user = await User.findOne({ email });
    if (!user) {
      const hashed = await bcrypt.hash(randomUUID(), 10);
      user = await User.create({
        name: role === "artist" ? "Demo Artist" : "Demo Buyer",
        email,
        password: hashed,
        role,
      });
    }
    res.json({
      token: makeToken(user),
      user: { id: user._id, name: user.name, email, role: user.role },
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
export default router;