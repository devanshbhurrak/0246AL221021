const express = require("express");
const router = express.Router();
const ShortUrl = require("../models/ShortUrl");
const generateUniqueShortcode = require("../utils/generateShortcode");

// Create a short URL
router.post("/", async (req, res) => {
  try {
    const { url, validity, shortcode } = req.body;

    if (!url) return res.status(400).json({ error: "URL is required" });

    let code = shortcode || generateUniqueShortcode();

    if (shortcode) {
      const exists = await ShortUrl.findOne({ shortcode });
      if (exists) code = generateUniqueShortcode();
    }

    const expiryMinutes = validity || 30;
    const expiryDate = new Date(Date.now() + expiryMinutes * 60000);

    const newShortUrl = new ShortUrl({
      originalUrl: url,
      shortcode: code,
      expiryAt: expiryDate,
    });

    await newShortUrl.save();

    return res.status(201).json({
      shortlink: `http://localhost:5000/shorturls/${code}`,
      expiry: expiryDate,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Redirect to original URL and track clicks
router.get("/:shortcode", async (req, res) => {
  try {
    const { shortcode } = req.params;
    const shortUrl = await ShortUrl.findOne({ shortcode });

    if (!shortUrl) return res.status(404).send("Shortcode not found");

    if (shortUrl.expiryAt < new Date()) {
      return res.status(410).send("Link expired");
    }

    // Track click
    shortUrl.clicks.push({ referrer: req.get("Referrer") || "direct", timestamp: new Date() });
    await shortUrl.save();

    return res.redirect(shortUrl.originalUrl);
  } catch (err) {
    return res.status(500).send("Server error");
  }
});

// Get all URLs
router.get("/all", async (req, res) => {
  try {
    const urls = await ShortUrl.find().sort({ createdAt: -1 });
    const formatted = urls.map(u => ({
      originalUrl: u.originalUrl,
      shortUrl: `http://localhost:5000/shorturls/${u.shortcode}`,
      expiry: u.expiryAt,
      shortcode: u.shortcode
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
