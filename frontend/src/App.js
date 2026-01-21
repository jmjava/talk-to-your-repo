import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import './App.css';
import ChatMessage from './components/ChatMessage';
import InputArea from './components/InputArea';
import ReferenceList from './components/ReferenceList';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:1337';
const JESSE_USER_ID = 'bot:jesse'; // Jesse bot user ID

function App() {
  const [messages, setMessages] = useState([]);
  const [references, setReferences] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const stompClientRef = useRef(null);

  // Set up WebSocket/STOMP connection to Guide
  useEffect(() => {
    const wsUrl = `${API_BASE_URL}/ws`;
    console.log('Connecting to WebSocket endpoint:', wsUrl);

    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      debug: (str) => {
        console.log('STOMP:', str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: (frame) => {
        console.log('=== WebSocket CONNECTED ===', frame);
        setIsConnected(true);

        // Subscribe to user-specific message queue
        // Spring automatically resolves /user/queue/* to the authenticated user's queue
        console.log('Attempting to subscribe to /user/queue/messages');
        try {
          const messageSubscription = client.subscribe('/user/queue/messages', (message) => {
            console.log('=== MESSAGE RECEIVED ===');
            console.log('Raw message:', message);
            console.log('Message body:', message.body);
            console.log('Message headers:', message.headers);
            try {
              const data = JSON.parse(message.body);
              console.log('Parsed message data:', data);
              const assistantMessage = {
                id: Date.now(),
                text: data.body || data.text || data.content || message.body,
                sender: 'assistant',
                timestamp: new Date(),
              };
              setMessages((prev) => [...prev, assistantMessage]);
              setIsLoading(false);

              // Handle references if present
              if (data.references) {
                setReferences(data.references);
              }
            } catch (e) {
              console.error('Error parsing message:', e, message.body);
              // If not JSON, treat as plain text
              const assistantMessage = {
                id: Date.now(),
                text: message.body,
                sender: 'assistant',
                timestamp: new Date(),
              };
              setMessages((prev) => [...prev, assistantMessage]);
              setIsLoading(false);
            }
          });
          console.log('Message subscription created:', messageSubscription);
        } catch (e) {
          console.error('Error creating message subscription:', e);
        }

        // Subscribe to status updates
        try {
          const statusSubscription = client.subscribe('/user/queue/status', (status) => {
            console.log('=== STATUS RECEIVED ===', status.body);
            try {
              const data = JSON.parse(status.body);
              if (data.status) {
                console.log('Status update:', data.status);
                // You could display status updates in the UI here if needed
              }
            } catch (e) {
              console.log('Status (raw):', status.body);
            }
          });
          console.log('Status subscription created:', statusSubscription);
        } catch (e) {
          console.error('Error creating status subscription:', e);
        }

        console.log('Subscribed to message queues');
      },
      onStompError: (frame) => {
        console.error('STOMP error:', frame);
        setIsConnected(false);
      },
      onWebSocketError: (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      },
      onDisconnect: () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
      },
    });

    stompClientRef.current = client;
    client.activate();

    return () => {
      if (client && client.active) {
        client.deactivate();
      }
    };
  }, []);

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
      if (!stompClientRef.current || !stompClientRef.current.connected) {
        throw new Error('WebSocket not connected');
      }

      // Send message via STOMP to Guide's chat.sendToJesse endpoint (pre-thread API)
      // The pre-thread API expects: { body: "message" }
      const messagePayload = {
        body: message,
      };
      console.log('Sending message via WebSocket:', messagePayload);
      console.log('Destination: /app/chat.sendToJesse');
      console.log('STOMP client connected:', stompClientRef.current?.connected);

      stompClientRef.current.publish({
        destination: '/app/chat.sendToJesse',
        body: JSON.stringify(messagePayload),
      });

      console.log('Message sent via WebSocket, waiting for response...');

      // Set a timeout in case no response comes
      setTimeout(() => {
        setIsLoading(false);
      }, 30000); // 30 second timeout
    } catch (error) {
      console.error('Error sending message:', error);
      setIsLoading(false);
      const errorMessage = {
        id: Date.now() + 1,
        text: `Error: ${error.message}. Make sure Guide is running at ${API_BASE_URL}`,
        sender: 'assistant',
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Talk to Your Repo</h1>
        <p>Ask questions about your codebase</p>
        <p style={{ fontSize: '0.85rem', opacity: isConnected ? 0.9 : 0.6 }}>
          {isConnected ? '✓ Connected to Guide' : '⚠ Connecting...'}
        </p>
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
