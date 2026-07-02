"use strict";

require("dotenv").config();
const path = require("path");
const express = require("express");
const multer = require("multer");

const { generateContentIdeas } = require("./src/contentIdeas");
const { generateHashtags } = require("./src/hashtags");
const { postToInstagram, postToFacebook, SocialPostError } = require("./src/socialPost");

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_BASE_URL = process.env.PUBLIC_BASE_URL || `http://localhost:${PORT}`;

const uploadDir = path.join(__dirname, "..", "uploads");
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Nur Bilddateien sind erlaubt."));
    }
    cb(null, true);
  },
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));
app.use("/uploads", express.static(uploadDir));

app.post("/api/upload", upload.single("photo"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Keine Datei erhalten." });
  const imageUrl = `${PUBLIC_BASE_URL}/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

app.post("/api/generate", (req, res) => {
  try {
    const { ownTeam, oppTeam, ownScore, oppScore, competition, highlight } = req.body;
    const content = generateContentIdeas({ ownTeam, oppTeam, ownScore, oppScore, competition, highlight });
    const hashtags = generateHashtags({ ownScore, oppScore, competition });
    res.json({ ...content, hashtags });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/post/instagram", async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;
    const result = await postToInstagram({ imageUrl, caption });
    res.json(result);
  } catch (err) {
    const status = err instanceof SocialPostError ? 400 : 500;
    res.status(status).json({ error: err.message });
  }
});

app.post("/api/post/facebook", async (req, res) => {
  try {
    const { imageUrl, caption } = req.body;
    const result = await postToFacebook({ imageUrl, caption });
    res.json(result);
  } catch (err) {
    const status = err instanceof SocialPostError ? 400 : 500;
    res.status(status).json({ error: err.message });
  }
});

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || "Unbekannter Fehler" });
});

app.listen(PORT, () => {
  console.log(`TSV Schornbach Social Media Studio läuft auf http://localhost:${PORT}`);
});
