const fetch = globalThis.fetch || require('node-fetch');

const getWeatherByLocation = async (lat, lon) => {
  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) throw new Error("Missing API Key");

  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("OpenWeather API Error");

  const data = await response.json();
  return {
    city: data.name,
    temperature: data.main.temp,
    description: data.weather[0].description
  };
};

const getWeatherByCity = async (city) => {
  const apiKey = process.env.WEATHER_API_KEY;
  if (!apiKey) throw new Error("Missing API Key");

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("OpenWeather API Error");

  const data = await response.json();
  return {
    city: data.name,
    temperature: data.main.temp,
    description: data.weather[0].description
  };
};

module.exports = { getWeatherByLocation, getWeatherByCity };
