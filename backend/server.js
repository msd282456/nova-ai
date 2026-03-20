require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');

const connectDB = require('./config/db');
const { PORT } = require('./config/constants');
const errorHandler = require('./middleware/errorHandler');

const aiRoutes      = require('./routes/ai');
const weatherRoutes = require('./routes/weather');
const chatRoutes    = require('./routes/chatRoutes');
const folderRoutes  = require('./routes/folderRoutes');

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Health check ──────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// ── API Routes ────────────────────────────────────────────────
app.use('/api/ai',      aiRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/chat',    chatRoutes);
app.use('/api/folder',  folderRoutes);

// ── 404 Catch ─────────────────────────────────────────────────
app.use((_, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// ── Central Error Handler ─────────────────────────────────────
app.use(errorHandler);

// ── Startup ───────────────────────────────────────────────────
connectDB().then(() => {
  http.createServer(app).listen(PORT, () => {
    console.log(`🚀 Nova API running on http://localhost:${PORT}`);
  });
});
