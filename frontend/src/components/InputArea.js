import React, { useState } from 'react';
import './InputArea.css';

function InputArea({ onSendMessage, disabled }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form className="input-area" onSubmit={handleSubmit}>
      <textarea
        className="input-field"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Ask a question about your codebase... (Press Enter to send, Shift+Enter for new line)"
        disabled={disabled}
        rows={3}
      />
      <button
        type="submit"
        className="send-button"
        disabled={disabled || !input.trim()}
      >
        {disabled ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}

export default InputArea;
