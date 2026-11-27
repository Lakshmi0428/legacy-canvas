import mongoose from "mongoose";
import dotenv from "dotenv";
import Painting from "./models/Painting.js";

dotenv.config();

const data = [
  { title: "Monsoon Reverie", artist: "Aarav Mehta", style: "Abstract", price: 12000, type: "buy" },
  { title: "Golden Ghats", artist: "Meera Iyer", style: "Landscape", price: 24000, type: "auction" },
  { title: "Quiet Lotus", artist: "Sana Qureshi", style: "Floral", price: 6500, type: "buy" },
  { title: "City After Rain", artist: "Daniel Ortiz", style: "Urban", price: 31000, type: "auction" },
  { title: "Saffron Dawn", artist: "Meera Iyer", style: "Landscape", price: 18000, type: "buy" },
  { title: "Echoes of Indigo", artist: "Aarav Mehta", style: "Abstract", price: 42000, type: "auction" },
  { title: "Sparrow Season", artist: "Liu Wen", style: "Wildlife", price: 9000, type: "buy" },
  { title: "Marble Hours", artist: "Liu Wen", style: "Abstract", price: 27500, type: "auction" },
];

await mongoose.connect(process.env.MONGO_URI);
await Painting.deleteMany({});
await Painting.insertMany(data);
console.log("Added", data.length, "paintings");
process.exit();