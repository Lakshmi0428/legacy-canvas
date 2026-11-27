import express from "express";
import Painting from "../models/Painting.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("name role createdAt");
    if (!user) return res.status(404).json({ message: "Artist not found" });
    const paintings = await Painting.find({ owner: user._id }).sort({ createdAt: -1 });
    res.json({ name: user.name, since: user.createdAt, paintings });
  } catch {
    res.status(400).json({ message: "Bad id" });
  }
});

export default router;