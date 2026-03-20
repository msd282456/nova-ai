import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUI } from '../context/UIContext';
import { useChat } from '../context/ChatContext';

const SummaryModal = () => {
  const { summaryModal, closeSummaryModal } = useUI();
  const { isOpen, isLoading, data, error } = summaryModal;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={e => e.target === e.currentTarget && closeSummaryModal()}
        >
          <motion.div
            className="modal-card"
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            <button className="modal-close" onClick={closeSummaryModal}>✕</button>

            {isLoading ? (
              <div className="modal-loading">
                <div className="spinner" />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Generating your intelligent summary...
                </p>
              </div>
            ) : error ? (
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <div className="modal-icon">⚠️</div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{error}</p>
              </div>
            ) : data ? (
              <>
                <div className="modal-icon">✦</div>
                <h2 className="modal-title">{data.title}</h2>
                <p className="modal-subtitle">AI-Generated Summary</p>
                <hr className="modal-divider" />
                <p className="modal-summary-text">{data.summary}</p>
                <div className="modal-meta">
                  <span className="modal-meta-chip">📅 Today</span>
                  <span className="modal-meta-chip">🤖 Powered by Groq AI</span>
                </div>
              </>
            ) : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SummaryModal;
