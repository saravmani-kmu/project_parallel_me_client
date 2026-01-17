import { v4 as uuidv4 } from 'uuid';

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
}

export interface ChatSession {
    id: string;
    title: string;
    messages: Message[];
    updatedAt: number;
}

const STORAGE_KEY = 'ai_chat_sessions';

export const getChats = (): ChatSession[] => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Failed to load chats", e);
        return [];
    }
};

export const saveChat = (chat: ChatSession) => {
    const chats = getChats();
    const index = chats.findIndex(c => c.id === chat.id);

    if (index >= 0) {
        chats[index] = chat;
    } else {
        chats.unshift(chat);
    }

    // Sort by updatedAt desc
    chats.sort((a, b) => b.updatedAt - a.updatedAt);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
};

export const deleteChat = (id: string) => {
    const chats = getChats().filter(c => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
};

export const createNewChat = (): ChatSession => {
    return {
        id: uuidv4(),
        title: 'New Chat',
        messages: [],
        updatedAt: Date.now()
    };
};
