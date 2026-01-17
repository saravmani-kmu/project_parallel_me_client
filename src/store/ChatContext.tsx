import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createNewChat, getChats, saveChat, deleteChat, type ChatSession, type Message } from '../services/storage';
import { chat as chatApi } from '../services/api';
import { v4 as uuidv4 } from 'uuid';

interface ChatContextType {
    sessions: ChatSession[];
    activeSessionId: string | null;
    activeSession: ChatSession | undefined;
    isLoading: boolean;

    createNewSession: () => void;
    selectSession: (id: string) => void;
    removeSession: (id: string, e: React.MouseEvent) => void;
    sendMessage: (content: string, model: 'openai' | 'gemini' | 'groq') => Promise<void>;
    selectedModel: 'openai' | 'gemini' | 'groq';
    setSelectedModel: (model: 'openai' | 'gemini' | 'groq') => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedModel, setSelectedModel] = useState<'openai' | 'gemini' | 'groq'>('groq');

    // Load chats on mount
    useEffect(() => {
        const loaded = getChats();
        setSessions(loaded);
        if (loaded.length > 0) {
            setActiveSessionId(loaded[0].id);
        } else {
            // Create initial chat if none exist
            const newChat = createNewChat();
            saveChat(newChat);
            setSessions([newChat]);
            setActiveSessionId(newChat.id);
        }
    }, []);

    const activeSession = sessions.find(s => s.id === activeSessionId);

    const createNewSession = () => {
        const newChat = createNewChat();
        saveChat(newChat);
        setSessions(prev => [newChat, ...prev]);
        setActiveSessionId(newChat.id);
    };

    const selectSession = (id: string) => {
        setActiveSessionId(id);
    };

    const removeSession = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        deleteChat(id);
        setSessions(prev => {
            const remaining = prev.filter(s => s.id !== id);
            if (activeSessionId === id) {
                setActiveSessionId(remaining.length > 0 ? remaining[0].id : null);
            }
            return remaining;
        });

        // If we deleted the last one, create a new empty one
        if (sessions.length <= 1) {
            // We know we are about to have 0, so create one
            const newChat = createNewChat();
            saveChat(newChat);
            setSessions([newChat]);
            setActiveSessionId(newChat.id);
        }
    };

    const sendMessage = async (content: string, model: 'openai' | 'gemini' | 'groq') => {
        if (!activeSessionId) return;

        const userMsg: Message = {
            id: uuidv4(),
            role: 'user',
            content,
            timestamp: Date.now()
        };

        // Optimistic update
        const updatedSession = { ...activeSession! };
        updatedSession.messages = [...updatedSession.messages, userMsg];

        // Update title if it's the first message
        if (updatedSession.messages.length === 1) {
            updatedSession.title = content.slice(0, 30) + (content.length > 30 ? '...' : '');
        }

        updatedSession.updatedAt = Date.now();
        saveChat(updatedSession);

        // Update local state to reflect message immediately
        setSessions(prev => prev.map(s => s.id === activeSessionId ? updatedSession : s)
            .sort((a, b) => b.updatedAt - a.updatedAt)); // Move to top

        setIsLoading(true);

        try {
            const responseText = await chatApi(content, model);

            const aiMsg: Message = {
                id: uuidv4(),
                role: 'assistant',
                content: responseText,
                timestamp: Date.now()
            };

            updatedSession.messages = [...updatedSession.messages, aiMsg];
            updatedSession.updatedAt = Date.now();
            saveChat(updatedSession);

            setSessions(prev => prev.map(s => s.id === activeSessionId ? updatedSession : s));

        } catch (error) {
            console.error("Failed to send message", error);
            // Optional: Add error message to chat
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <ChatContext.Provider value={{
            sessions,
            activeSessionId,
            activeSession,
            isLoading,
            createNewSession,
            selectSession,
            removeSession,
            sendMessage,
            selectedModel,
            setSelectedModel
        }}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
};
