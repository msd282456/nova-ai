import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { motion, AnimatePresence } from 'framer-motion';
import React, { useState } from 'react';

const bubbleVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 260, damping: 22 } }
};

// Detect and parse code blocks in text
const parseContent = (text) => {
  const parts = [];
  const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'code', lang: match[1] || 'text', content: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }
  return parts.length ? parts : [{ type: 'text', content: text }];
};

// Bold, italic, inline code
const renderText = (text) => {
  return text.split('\n').map((line, i) => {
    const boldItalic = line
      .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:rgba(139,92,246,0.15);padding:1px 5px;border-radius:4px;font-size:0.85em;font-family:monospace">$1</code>');
    return (
      <span key={i}>
        <span dangerouslySetInnerHTML={{ __html: boldItalic }} />
        {i < text.split('\n').length - 1 && <br />}
      </span>
    );
  });
};

const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className="copy-btn" onClick={handleCopy} title="Copy">
      {copied ? '✓' : '⎘'}
    </button>
  );
};

const Reactions = ({ messageId, onReact, reaction }) => (
  <div className="message-reactions">
    <button className={`reaction-btn ${reaction === '👍' ? 'active' : ''}`} onClick={() => onReact(messageId, '👍')}>👍</button>
    <button className={`reaction-btn ${reaction === '👎' ? 'active' : ''}`} onClick={() => onReact(messageId, '👎')}>👎</button>
  </div>
);

const MessageBubble = ({ message, speakingMessageId, onReact, reactions }) => {
  const isUser = message.role === 'user';
  const isThinking = message.isThinking;
  const isSpeaking = speakingMessageId === message.id;
  const reaction = reactions?.[message.id];

  const ts = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  const parts = (!isThinking && message.content) ? parseContent(message.content) : [];

  return (
    <motion.div
      className={`message-bubble-row ${isUser ? 'user' : 'ai'}`}
      variants={bubbleVariants}
      initial="hidden"
      animate="show"
      layout
    >
      {!isUser && (
        <div className={`avatar ai ${isSpeaking ? 'speaking' : ''}`}>🤖</div>
      )}

      <div className={`bubble ${isUser ? 'user' : 'ai'}`}>
        {isThinking ? (
          <div className="typing-dots"><span /><span /><span /></div>
        ) : (
          <>
            <div className="bubble-content">
              {parts.map((part, i) =>
                part.type === 'code' ? (
                  <div key={i} className="code-block-wrap">
                    <div className="code-block-header">
                      <span className="code-lang">{part.lang}</span>
                      <CopyButton text={part.content} />
                    </div>
                    <SyntaxHighlighter
                      language={part.lang}
                      style={oneDark}
                      customStyle={{ margin: 0, borderRadius: '0 0 8px 8px', fontSize: '0.82rem', background: 'rgba(0,0,0,0.5)' }}
                      wrapLongLines
                    >
                      {part.content}
                    </SyntaxHighlighter>
                  </div>
                ) : (
                  <p key={i} className="bubble-text">{renderText(part.content)}</p>
                )
              )}
            </div>
            <div className="bubble-footer">
              {ts && <span className="bubble-timestamp">{ts}</span>}
              {!isUser && (
                <div className="bubble-actions">
                  <CopyButton text={message.content} />
                  <Reactions messageId={message.id} onReact={onReact} reaction={reaction} />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
