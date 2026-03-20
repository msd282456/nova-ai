import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const shortcuts = [
  { keys: ['Enter'], desc: 'Send message' },
  { keys: ['Shift', 'Enter'], desc: 'New line in input' },
  { keys: ['Ctrl', 'N'], desc: 'New chat' },
  { keys: ['Ctrl', '/'], desc: 'Focus input' },
  { keys: ['Ctrl', 'K'], desc: 'Search chats' },
  { keys: ['Esc'], desc: 'Close modal / blur input' },
  { keys: ['?'], desc: 'Show keyboard shortcuts' },
  { keys: ['Ctrl', 'E'], desc: 'Export current chat' },
  { keys: ['Ctrl', 'D'], desc: 'Toggle dark/light mode' },
];

const KeyboardShortcuts = ({ isOpen, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          className="modal-card"
          initial={{ opacity: 0, scale: 0.93, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          style={{ maxWidth: 480 }}
        >
          <button className="modal-close" onClick={onClose}>✕</button>
          <div className="modal-icon">⌨️</div>
          <h2 className="modal-title">Keyboard Shortcuts</h2>
          <p className="modal-subtitle">Speed up your workflow</p>
          <div className="shortcuts-list">
            {shortcuts.map((s, i) => (
              <div key={i} className="shortcut-row">
                <span className="shortcut-desc">{s.desc}</span>
                <div className="shortcut-keys">
                  {s.keys.map((k, j) => (
                    <React.Fragment key={j}>
                      <kbd className="kbd">{k}</kbd>
                      {j < s.keys.length - 1 && <span className="kbd-plus">+</span>}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default KeyboardShortcuts;
