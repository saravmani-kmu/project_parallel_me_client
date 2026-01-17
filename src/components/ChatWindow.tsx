import React, { useRef, useEffect, useState } from 'react';
import { useChat } from '../store/ChatContext';
import MessageBubble from './MessageBubble';
import { Send, Loader2, ChevronDown } from 'lucide-react';

const ChatWindow: React.FC = () => {
    const { activeSession, sendMessage, isLoading, selectedModel, setSelectedModel } = useChat();
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [activeSession?.messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const message = input;
        setInput('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }

        await sendMessage(message, selectedModel);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
        const target = e.currentTarget;
        target.style.height = 'auto';
        target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
        setInput(target.value);
    };

    if (!activeSession) {
        return (
            <div className="chat-window" style={{ alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: 'var(--text-secondary)' }}>Select or create a chat to begin.</p>
            </div>
        );
    }

    return (
        <div className="chat-window">
            {/* Header */}
            <div className="chat-header">
                <h2 className="chat-title">{activeSession.title}</h2>
                <div className="model-selector-wrapper" style={{ position: 'relative' }}>
                    <select
                        value={selectedModel}
                        onChange={(e) => setSelectedModel(e.target.value as any)}
                        className="model-select"
                        style={{
                            appearance: 'none',
                            backgroundColor: 'var(--bg-tertiary)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border-color)',
                            padding: '0.25rem 2rem 0.25rem 0.75rem',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            outline: 'none'
                        }}
                    >
                        <option value="groq">Groq</option>
                        <option value="gemini">Gemini Pro</option>
                        <option value="openai">OpenAI</option>
                    </select>
                    <ChevronDown size={14} style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-secondary)' }} />
                </div>
            </div>

            {/* Messages */}
            <div className="messages-container">
                {activeSession.messages.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <Send size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>How can I help you today?</h3>
                        <p style={{ fontSize: '0.875rem', maxWidth: '20rem' }}>I can help you write code, analyze data, or just have a chat.</p>
                    </div>
                ) : (
                    <>
                        {activeSession.messages.map((msg) => (
                            <MessageBubble key={msg.id} message={msg} />
                        ))}

                        {isLoading && (
                            <div style={{ display: 'flex', width: '100%', justifyContent: 'flex-start', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div className="message-avatar" style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', color: 'white' }}>
                                        <Loader2 size={18} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                                        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
                                    </div>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Thinking...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input Area */}
            <div className="input-area">
                <div className="input-wrapper">
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={handleInput}
                        onKeyDown={handleKeyDown}
                        placeholder={`Message ${selectedModel}...`}
                        className="chat-input"
                        rows={1}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="send-btn"
                    >
                        {isLoading ? <Loader2 size={18} /> : <Send size={18} />}
                    </button>
                </div>
                <p className="disclaimer">
                    AI can make mistakes. Please check important info.
                </p>
            </div>
        </div>
    );
};

export default ChatWindow;
