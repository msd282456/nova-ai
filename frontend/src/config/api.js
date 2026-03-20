// Central API configuration.
// In production, replace with your deployed backend URL via VITE_ env var.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8888/api';

export const API = {
  BASE,
  // Chat
  CHAT_ALL:       `${BASE}/chat/all`,
  CHAT_CREATE:    `${BASE}/chat/create`,
  CHAT_MESSAGE:   `${BASE}/chat/message`,
  CHAT_BY_ID:     (id) => `${BASE}/chat/${id}`,
  CHAT_DELETE:    (id) => `${BASE}/chat/${id}`,
  CHAT_PIN:       (id) => `${BASE}/chat/pin/${id}`,
  CHAT_FAVOURITE: (id) => `${BASE}/chat/favourite/${id}`,
  CHAT_MOVE:      (id) => `${BASE}/chat/move/${id}`,
  CHAT_RENAME:    (id) => `${BASE}/chat/rename/${id}`,
  CHAT_SUMMARIZE: (id) => `${BASE}/chat/summarize/${id}`,
  // Folders
  FOLDER_ALL:     `${BASE}/folder/all`,
  FOLDER_CREATE:  `${BASE}/folder/create`,
  FOLDER_ADD_CHAT:`${BASE}/folder/add-chat`,
  // AI
  AI_CHAT:        `${BASE}/ai/chat`,
  AI_STREAM:      `${BASE}/ai/stream`,
  // Weather
  WEATHER_CITY:   (city) => `${BASE}/weather/city?name=${encodeURIComponent(city)}`,
  WEATHER_LOCATION:`${BASE}/weather/location`,
};

export default API;
