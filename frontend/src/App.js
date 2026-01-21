import React, { useState } from 'react';
import './App.css';
import ChatMessage from './components/ChatMessage';
import InputArea from './components/InputArea';
import ReferenceList from './components/ReferenceList';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080';

function App() {
  const [messages, setMessages] = useState([]);
  const [references, setReferences] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (message) => {
    // Add user message
    const userMessage = {
      id: Date.now(),
      text: message,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Clear previous references
    setReferences([]);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Add assistant response
      const assistantMessage = {
        id: Date.now() + 1,
        text: data.response || data.message || 'No response received',
        sender: 'assistant',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Set references if provided
      if (data.references && Array.isArray(data.references)) {
        setReferences(data.references);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: `Error: ${error.message}. Make sure the backend is running at ${API_BASE_URL}`,
        sender: 'assistant',
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Talk to Your Repo</h1>
        <p>Ask questions about your codebase</p>
      </header>
      <main className="App-main">
        <div className="chat-container">
          <div className="messages-container">
            {messages.length === 0 && (
              <div className="welcome-message">
                <h2>Welcome!</h2>
                <p>Ask me anything about your codebase.</p>
                <p>For example:</p>
                <ul>
                  <li>"How does authentication work?"</li>
                  <li>"Show me the main entry point"</li>
                  <li>"What are the API endpoints?"</li>
                </ul>
              </div>
            )}
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && (
              <div className="loading-message">
                <p>Thinking...</p>
              </div>
            )}
          </div>
          <ReferenceList references={references} />
        </div>
        <InputArea onSendMessage={handleSendMessage} disabled={isLoading} />
      </main>
    </div>
  );
}

export default App;
