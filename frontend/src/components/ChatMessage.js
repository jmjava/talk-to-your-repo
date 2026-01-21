import React from 'react';
import './ChatMessage.css';

function ChatMessage({ message }) {
  const isUser = message.sender === 'user';
  const isError = message.isError;

  return (
    <div className={`chat-message ${isUser ? 'user-message' : 'assistant-message'} ${isError ? 'error-message' : ''}`}>
      <div className="message-content">
        <div className="message-sender">{isUser ? 'You' : 'Assistant'}</div>
        <div className="message-text">{message.text}</div>
        {message.timestamp && (
          <div className="message-timestamp">
            {new Date(message.timestamp).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatMessage;
