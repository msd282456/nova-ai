const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

// Session creation — support both URL forms
router.post('/create', chatController.createSession);
router.post('/create-session', chatController.createSession);

// Session listing — support both URL forms
router.get('/all', chatController.getAllSessions);
router.get('/sessions', chatController.getAllSessions);

// Messages
router.post('/message', chatController.addMessage);

// Summary
router.post('/summarize/:chatId', chatController.summarizeSession);

// Advanced features
router.delete('/:chatId', chatController.deleteSession);
router.patch('/pin/:chatId', chatController.pinSession);
router.patch('/favourite/:chatId', chatController.favouriteSession);
router.patch('/move/:chatId', chatController.moveToFolder);

  // Rename
router.patch('/rename/:chatId', chatController.renameSession);

// Must be last — catches /:id
router.get('/:id', chatController.getSessionById);

module.exports = router;
