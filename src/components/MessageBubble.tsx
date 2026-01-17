import React, { useMemo, useState } from 'react';
import type { Message } from '../services/storage';
import { User, Bot, Copy, Check } from 'lucide-react';
import { marked } from 'marked';

interface MessageBubbleProps {
    message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isUser = message.role === 'user';
    const [copied, setCopied] = useState(false);

    const htmlContent = useMemo(() => {
        return marked.parse(message.content);
    }, [message.content]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(message.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className={`message-row ${isUser ? 'user' : 'ai'}`}>
            <div className="message-content-wrapper">
                {/* Avatar */}
                <div className={`message-avatar ${isUser ? 'user' : 'ai'}`}>
                    {isUser ? <User size={18} /> : <Bot size={18} />}
                </div>

                {/* Content */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start', maxWidth: '100%' }}>
                    <div className="message-bubble">
                        {!isUser && (
                            <div
                                className="prose"
                                dangerouslySetInnerHTML={{ __html: htmlContent }}
                            />
                        )}
                        {isUser && <div>{message.content}</div>}
                    </div>

                    {!isUser && (
                        <button
                            onClick={copyToClipboard}
                            className="copy-btn"
                        >
                            {copied ? <Check size={12} /> : <Copy size={12} />}
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                    )}

                    <span className="message-timestamp">
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
