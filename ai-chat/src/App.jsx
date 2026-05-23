// src/App.jsx
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Sliders, Send, RefreshCw } from 'lucide-react';
import './App.css';

export default function App() {
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hola, Soy tu asistente IA, en qué puedo ayudarte hoy?' }
  ]);
  
  const [input, setInput] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleEnviar = async (e) => {
    e.preventDefault(); 
    if (!input.trim()) return; 
    if (!apiKey.trim()) {
      alert('Se requiere ingresar la API Key en el panel de control.');
      setShowConfig(true);
      return;
    }

    const textoUsuario = input;
    setMessages((prev) => [...prev, { sender: 'user', text: textoUsuario }]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenerativeAI(apiKey.trim());
      const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const resultado = await model.generateContent(textoUsuario);
      const respuestaIA = resultado.response.text();

      setMessages((prev) => [...prev, { sender: 'ai', text: respuestaIA }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { sender: 'ai', text: 'ERR_PROCESS: Comprobación de red fallida o credenciales desactualizadas.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="futuristic-container">
      
      <header className="chat-header">
        <h2 className="chat-title">AI CENTER </h2>
        <button 
          className={`config-btn ${showConfig ? 'active' : ''}`}
          onClick={() => setShowConfig(!showConfig)}
          title="Terminal Config"
        >
          <Sliders size={16} />
        </button>

        {showConfig && (
          <div className="api-panel">
            <input 
              type="password" 
              className="api-input"
              placeholder="API_KEY..." 
              value={apiKey} 
              onChange={(e) => setApiKey(e.target.value)} 
            />
          </div>
        )}
      </header>

      <div className="messages-box">
        {messages.map((msg, index) => (
          <div key={index} className={`message-wrapper ${msg.sender}`}>
            <div className="message-bubble">
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {isLoading && (
        <div className="loading-indicator">
          <RefreshCw size={14} className="spinning" />
          <span>EJECUTANDO_ALGORITMO...</span>
        </div>
      )}

      <div className="bottom-bar">
        <form onSubmit={handleEnviar} className="input-form">
          <input 
            type="text" 
            className="chat-input"
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Escribir comando o prompt..." 
            disabled={isLoading}
          />
          <button type="submit" className="send-btn" disabled={isLoading || !input.trim()}>
            <Send size={14} />
          </button>
        </form>
      </div>

    </div>
  );
}