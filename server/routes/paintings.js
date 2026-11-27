import express from "express";
import Painting from "../models/Painting.js";
import User from "../models/User.js";
import auth from "../middleware/auth.js";

const router = express.Router();

async function closeIfEnded(p) {
  if (
    p.type === "auction" &&
    p.status !== "sold" &&
    p.endsAt &&
    p.endsAt < new Date() &&
    p.bids.length
  ) {
    const top = p.bids[p.bids.length - 1];
    p.status = "sold";
    p.soldTo = top.user;
    p.soldToName = top.name;
    p.soldAmount = top.amount;
    await p.save();
  }
  return p;
}

router.get("/", async (req, res) => {
  const paintings = await Painting.find().sort({ createdAt: -1 });
  await Promise.all(paintings.map(closeIfEnded));
  res.json(paintings);
});

router.get("/:id", async (req, res) => {
  try {
    const painting = await Painting.findById(req.params.id);
    if (!painting) return res.status(404).json({ message: "Not found" });
    await closeIfEnded(painting);
    res.json(painting);
  } catch {
    res.status(400).json({ message: "Bad id" });
  }
});

router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "artist")
      return res.status(403).json({ message: "Only artists can sell paintings" });
    const user = await User.findById(req.user.id);
    const painting = await Painting.create({
      ...req.body,
      artist: user.name,
      owner: user._id,
      endsAt:
        req.body.type === "auction"
          ? new Date(Date.now() + 24 * 60 * 60 * 1000)
          : undefined,
    });
    res.status(201).json(painting);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/:id/bid", auth, async (req, res) => {
  try {
    const painting = await Painting.findById(req.params.id);
    if (!painting) return res.status(404).json({ message: "Not found" });
    if (painting.type !== "auction")
      return res.status(400).json({ message: "This painting is not an auction" });
    if (painting.status === "sold")
      return res.status(400).json({ message: "This painting is already sold" });
    if (painting.endsAt && painting.endsAt < new Date())
      return res.status(400).json({ message: "Auction has ended" });
    if (String(painting.owner) === req.user.id)
      return res.status(403).json({ message: "You cannot bid on your own painting" });

    const amount = Number(req.body.amount);
    const current = painting.bids.length
      ? painting.bids[painting.bids.length - 1].amount
      : painting.price;
    if (!amount || amount <= current)
      return res.status(400).json({ message: `Bid must be higher than ${current}` });

    const user = await User.findById(req.user.id);
    painting.bids.push({ user: user._id, name: user.name, amount });
    await painting.save();

    req.app.get("io").to(String(painting._id)).emit("bid", painting);
    res.json(painting);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/:id/accept", auth, async (req, res) => {
  try {
    const painting = await Painting.findById(req.params.id);
    if (!painting) return res.status(404).json({ message: "Not found" });
    if (String(painting.owner) !== req.user.id)
      return res.status(403).json({ message: "Only the artist can accept a bid" });
    if (painting.status === "sold")
      return res.status(400).json({ message: "Already sold" });
    if (!painting.bids.length)
      return res.status(400).json({ message: "No bids yet" });

    const top = painting.bids[painting.bids.length - 1];
    painting.status = "sold";
    painting.soldTo = top.user;
    painting.soldToName = top.name;
    painting.soldAmount = top.amount;
    await painting.save();

    req.app.get("io").to(String(painting._id)).emit("bid", painting);
    res.json(painting);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/:id/buy", auth, async (req, res) => {
  try {
    const painting = await Painting.findById(req.params.id);
    if (!painting) return res.status(404).json({ message: "Not found" });
    if (painting.type !== "buy")
      return res.status(400).json({ message: "This painting is an auction" });
    if (painting.status === "sold")
      return res.status(400).json({ message: "Already sold" });
    if (String(painting.owner) === req.user.id)
      return res.status(403).json({ message: "You cannot buy your own painting" });

    const user = await User.findById(req.user.id);
    painting.status = "sold";
    painting.soldTo = user._id;
    painting.soldToName = user.name;
    painting.soldAmount = painting.price;
    await painting.save();

    req.app.get("io").to(String(painting._id)).emit("bid", painting);
    res.json(painting);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/:id/pay", auth, async (req, res) => {
  try {
    const painting = await Painting.findById(req.params.id);
    if (!painting) return res.status(404).json({ message: "Not found" });
    if (painting.status !== "sold")
      return res.status(400).json({ message: "Painting is not sold yet" });
    if (String(painting.soldTo) !== req.user.id)
      return res.status(403).json({ message: "Only the winning buyer can pay" });
    if (painting.paymentStatus === "paid")
      return res.status(400).json({ message: "Already paid" });

    painting.paymentStatus = "paid";
    painting.paidAt = new Date();
    await painting.save();

    req.app.get("io").to(String(painting._id)).emit("bid", painting);
    res.json(painting);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete("/:id", auth, async (req, res) => {
  const painting = await Painting.findById(req.params.id);
  if (!painting) return res.status(404).json({ message: "Not found" });
  if (String(painting.owner) !== req.user.id)
    return res.status(403).json({ message: "Not your painting" });
  await painting.deleteOne();
  res.json({ message: "Deleted" });
});

export default router;