import API from '../config/api';

/**
 * Detect weather-related words in a message.
 */
const WEATHER_WORDS = ['weather', 'temperature', 'rain', 'forecast', 'climate', 'hot', 'cold'];
const LOCATION_WORDS = ['exact location', 'my location', 'weather here', 'current weather'];

export const isWeatherQuery = (text) =>
  WEATHER_WORDS.some(w => text.toLowerCase().includes(w));

export const isLocationQuery = (text) =>
  LOCATION_WORDS.some(w => text.toLowerCase().includes(w));

/**
 * Get the user's GPS coordinates from the browser.
 */
const getCoordinates = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) reject(new Error('Geolocation not supported'));
    navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
  });

/**
 * Full message processing pipeline:
 * 1. GPS weather intent → /api/weather/location
 * 2. City weather intent → /api/weather/city
 * 3. Fallback → /api/ai/chat
 */
export const processUserMessage = async (message, history = [], persona = null) => {
  const lower = message.toLowerCase();

  if (isWeatherQuery(lower)) {
    if (isLocationQuery(lower)) {
      try {
        const pos = await getCoordinates();
        const res = await fetch(API.WEATHER_LOCATION, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        });
        if (!res.ok) throw new Error();
        const d = await res.json();
        const data = d.data || d;
        return { reply: `Right now at your location (${data.city}), it is ${Math.round(data.temperature)}°C with ${data.description}.` };
      } catch {
        return { reply: "I couldn't access your location. Please allow location access in your browser." };
      }
    }

    const cityMatch = lower.match(/in ([a-zA-Z\s]+)/);
    if (cityMatch) {
      const city = cityMatch[1].trim();
      try {
        const res = await fetch(API.WEATHER_CITY(city));
        if (!res.ok) throw new Error();
        const d = await res.json();
        const data = d.data || d;
        return { reply: `The weather in ${data.city} is ${Math.round(data.temperature)}°C with ${data.description}.` };
      } catch {
        return { reply: `I couldn't find the weather for ${city}.` };
      }
    }

    return { reply: "For which city would you like weather info? Or say 'weather at my exact location'." };
  }

  // Fallback: generic AI
  return sendToAI(message, history, persona);
};

/**
 * Send a message to the AI chat endpoint.
 */
export const sendToAI = async (message, history = [], persona = null) => {
  try {
    const res = await fetch(API.AI_CHAT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, persona }),
    });
    if (!res.ok) throw new Error();
    const d = await res.json();
    return { reply: d.reply || d.data?.reply || 'No response.' };
  } catch {
    return { reply: 'I encountered an issue. Please try again.' };
  }
};
