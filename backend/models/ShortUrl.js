const mongoose = require("mongoose");

const clickSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  referrer: { type: String, default: "direct" },
  location: { type: String, default: "unknown" }    
});

const shortUrlSchema = new mongoose.Schema({
  originalUrl: { type: String, required: true },
  shortcode: { type: String, unique: true, required: true },
  createdAt: { type: Date, default: Date.now },
  expiryAt: { type: Date, required: true },
  clicks: [clickSchema]
});

module.exports = mongoose.model("ShortUrl", shortUrlSchema);
