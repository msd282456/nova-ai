const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role:      { type: String, enum: ['user', 'assistant'], required: true },
  content:   { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const chatSessionSchema = new mongoose.Schema(
  {
    title:       { type: String, default: 'New Chat', trim: true },
    summary:     { type: String, default: '' },
    messages:    [messageSchema],
    isPinned:    { type: Boolean, default: false },
    isFavourite: { type: Boolean, default: false },
    folderId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null },
  },
  { timestamps: true }   // adds createdAt + updatedAt automatically
);

// Index for faster sorting
chatSessionSchema.index({ createdAt: -1 });
chatSessionSchema.index({ isPinned: 1, isFavourite: 1 });

module.exports = mongoose.model('ChatSession', chatSessionSchema);
