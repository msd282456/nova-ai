module.exports = {
  PORT: process.env.PORT || 8888,
  AI_MODEL: 'llama-3.3-70b-versatile',
  AI_MAX_TOKENS: 1500,
  AI_TEMPERATURE: 0.7,
  SUMMARY_MAX_TOKENS: 300,
  SUMMARY_TEMPERATURE: 0.4,
  HISTORY_WINDOW: 10,   // number of past messages sent as context
  TOAST_TTL: 3500,      // ms before auto-dismiss
};
