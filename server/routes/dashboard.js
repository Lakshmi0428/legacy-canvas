import express from "express";
import Painting from "../models/Painting.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.get("/", auth, async (req, res) => {
  if (req.user.role !== "artist")
    return res.status(403).json({ message: "Only artists have a dashboard" });

  const paintings = await Painting.find({ owner: req.user.id }).sort({ createdAt: -1 });
  const sold = paintings.filter((p) => p.status === "sold");
  const paid = sold.filter((p) => p.paymentStatus === "paid");
  const pending = sold.filter((p) => p.paymentStatus !== "paid");
  const sum = (list) => list.reduce((s, p) => s + (p.soldAmount || 0), 0);

  res.json({
    paintings,
    stats: {
      total: paintings.length,
      sold: sold.length,
      earned: sum(paid),
      pending: sum(pending),
    },
  });
});

export default router;