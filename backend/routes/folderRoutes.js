const express = require('express');
const router = express.Router();
const folderController = require('../controllers/folderController');

router.post('/create', folderController.createFolder);
router.get('/all', folderController.getAllFolders);
router.patch('/add-chat', folderController.addChatToFolder);
router.delete('/:id', folderController.deleteFolder);

module.exports = router;
