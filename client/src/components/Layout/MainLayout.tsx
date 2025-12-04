import { ReactNode } from 'react';

interface MainLayoutProps {
  fileExplorer: ReactNode;
  editor: ReactNode;
  chat: ReactNode;
  statusBar: ReactNode;
}

export default function MainLayout({
  fileExplorer,
  editor,
  chat,
  statusBar,
}: MainLayoutProps) {
  return (
    <div className="flex flex-col h-full w-full">
      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* File Explorer Sidebar */}
        {fileExplorer && (
          <aside className="w-64 min-w-[200px] max-w-[400px] bg-sidebar-bg border-r border-panel-border flex-shrink-0 resize-x overflow-auto">
            {fileExplorer}
          </aside>
        )}

        {/* Editor Area */}
        <main className="flex-1 min-w-0 bg-editor-bg overflow-hidden">
          {editor}
        </main>

        {/* Chat Sidebar */}
        {chat && (
          <aside className="w-80 min-w-[280px] max-w-[500px] bg-sidebar-bg border-l border-panel-border flex-shrink-0 resize-x overflow-hidden">
            {chat}
          </aside>
        )}
      </div>

      {/* Status Bar */}
      <footer className="h-6 bg-status-bar text-status-fg flex-shrink-0">
        {statusBar}
      </footer>
    </div>
  );
}
