import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, CornerDownLeft, MessageSquare } from 'lucide-react';

export default function ChatAssistant({ roadmapId, baseUrl }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am your learning assistant. I have indexed your personalized roadmap and can answer any specific questions about it, recommended topics, or order of study. Ask me anything!"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [followUps, setFollowUps] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const text = textToSend || input.trim();
    if (!text) return;

    if (!textToSend) setInput('');
    setLoading(true);
    setFollowUps([]);

    // Add user message to UI
    setMessages((prev) => [...prev, { role: 'user', content: text }]);

    try {
      const res = await fetch(`${baseUrl}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roadmap_id: roadmapId,
          message: text
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to communicate with chat backend.');
      }
      
      // Add assistant response to UI
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
      setFollowUps(data.follow_up_questions || []);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.message}. Please try again.` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '620px',
      overflow: 'hidden'
    }}>
      
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          background: 'var(--primary-glow)',
          display: 'flex',
          alignItems: 'center',
          justify: 'center',
          color: 'var(--primary)'
        }}>
          <Bot size={20} />
        </div>
        <div>
          <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Roadmap AI Assistant</h4>
          <span style={{ fontSize: '0.75rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)' }} />
            Active (Grounded in context)
          </span>
        </div>
      </div>

      {/* Messages Stream */}
      <div
        ref={scrollRef}
        style={{
          flexGrow: 1,
          overflowY: 'auto',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        {messages.map((msg, idx) => {
          const isBot = msg.role === 'assistant';
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '12px',
                flexDirection: isBot ? 'row' : 'row-reverse',
                maxWidth: '85%',
                alignSelf: isBot ? 'flex-start' : 'flex-end'
              }}
            >
              {/* Avatar */}
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: isBot ? 'var(--primary-glow)' : 'rgba(255,255,255,0.05)',
                color: isBot ? 'var(--primary)' : 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justify: 'center',
                flexShrink: 0
              }}>
                {isBot ? <Bot size={16} /> : <User size={16} />}
              </div>

              {/* Balloon */}
              <div style={{
                padding: '12px 16px',
                borderRadius: isBot ? '0 12px 12px 12px' : '12px 0 12px 12px',
                background: isBot ? 'rgba(255, 255, 255, 0.02)' : 'var(--primary)',
                color: isBot ? 'var(--text-primary)' : '#ffffff',
                border: isBot ? '1px solid var(--border-color)' : 'none',
                fontSize: '0.95rem',
                lineHeight: '1.4',
                whiteSpace: 'pre-wrap'
              }}>
                {msg.content}
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: '12px', alignSelf: 'flex-start' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--primary-glow)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justify: 'center'
            }}>
              <Bot size={16} />
            </div>
            <div style={{
              padding: '12px 16px',
              borderRadius: '0 12px 12px 12px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span className="spinner" style={{ width: '14px', height: '14px', borderWidth: '1.5px' }} />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Retrieving context & drafting...</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer Area */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: 'rgba(8, 11, 17, 0.2)'
      }}>
        {/* Quick Follow-ups */}
        {followUps.length > 0 && !loading && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {followUps.map((question, idx) => (
              <button
                key={idx}
                onClick={() => sendMessage(question)}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                  borderRadius: '9999px',
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  textAlign: 'left'
                }}
                className="btn-secondary"
              >
                {question}
              </button>
            ))}
          </div>
        )}

        {/* Text Input Row */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <textarea
            placeholder="Ask a question about your custom syllabus..."
            className="glass-input"
            style={{
              flexGrow: 1,
              resize: 'none',
              height: '46px',
              padding: '12px 16px',
              fontSize: '0.95rem'
            }}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="btn-primary"
            style={{
              width: '46px',
              height: '46px',
              padding: 0,
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: 'none'
            }}
          >
            <Send size={16} />
          </button>
        </div>
      </div>

    </div>
  );
}
