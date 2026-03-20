const express = require('express');
const router = express.Router();
const weatherService = require('../services/weatherService');

// POST /api/weather/location
router.post('/location', async (req, res) => {
  const { lat, lon } = req.body;
  if (!lat || !lon) return res.status(400).json({ error: "Missing coordinates" });
  try {
    console.log(`Weather Route Hit: Location (${lat}, ${lon})`);
    const data = await weatherService.getWeatherByLocation(lat, lon);
    res.json(data);
  } catch (error) {
    console.error("Location Weather Route Error:", error);
    res.status(500).json({ error: "Failed to fetch location weather." });
  }
});

// GET /api/weather/city?name=hyderabad
router.get('/city', async (req, res) => {
  const city = req.query.name;
  if (!city) return res.status(400).json({ error: "Missing city name" });
  try {
    console.log(`Weather Route Hit: City (${city})`);
    const data = await weatherService.getWeatherByCity(city);
    res.json(data);
  } catch (error) {
    console.error("City Weather Route Error:", error);
    res.status(500).json({ error: "Failed to fetch city weather." });
  }
});

module.exports = router;
