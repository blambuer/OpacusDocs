import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Send, Bot, User, Sparkles, ArrowRight, CheckCircle } from 'lucide-react';

export default function EchoPreview() {
  const [messages, setMessages] = useState([
    {
      id: '1',
      type: 'echo',
      content: "Hello! I'm your Opacus Echo. Ask me anything about your digital identity or data monetization!",
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const sampleQuestions = [
    "How can I monetize my data?",
    "What is an Opacus Shard?",
    "How secure is my information?",
    "What platforms can I connect?"
  ];

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "Based on your data patterns, I can help you create valuable Opacus Shards that could earn 50-200 OG tokens monthly through our marketplace.",
        "Your digital identity can be tokenized as an ERC-7857 INFT, giving you full ownership and the ability to monetize through AI-as-a-Service.",
        "With AES-256 encryption and 0G Storage, your data is more secure than traditional cloud storage while remaining fully under your control.",
        "You can connect Instagram, TikTok, Amazon, Binance, and many other platforms through secure OAuth integration."
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      const echoMessage = {
        id: (Date.now() + 1).toString(),
        type: 'echo',
        content: randomResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, echoMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleQuestionClick = (question: string) => {
    setInputMessage(question);
  };

  return (
    <div className="py-20 px-6 bg-gradient-to-r from-primary-1/5 to-primary-2/5">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-text mb-6">
              Meet Your <span className="gradient-text">Opacus Echo</span>
            </h2>
            <p className="text-muted text-lg mb-8 leading-relaxed">
              Your AI-powered digital twin that understands your personality, preferences, 
              and communication style. Built with advanced machine learning on 0G Compute Network.
            </p>

            <div className="space-y-4 mb-8">
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                <span className="text-text">Trained on your personal data patterns</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                <span className="text-text">Learns your communication style</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                <span className="text-text">Monetizable through AI-as-a-Service</span>
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                <span className="text-text">Full privacy with encrypted storage</span>
              </div>
            </div>

            <Link
              to="/digital-twin"
              className="btn-primary inline-flex items-center text-lg px-8 py-4"
            >
              Open Echo Console
              <ArrowRight className="ml-3 h-6 w-6" />
            </Link>
          </div>

          {/* Chat Preview */}
          <div className="glass-morphism rounded-2xl p-6 max-w-md mx-auto lg:mx-0">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-1 to-primary-2 rounded-full flex items-center justify-center mr-3 animate-glow">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-text font-semibold">Opacus Echo</h3>
                <p className="text-green-400 text-sm">Online • AI Active</p>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] ${
                    message.type === 'user'
                      ? 'bg-gradient-to-r from-primary-1 to-primary-2 text-white'
                      : 'bg-surface text-text border border-op'
                  } rounded-xl p-3`}>
                    <p className="text-sm">{message.content}</p>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-surface border border-op rounded-xl p-3">
                    <div className="typing-indicator">
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                      <div className="typing-dot"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Questions */}
            <div className="mb-4">
              <p className="text-muted text-xs mb-2">Try asking:</p>
              <div className="flex flex-wrap gap-2">
                {sampleQuestions.slice(0, 2).map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuestionClick(question)}
                    className="bg-surface hover:bg-primary-1/10 text-muted hover:text-text px-3 py-1 rounded-lg text-xs transition-colors border border-op"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Ask your Echo..."
                className="flex-1 bg-surface border border-op rounded-lg px-3 py-2 text-text placeholder-muted text-sm focus:outline-none focus:ring-2 focus:ring-primary-1"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="bg-gradient-to-r from-primary-1 to-primary-2 disabled:opacity-50 text-white p-2 rounded-lg transition-all hover-glow"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-center mt-3 text-xs text-muted">
              <Sparkles className="h-3 w-3 mr-1" />
              <span>Powered by 0G Compute</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}