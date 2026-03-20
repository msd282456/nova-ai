const express = require('express');
const router = express.Router();
const fetch = globalThis.fetch || require('node-fetch');

// GET /api/weather/city?name=X
router.get('/city', async (req, res) => {
  const city = req.query.name;
  if (!city) {
    return res.status(400).json({ error: "Missing city name" });
  }

  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) {
    console.error("Missing WEATHER_API_KEY in environment.");
    return res.status(500).json({ error: "Missing API Key" });
  }

  try {
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}`);
    
    if (!response.ok) {
      if (response.status === 404) return res.status(404).json({ error: `City ${city} not found.` });
      throw new Error(`OpenWeather API returned status: ${response.status}`);
    }
    
    const data = await response.json();
    return res.json({ 
      city: data.name,
      temperature: data.main.temp,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      wind: data.wind.speed
    });
  } catch (error) {
    console.error("City Weather API Error:", error);
    return res.status(500).json({ error: "Failed to fetch city weather." });
  }
});

// POST /api/weather/location
router.post('/location', async (req, res) => {
  const { lat, lon } = req.body;
  if (!lat || !lon) {
    return res.status(400).json({ error: "Missing lat/lon coordinates" });
  }

  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) {
    console.error("Missing WEATHER_API_KEY in environment.");
    return res.status(500).json({ error: "Missing API Key" });
  }

  try {
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
    
    if (!response.ok) {
      throw new Error(`OpenWeather API returned status: ${response.status}`);
    }
    
    const data = await response.json();
    return res.json({ 
      city: data.name,
      temperature: data.main.temp,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      wind: data.wind.speed
    });
  } catch (error) {
    console.error("Location Weather API Error:", error);
    return res.status(500).json({ error: "Failed to fetch location weather." });
  }
});

module.exports = router;
