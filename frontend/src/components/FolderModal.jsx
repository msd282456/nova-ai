import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChat } from '../context/ChatContext';
import { useUI } from '../context/UIContext';

const FolderModal = () => {
  const { handleCreateFolder } = useChat();
  const { folderModalOpen, setFolderModalOpen } = useUI();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const ok = await handleCreateFolder(name.trim());
    setLoading(false);
    if (ok) {
      setName('');
      setFolderModalOpen(false);
    }
  };

  const handleClose = () => {
    setFolderModalOpen(false);
    setName('');
  };

  return (
    <AnimatePresence>
      {folderModalOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={e => e.target === e.currentTarget && handleClose()}
        >
          <motion.div
            className="modal-card"
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            style={{ maxWidth: 380 }}
          >
            <button className="modal-close" onClick={handleClose}>✕</button>
            <div className="modal-icon">📁</div>
            <h2 className="modal-title" style={{ fontSize: '1.1rem' }}>New Folder</h2>
            <p className="modal-subtitle">Organise your chats into folders</p>
            
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                className="folder-modal-input"
                placeholder="Folder name..."
                value={name}
                onChange={e => setName(e.target.value)}
                autoFocus
              />
              <div className="folder-modal-actions">
                <button type="button" className="btn-ghost" onClick={handleClose}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={loading || !name.trim()}>
                  {loading ? 'Creating...' : 'Create Folder'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FolderModal;
