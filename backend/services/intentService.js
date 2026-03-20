const WEATHER_KEYWORDS = ['weather', 'temperature', 'rain', 'forecast', 'climate', 'hot', 'cold'];
const LOCATION_KEYWORDS = ['exact location', 'my location', 'weather here', 'current weather'];
const CITY_REGEX = /in ([a-zA-Z\s]+)/;

function detectIntentAndFetch(message) {
  const lower = message.toLowerCase();
  const isWeather = WEATHER_KEYWORDS.some(k => lower.includes(k));
  if (!isWeather) return null;

  if (LOCATION_KEYWORDS.some(k => lower.includes(k))) {
    return { intent: 'WEATHER_LOCATION_INTENT' };
  }

  const cityMatch = lower.match(CITY_REGEX);
  if (cityMatch) {
    return { intent: 'WEATHER_CITY_INTENT', city: cityMatch[1].trim() };
  }

  return { intent: 'WEATHER_MISSING_CITY_INTENT', reply: 'For which city do you want to know the weather?' };
}

module.exports = { detectIntentAndFetch };
