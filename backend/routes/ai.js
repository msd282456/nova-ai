const express = require('express');
const router = express.Router();
const { generateAIResponse, generateAIStream } = require('../services/geminiService');
const { detectIntentAndFetch } = require('../services/intentService');
const fetch = globalThis.fetch || require('node-fetch');

// ── Standard Chat (non-streaming) ──────────────────────────────
router.post('/chat', async (req, res) => {
  try {
    const { message, history, persona } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const intentResult = detectIntentAndFetch(message);

    if (intentResult) {
      if (intentResult.intent === 'WEATHER_LOCATION_INTENT') {
        return res.json({ reply: "I need your exact coordinates from the browser to fetch live weather. Please click allow on location permissions!" });
      }
      if (intentResult.intent === 'WEATHER_CITY_INTENT') {
        const apiKey = process.env.WEATHER_API_KEY;
        if (!apiKey) return res.json({ reply: "Server missing weather API key." });
        try {
          const wRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(intentResult.city)}&units=metric&appid=${apiKey}`);
          if (!wRes.ok) return res.json({ reply: `I couldn't find weather for ${intentResult.city}.` });
          const data = await wRes.json();
          return res.json({ reply: `The current temperature in ${data.name} is ${Math.round(data.main.temp)}°C with ${data.weather[0].description}.` });
        } catch { return res.json({ reply: "Failed to fetch city weather right now." }); }
      }
    }

    const reply = await generateAIResponse(message, null, history, persona);
    res.json({ reply });
  } catch (error) {
    console.error("AI Route Error:", error);
    res.status(500).json({ error: "Failed to process chat." });
  }
});

// ── Streaming Chat ─────────────────────────────────────────────
router.post('/stream', async (req, res) => {
  try {
    const { message, history, persona } = req.body;
    if (!message) return res.status(400).json({ error: "Message required" });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.flushHeaders();

    // Check weather intents first (no streaming needed)
    const intentResult = detectIntentAndFetch(message);
    if (intentResult?.intent === 'WEATHER_CITY_INTENT') {
      const apiKey = process.env.WEATHER_API_KEY;
      if (apiKey) {
        try {
          const wRes = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(intentResult.city)}&units=metric&appid=${apiKey}`);
          if (wRes.ok) {
            const data = await wRes.json();
            const reply = `The current temperature in ${data.name} is ${Math.round(data.main.temp)}°C with ${data.weather[0].description}.`;
            res.write(`data: ${JSON.stringify({ token: reply, done: false })}\n\n`);
            res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
            return res.end();
          }
        } catch { }
      }
    }

    const stream = await generateAIStream(message, history, persona);

    let fullReply = '';
    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content || '';
      if (token) {
        fullReply += token;
        res.write(`data: ${JSON.stringify({ token, done: false })}\n\n`);
      }
    }
    res.write(`data: ${JSON.stringify({ done: true, full: fullReply })}\n\n`);
    res.end();
  } catch (error) {
    console.error("Stream Error:", error);
    res.write(`data: ${JSON.stringify({ error: "Stream failed", done: true })}\n\n`);
    res.end();
  }
});

module.exports = router;
