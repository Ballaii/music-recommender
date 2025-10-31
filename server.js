import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));

// 🎶 Hasonló előadók lekérése
app.get("/api/recommend", async (req, res) => {
  try {
    const { artist } = req.query;
    if (!artist) return res.status(400).json({ error: "Artist parameter required" });

    const apiKey = process.env.LASTFM_API_KEY;
    const response = await axios.get("https://ws.audioscrobbler.com/2.0/", {
      params: {
        method: "artist.getsimilar",
        artist,
        api_key: apiKey,
        format: "json",
        limit: 8,
      },
    });

    res.json(response.data);
  } catch (err) {
    console.error("Last.fm error:", err.message);
    res.status(500).json({ error: "Failed to fetch recommendations" });
  }
});

// 👤 Előadó részletes adatai
app.get("/api/artistinfo", async (req, res) => {
  try {
    const { artist } = req.query;
    const apiKey = process.env.LASTFM_API_KEY;
    const response = await axios.get("https://ws.audioscrobbler.com/2.0/", {
      params: {
        method: "artist.getinfo",
        artist,
        api_key: apiKey,
        format: "json",
      },
    });
    res.json(response.data);
  } catch (err) {
    console.error("Artist info error:", err.message);
    res.status(500).json({ error: "Failed to fetch artist info" });
  }
});

app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
