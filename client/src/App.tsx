import { useState, useCallback } from 'react';
import MainLayout from './components/Layout/MainLayout';
import FileExplorer from './components/FileExplorer/FileExplorer';
import EditorPanel from './components/Editor/EditorPanel';
import ChatSidebar from './components/Chat/ChatSidebar';
import StatusBar from './components/Layout/StatusBar';
import CommandPalette from './components/CommandPalette/CommandPalette';

function App() {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isFileExplorerOpen, setIsFileExplorerOpen] = useState(true);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Cmd+K or Ctrl+K - Open command palette
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setIsCommandPaletteOpen(true);
    }
    // Cmd+L or Ctrl+L - Focus chat
    if ((e.metaKey || e.ctrlKey) && e.key === 'l') {
      e.preventDefault();
      setIsChatOpen(true);
    }
    // Cmd+B or Ctrl+B - Toggle file explorer
    if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
      e.preventDefault();
      setIsFileExplorerOpen(prev => !prev);
    }
    // Escape - Close modals
    if (e.key === 'Escape') {
      setIsCommandPaletteOpen(false);
    }
  }, []);

  // Add global keyboard listener
  useState(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <div className="h-full w-full flex flex-col bg-editor-bg text-editor-fg">
      <MainLayout
        fileExplorer={
          isFileExplorerOpen && (
            <FileExplorer onClose={() => setIsFileExplorerOpen(false)} />
          )
        }
        editor={<EditorPanel onOpenCommandPalette={() => setIsCommandPaletteOpen(true)} />}
        chat={
          isChatOpen && (
            <ChatSidebar onClose={() => setIsChatOpen(false)} />
          )
        }
        statusBar={
          <StatusBar
            onToggleFileExplorer={() => setIsFileExplorerOpen(prev => !prev)}
            onToggleChat={() => setIsChatOpen(prev => !prev)}
            isFileExplorerOpen={isFileExplorerOpen}
            isChatOpen={isChatOpen}
          />
        }
      />

      {isCommandPaletteOpen && (
        <CommandPalette onClose={() => setIsCommandPaletteOpen(false)} />
      )}
    </div>
  );
}

export default App;
