const fetch = globalThis.fetch || require('node-fetch');

async function getCoordinatesAndTimezone(city) {
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    const data = await res.json();
    if (!data.results || data.results.length === 0) return null;
    return {
      lat: data.results[0].latitude,
      lon: data.results[0].longitude,
      timezone: data.results[0].timezone,
      name: data.results[0].name
    };
  } catch (e) {
    return null;
  }
}

async function getWeather(city) {
  const geo = await getCoordinatesAndTimezone(city);
  if (!geo) return `I couldn't find weather data for ${city}.`;

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}&current_weather=true`);
    const data = await res.json();
    if (!data.current_weather) return `Weather data unavailable for ${geo.name}.`;
    
    // Convert to nice values
    const temp = Math.round(data.current_weather.temperature);
    const wind = Math.round(data.current_weather.windspeed);
    
    // Very simple localized feeling text based on windspeed
    let windText = "light winds";
    if (wind > 30) windText = "strong winds";
    else if (wind > 15) windText = "moderate winds";

    return `The current temperature in ${geo.name} is ${temp}°C with ${windText}.`;
  } catch (error) {
    return `Error fetching weather for ${city}.`;
  }
}

async function getTime(city) {
  const geo = await getCoordinatesAndTimezone(city);
  if (!geo || !geo.timezone) return `I couldn't find timezone data for ${city}.`;

  try {
    const timeFormatter = new Intl.DateTimeFormat('en-US', {
      timeZone: geo.timezone,
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    const formattedTime = timeFormatter.format(new Date());
    return `The current time in ${geo.name} is ${formattedTime}.`;
  } catch (error) {
    return `Error fetching time for ${city}.`;
  }
}

function extractCity(message, triggerWords) {
  const lower = message.toLowerCase();
  const words = lower.split(" ");
  
  let triggerIndex = -1;
  for (let word of triggerWords) {
    const idx = words.indexOf(word);
    if (idx !== -1) {
      triggerIndex = idx;
      break;
    }
  }

  if (triggerIndex !== -1 && triggerIndex < words.length - 1) {
    let start = triggerIndex + 1;
    if (["in", "for", "of", "at"].includes(words[start])) {
      start++;
    }
    const city = words.slice(start).join(" ").trim();
    if (city.length > 0) {
      // Clean trailing punctuation
      return city.replace(/[.?!]+$/, '');
    }
  }
  return null; // Used to be London fallback
}

async function detectIntent(message) {
  const lowerMsg = message.toLowerCase();
  
  if (lowerMsg.includes("weather") || lowerMsg.includes("temperature")) {
    const city = extractCity(message, ["weather", "temperature"]);
    return await getWeather(city);
  }
  
  if (lowerMsg.includes("time") || lowerMsg.includes("current time") || lowerMsg.includes("time in")) {
    const city = extractCity(message, ["time"]);
    return await getTime(city);
  }
  
  return null;
}

module.exports = { detectIntent, getWeather, getTime };
