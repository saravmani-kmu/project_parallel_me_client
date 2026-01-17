import React from 'react';
import { useChat } from '../store/ChatContext';
import { MessageSquarePlus, MessageSquare, Trash2 } from 'lucide-react';

const Sidebar: React.FC = () => {
    const { sessions, activeSessionId, createNewSession, selectSession, removeSession } = useChat();

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <button
                    onClick={createNewSession}
                    className="new-chat-btn"
                >
                    <MessageSquarePlus size={20} />
                    New Chat
                </button>
            </div>

            <div className="sidebar-history">
                <h3 className="history-label">
                    History
                </h3>
                {sessions.length === 0 && (
                    <p style={{ padding: '0 1rem', fontSize: '0.875rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>No chats yet.</p>
                )}
                <div>
                    {sessions.map((session) => (
                        <div
                            key={session.id}
                            onClick={() => selectSession(session.id)}
                            className={`history-item ${activeSessionId === session.id ? 'active' : ''}`}
                        >
                            <MessageSquare size={18} style={{ flexShrink: 0 }} />
                            <span className="truncate" style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.875rem' }}>{session.title}</span>

                            <button
                                onClick={(e) => removeSession(session.id, e)}
                                className="delete-btn"
                                title="Delete Chat"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="sidebar-footer">
                <div className="user-profile">
                    <div className="avatar-small">
                        AI
                    </div>
                    <div>
                        <p style={{ fontWeight: 500, color: 'var(--text-primary)' }}>AI Assistant</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Premium Client</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
