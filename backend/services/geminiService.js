const Groq = require('groq-sdk');
const { AI_MODEL, AI_MAX_TOKENS, AI_TEMPERATURE, SUMMARY_MAX_TOKENS, SUMMARY_TEMPERATURE, HISTORY_WINDOW } = require('../config/constants');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const DEFAULT_SYSTEM = `You are Nova — a friendly, intelligent, futuristic voice assistant.
Speak in short, confident, helpful sentences.
Never hallucinate location data. Only reference weather when real API data is provided.`;

// In-memory global history for non-context requests
let globalHistory = [{ role: 'system', content: DEFAULT_SYSTEM }];

// ── Standard (non-streaming) AI response ──────────────────────
async function generateAIResponse(message, liveData = null, history = null, persona = null) {
  const systemMsg = { role: 'system', content: persona || DEFAULT_SYSTEM };

  let messages;
  if (history && Array.isArray(history)) {
    messages = [systemMsg, ...history.slice(-HISTORY_WINDOW), { role: 'user', content: message }];
  } else {
    globalHistory.push({ role: 'user', content: message });
    const recent = globalHistory.slice(1).slice(-HISTORY_WINDOW);
    messages = [systemMsg, ...recent];
  }

  if (liveData) {
    messages.push({ role: 'system', content: `Live data:\n${liveData}\nAnswer using this data naturally.` });
  }

  const completion = await groq.chat.completions.create({
    messages,
    model: AI_MODEL,
    temperature: AI_TEMPERATURE,
    max_tokens: AI_MAX_TOKENS,
  });

  const reply = completion.choices[0].message.content;

  if (!history) {
    globalHistory.push({ role: 'assistant', content: reply });
    if (globalHistory.length > 21) {
      globalHistory = [globalHistory[0], ...globalHistory.slice(-20)];
    }
  }

  return reply;
}

// ── Streaming AI response (SSE) ────────────────────────────────
async function generateAIStream(message, history = null, persona = null) {
  const systemMsg = { role: 'system', content: persona || DEFAULT_SYSTEM };
  const messages = history && Array.isArray(history)
    ? [systemMsg, ...history.slice(-HISTORY_WINDOW), { role: 'user', content: message }]
    : [systemMsg, { role: 'user', content: message }];

  return groq.chat.completions.create({
    messages,
    model: AI_MODEL,
    temperature: AI_TEMPERATURE,
    max_tokens: AI_MAX_TOKENS,
    stream: true,
  });
}

// ── AI-powered chat summary ────────────────────────────────────
async function generateAISummary(messages) {
  const chatText = messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const prompt = `Analyze this conversation and return ONLY valid JSON: { "title": "3-word title", "summary": "2-3 sentence summary" }`;

  const completion = await groq.chat.completions.create({
    messages: [
      { role: 'system', content: prompt },
      { role: 'user', content: chatText },
    ],
    model: AI_MODEL,
    temperature: SUMMARY_TEMPERATURE,
    max_tokens: SUMMARY_MAX_TOKENS,
    response_format: { type: 'json_object' },
  });

  return JSON.parse(completion.choices[0].message.content);
}

module.exports = { generateAIResponse, generateAIStream, generateAISummary };