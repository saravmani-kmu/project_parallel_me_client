export interface APIResponse {
    response: string;
}

// const API_URL = 'https://project-parallel-me-402530124594.us-central1.run.app';
const API_URL = 'http://localhost:9000';

export const chat = async (message: string, model: 'openai' | 'gemini' | 'groq' = 'groq'): Promise<string> => {
    try {
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message,
                model_provider: model,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail?.[0]?.msg || `API Error: ${response.statusText}`);
        }

        const data: APIResponse = await response.json();
        return data.response;
    } catch (error) {
        console.error("Chat API Error:", error);
        throw error;
    }
};
