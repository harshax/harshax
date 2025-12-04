import { create } from 'zustand';
import { ChatMessage, CodeContext } from '../types';
import { saveChatHistory, loadChatHistory, clearChatHistory } from '../services/storage';

interface AIStore {
  // State
  messages: ChatMessage[];
  isStreaming: boolean;
  currentStreamContent: string;
  error: string | null;
  projectId: number | null;

  // Actions
  setProjectId: (projectId: number) => Promise<void>;
  sendMessage: (content: string, context?: CodeContext) => Promise<void>;
  clearChat: () => Promise<void>;
  cancelStream: () => void;
  clearError: () => void;
}

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

// AbortController for cancelling requests
let currentAbortController: AbortController | null = null;

export const useAIStore = create<AIStore>((set, get) => ({
  messages: [],
  isStreaming: false,
  currentStreamContent: '',
  error: null,
  projectId: null,

  setProjectId: async (projectId: number) => {
    const messages = await loadChatHistory(projectId);
    set({ projectId, messages });
  },

  sendMessage: async (content: string, context?: CodeContext) => {
    const { messages, projectId } = get();
    
    // Create user message
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
      context,
    };

    // Add user message to state
    const newMessages = [...messages, userMessage];
    set({ messages: newMessages, isStreaming: true, currentStreamContent: '', error: null });

    // Create abort controller
    currentAbortController = new AbortController();

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      
      const response = await fetch(`${apiUrl}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context,
          stream: true,
        }),
        signal: currentAbortController.signal,
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let assistantContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                assistantContent += parsed.content;
                set({ currentStreamContent: assistantContent });
              }
            } catch {
              // Ignore parse errors for incomplete chunks
            }
          }
        }
      }

      // Create assistant message
      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
      };

      const finalMessages = [...newMessages, assistantMessage];
      set({ messages: finalMessages, isStreaming: false, currentStreamContent: '' });

      // Save to storage
      if (projectId) {
        await saveChatHistory(projectId, finalMessages);
      }
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        // Request was cancelled
        set({ isStreaming: false, currentStreamContent: '' });
        return;
      }

      set({ 
        error: (error as Error).message, 
        isStreaming: false, 
        currentStreamContent: '' 
      });
    } finally {
      currentAbortController = null;
    }
  },

  clearChat: async () => {
    const { projectId } = get();
    set({ messages: [], currentStreamContent: '', error: null });
    
    if (projectId) {
      await clearChatHistory(projectId);
    }
  },

  cancelStream: () => {
    if (currentAbortController) {
      currentAbortController.abort();
      currentAbortController = null;
    }
    set({ isStreaming: false, currentStreamContent: '' });
  },

  clearError: () => {
    set({ error: null });
  },
}));
