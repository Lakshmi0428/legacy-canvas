import mongoose from "mongoose";

const paintingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    artist: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    style: { type: String, default: "Abstract" },
    price: { type: Number, required: true },
    type: { type: String, enum: ["buy", "auction"], default: "buy" },
    imageUrl: { type: String, default: "" },
    endsAt: { type: Date },
    status: { type: String, enum: ["open", "sold"], default: "open" },
    soldTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    soldToName: String,
    soldAmount: Number,
    paymentStatus: { type: String, enum: ["pending", "paid"], default: "pending" },
    paidAt: Date,
    bids: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        name: String,
        amount: Number,
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Painting || mongoose.model("Painting", paintingSchema);