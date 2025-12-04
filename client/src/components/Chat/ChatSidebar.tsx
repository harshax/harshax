import { useState, useRef, useEffect } from 'react';
import { Send, X, Trash2, Code, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useAIStore } from '../../stores/aiStore';
import { useFileStore } from '../../stores/fileStore';
import { useEditorStore } from '../../stores/editorStore';
import { ChatMessage } from '../../types';

interface ChatSidebarProps {
  onClose: () => void;
}

export default function ChatSidebar({ onClose }: ChatSidebarProps) {
  const { messages, isStreaming, currentStreamContent, sendMessage, clearChat, cancelStream, error } = useAIStore();
  const { activeFile } = useFileStore();
  const { getSelectedText, replaceSelection } = useEditorStore();
  
  const [input, setInput] = useState('');
  const [includeContext, setIncludeContext] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentStreamContent]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    const selectedCode = getSelectedText();
    const context = includeContext && activeFile ? {
      filename: activeFile.name,
      language: activeFile.language,
      selectedCode: selectedCode || undefined,
      fullContent: activeFile.content,
    } : undefined;

    const message = input;
    setInput('');
    await sendMessage(message, context);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleApplyCode = (code: string) => {
    replaceSelection(code);
  };

  const renderMessage = (message: ChatMessage) => {
    const isUser = message.role === 'user';

    return (
      <div
        key={message.id}
        className={`px-4 py-3 ${isUser ? 'bg-sidebar-hover' : 'bg-sidebar-bg'}`}
      >
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-xs font-semibold ${isUser ? 'text-accent-secondary' : 'text-green-400'}`}>
            {isUser ? 'You' : 'Assistant'}
          </span>
          {message.context?.filename && (
            <span className="text-xs text-sidebar-fg/50">
              @ {message.context.filename}
            </span>
          )}
        </div>

        <div className="prose prose-invert prose-sm max-w-none">
          <ReactMarkdown
            components={{
              code({ node, inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || '');
                const codeString = String(children).replace(/\n$/, '');
                
                if (!inline && match) {
                  return (
                    <div className="relative group">
                      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleApplyCode(codeString)}
                          className="flex items-center gap-1 px-2 py-1 text-xs bg-accent-primary hover:bg-accent-secondary rounded"
                          title="Apply to editor"
                        >
                          <Code size={12} />
                          Apply
                        </button>
                      </div>
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                        {...props}
                      >
                        {codeString}
                      </SyntaxHighlighter>
                    </div>
                  );
                }
                
                return (
                  <code className={`${className} bg-editor-bg px-1 py-0.5 rounded`} {...props}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-panel-border">
        <span className="text-sm font-semibold">AI Chat</span>
        <div className="flex items-center gap-1">
          <button
            onClick={clearChat}
            className="p-1 hover:bg-sidebar-hover rounded"
            title="Clear chat"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-sidebar-hover rounded"
            title="Close chat"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto">
        {messages.length === 0 && !isStreaming && (
          <div className="px-4 py-8 text-center text-sidebar-fg/50 text-sm">
            <p className="mb-2">Ask me anything about your code!</p>
            <p className="text-xs">
              I can help you write, debug, explain, and improve your code.
            </p>
          </div>
        )}

        {messages.map(renderMessage)}

        {/* Streaming message */}
        {isStreaming && currentStreamContent && (
          <div className="px-4 py-3 bg-sidebar-bg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-green-400">Assistant</span>
              <Loader2 size={12} className="animate-spin" />
            </div>
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown>{currentStreamContent}</ReactMarkdown>
            </div>
          </div>
        )}

        {/* Loading indicator */}
        {isStreaming && !currentStreamContent && (
          <div className="px-4 py-3 flex items-center gap-2 text-sidebar-fg/50">
            <Loader2 size={16} className="animate-spin" />
            <span className="text-sm">Thinking...</span>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="px-4 py-3 bg-red-900/20 text-red-400 text-sm">
            Error: {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Context indicator */}
      {activeFile && includeContext && (
        <div className="px-4 py-2 border-t border-panel-border bg-sidebar-hover/50">
          <div className="flex items-center justify-between text-xs text-sidebar-fg/60">
            <span>Context: {activeFile.name}</span>
            <button
              onClick={() => setIncludeContext(false)}
              className="hover:text-sidebar-fg"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-panel-border">
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your code..."
            className="flex-1 bg-editor-bg border border-panel-border rounded px-3 py-2 text-sm resize-none focus:outline-none focus:border-accent-primary"
            rows={3}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <label className="flex items-center gap-2 text-xs text-sidebar-fg/60">
            <input
              type="checkbox"
              checked={includeContext}
              onChange={(e) => setIncludeContext(e.target.checked)}
              className="rounded"
            />
            Include file context
          </label>
          <button
            onClick={isStreaming ? cancelStream : handleSend}
            disabled={!input.trim() && !isStreaming}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm ${
              isStreaming
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-accent-primary hover:bg-accent-secondary'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isStreaming ? (
              <>
                <X size={14} />
                Stop
              </>
            ) : (
              <>
                <Send size={14} />
                Send
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
