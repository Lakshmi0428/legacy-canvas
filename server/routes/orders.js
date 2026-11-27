import express from "express";
import Painting from "../models/Painting.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, async (req, res) => {
  const bought = await Painting.find({ soldTo: req.user.id }).sort({ updatedAt: -1 });
  const bidding = await Painting.find({
    "bids.user": req.user.id,
    status: { $ne: "sold" },
  }).sort({ updatedAt: -1 });
  res.json({ bought, bidding });
});

export default router;