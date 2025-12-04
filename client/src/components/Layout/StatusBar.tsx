import { Files, MessageSquare, GitBranch, Check, AlertCircle } from 'lucide-react';
import { useFileStore } from '../../stores/fileStore';
import { useEditorStore } from '../../stores/editorStore';

interface StatusBarProps {
  onToggleFileExplorer: () => void;
  onToggleChat: () => void;
  isFileExplorerOpen: boolean;
  isChatOpen: boolean;
}

export default function StatusBar({
  onToggleFileExplorer,
  onToggleChat,
  isFileExplorerOpen,
  isChatOpen,
}: StatusBarProps) {
  const activeFile = useFileStore((state) => state.activeFile);
  const cursorPosition = useEditorStore((state) => state.cursorPosition);
  const isCompletionLoading = useEditorStore((state) => state.isCompletionLoading);

  return (
    <div className="h-full flex items-center justify-between px-2 text-xs">
      {/* Left side */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleFileExplorer}
          className={`flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded ${
            isFileExplorerOpen ? 'bg-white/10' : ''
          }`}
          title="Toggle File Explorer (Cmd+B)"
        >
          <Files size={14} />
        </button>

        <div className="flex items-center gap-1">
          <GitBranch size={14} />
          <span>main</span>
        </div>

        {isCompletionLoading ? (
          <div className="flex items-center gap-1 text-yellow-300">
            <div className="w-2 h-2 bg-yellow-300 rounded-full animate-pulse" />
            <span>AI thinking...</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-green-300">
            <Check size={14} />
            <span>Ready</span>
          </div>
        )}
      </div>

      {/* Center - File info */}
      <div className="flex items-center gap-4">
        {activeFile && (
          <>
            <span className="text-white/70">{activeFile.name}</span>
            <span className="text-white/50">{activeFile.language}</span>
          </>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {cursorPosition && (
          <span className="text-white/70">
            Ln {cursorPosition.lineNumber}, Col {cursorPosition.column}
          </span>
        )}

        <span className="text-white/70">UTF-8</span>

        <button
          onClick={onToggleChat}
          className={`flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded ${
            isChatOpen ? 'bg-white/10' : ''
          }`}
          title="Toggle AI Chat (Cmd+L)"
        >
          <MessageSquare size={14} />
          <span>AI Chat</span>
        </button>
      </div>
    </div>
  );
}
