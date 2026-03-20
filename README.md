<div align="center">

# 🤖 Nova AI — Voice Intelligence Assistant

### A premium, ChatGPT-level voice AI assistant built with the MERN stack.
### Real-time streaming · Wake-word activation · Multi-chat management · Folder organisation

[![Node](https://img.shields.io/badge/Node.js-22-green?logo=node.js)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-green?logo=mongodb)](https://mongodb.com)
[![Groq](https://img.shields.io/badge/Groq-LLaMA_3.3-orange)](https://groq.com)

</div>

---

## ✨ Features

| Category | Feature |
|----------|---------|
| 🎙️ **Voice** | Custom wake word ("Maha"), speech-to-text, TTS with speed control |
| ⚡ **AI** | Streaming responses via SSE, conversation memory, AI personas |
| 📋 **Chat Mgmt** | Multi-chat, folders, pin, favourite, rename, delete, search |
| 🌤️ **Weather** | Real-time weather via GPS or city name using OpenWeatherMap |
| 🎨 **UI/UX** | Dark/light theme, glassmorphism, code highlighting, reactions |
| ⌨️ **Shortcuts** | `Ctrl+N` new chat · `Ctrl+/` focus input · `?` keyboard help |
| 📊 **Summary** | AI-powered chat summarization updates sidebar title |
| 📡 **Offline** | Offline banner detection, graceful error states |
| ⇩ **Export** | Export any chat as `.txt` file |

---

## 🛠️ Tech Stack

**Backend**
- Node.js + Express 5
- MongoDB + Mongoose 9 (with indexes for perf)
- Groq SDK — LLaMA 3.3 70B (chat + streaming + summarization)
- OpenWeatherMap API (weather intents)
- SSE (Server-Sent Events) for streaming

**Frontend**
- React 19 + Vite
- Framer Motion (animations)
- react-syntax-highlighter (code blocks)
- Web Speech API (voice recognition + TTS)
- Vanilla CSS (glassmorphism theme system)

---

## 📁 Project Structure

```
voice-ai/
├── backend/
│   ├── config/
│   │   ├── db.js            # MongoDB connection
│   │   └── constants.js     # AI model, token limits, env config
│   ├── controllers/
│   │   ├── chatController.js
│   │   └── folderController.js
│   ├── middleware/
│   │   ├── errorHandler.js  # Central Express error handler
│   │   └── validate.js      # Reusable input validators
│   ├── models/
│   │   ├── ChatSession.js   # Chat + messages schema
│   │   └── Folder.js
│   ├── routes/
│   │   ├── ai.js            # /api/ai/chat, /api/ai/stream
│   │   ├── chatRoutes.js
│   │   ├── folderRoutes.js
│   │   └── weather.js
│   ├── services/
│   │   ├── geminiService.js # Groq: chat, stream, summarize
│   │   ├── intentService.js # Weather intent detection
│   │   └── weatherService.js
│   ├── utils/
│   │   └── apiResponse.js   # success() / error() helpers
│   ├── .env.example
│   └── server.js
│
└── frontend/
    └── src/
        ├── components/      # ChatWindow, Sidebar, VoiceDock...
        ├── config/
        │   └── api.js       # All API endpoints (single source)
        ├── context/         # Chat, UI, Voice, Settings contexts
        ├── hooks/
        │   └── useVoiceEngine.js  # Voice recognition + TTS hook
        ├── services/
        │   └── aiService.js # Frontend AI + weather service
        ├── App.jsx
        └── main.jsx
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Groq API Key — [console.groq.com](https://console.groq.com)
- OpenWeatherMap API Key — [openweathermap.org](https://openweathermap.org/api)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/nova-ai.git
cd nova-ai
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# → Fill in your API keys in .env
npm start
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) 🎉

---

## 🔑 Environment Variables

### `backend/.env`

```env
# MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/voice-ai

# AI
GROQ_API_KEY=your_groq_api_key_here

# Weather
WEATHER_API_KEY=your_openweathermap_api_key_here

# Server
PORT=8888
```

### `frontend/.env` (optional — for production deployment)

```env
VITE_API_URL=https://your-backend.railway.app/api
```

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chat/create` | Create new session |
| `GET`  | `/api/chat/all` | List sessions (no messages) |
| `GET`  | `/api/chat/:id` | Get session with messages |
| `POST` | `/api/chat/message` | Add message |
| `DELETE` | `/api/chat/:chatId` | Delete session |
| `PATCH` | `/api/chat/pin/:chatId` | Toggle pin |
| `PATCH` | `/api/chat/favourite/:chatId` | Toggle favourite |
| `PATCH` | `/api/chat/rename/:chatId` | Rename session |
| `PATCH` | `/api/chat/move/:chatId` | Move to folder |
| `POST` | `/api/chat/summarize/:chatId` | AI summarize |
| `POST` | `/api/ai/chat` | Standard AI chat |
| `POST` | `/api/ai/stream` | AI chat (SSE streaming) |
| `GET`  | `/api/weather/city?name=...` | City weather |
| `POST` | `/api/weather/location` | GPS weather |
| `POST` | `/api/folder/create` | Create folder |
| `GET`  | `/api/folder/all` | List folders |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Send message |
| `Shift + Enter` | New line in input |
| `Ctrl + N` | New chat |
| `Ctrl + /` | Focus input |
| `Ctrl + K` | Search chats |
| `Ctrl + B` | Toggle sidebar |
| `?` | Open shortcuts panel |
| `Esc` | Close modals |

---

## 📸 Screenshots

> _Add screenshots here after deployment_

| Welcome Screen | Chat with AI | Settings Panel |
|----------------|--------------|----------------|
| ![welcome](./screenshots/welcome.png) | ![chat](./screenshots/chat.png) | ![settings](./screenshots/settings.png) |

---

## 🔮 Future Improvements

- [ ] User authentication (JWT / NextAuth)
- [ ] Cloud deployment (Railway + Vercel)
- [ ] Conversation export as PDF / Markdown
- [ ] Multiple AI model support (GPT-4, Gemini, Claude)
- [ ] Mobile app (React Native)
- [ ] Voice language auto-detection
- [ ] Collaborative chats (multi-user)
- [ ] Plugin system for custom actions

---

## 👨‍💻 Author

Built with 💜 for [Hackathon Name] 2026.

> **Nova AI** — Because your assistant should be as smart as you are.

---

<div align="center">
<sub>Powered by Groq LLaMA 3.3 · Built with the MERN stack</sub>
</div>
