import { useCallback, useEffect, useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import { X, Circle } from 'lucide-react';
import { useFileStore } from '../../stores/fileStore';
import { useEditorStore } from '../../stores/editorStore';
import type * as Monaco from 'monaco-editor';

interface EditorPanelProps {
  onOpenCommandPalette: () => void;
}

export default function EditorPanel({ onOpenCommandPalette }: EditorPanelProps) {
  const { openFiles, activeFile, updateFile, closeFile, setActiveFile } = useFileStore();
  const { setEditorInstance, setCursorPosition, setSelection } = useEditorStore();
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const modifiedFilesRef = useRef<Set<number>>(new Set());

  const handleEditorMount: OnMount = useCallback((editor, monaco) => {
    editorRef.current = editor;
    setEditorInstance(editor);

    // Set up cursor position tracking
    editor.onDidChangeCursorPosition((e) => {
      setCursorPosition({
        lineNumber: e.position.lineNumber,
        column: e.position.column,
      });
    });

    // Set up selection tracking
    editor.onDidChangeCursorSelection((e) => {
      const sel = e.selection;
      if (sel.isEmpty()) {
        setSelection(null);
      } else {
        setSelection({
          startLineNumber: sel.startLineNumber,
          startColumn: sel.startColumn,
          endLineNumber: sel.endLineNumber,
          endColumn: sel.endColumn,
        });
      }
    });

    // Add custom keybindings
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyK, () => {
      onOpenCommandPalette();
    });

    // Configure editor
    editor.updateOptions({
      minimap: { enabled: true },
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
      lineNumbers: 'on',
      renderWhitespace: 'selection',
      tabSize: 2,
      wordWrap: 'on',
      automaticLayout: true,
      scrollBeyondLastLine: false,
      smoothScrolling: true,
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
    });
  }, [setEditorInstance, setCursorPosition, setSelection, onOpenCommandPalette]);

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (activeFile?.id && value !== undefined) {
      modifiedFilesRef.current.add(activeFile.id);
      // Debounce the save
      const timeoutId = setTimeout(() => {
        updateFile(activeFile.id!, value);
        modifiedFilesRef.current.delete(activeFile.id!);
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [activeFile, updateFile]);

  // Update editor content when active file changes
  useEffect(() => {
    if (editorRef.current && activeFile) {
      const model = editorRef.current.getModel();
      if (model && model.getValue() !== activeFile.content) {
        model.setValue(activeFile.content);
      }
    }
  }, [activeFile?.id]);

  const isModified = (fileId: number) => modifiedFilesRef.current.has(fileId);

  if (openFiles.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-editor-fg/50">
        <div className="text-6xl mb-4">📝</div>
        <h2 className="text-xl font-semibold mb-2">No file open</h2>
        <p className="text-sm">Open a file from the explorer or create a new one</p>
        <div className="mt-8 text-sm text-editor-fg/30">
          <p>Keyboard shortcuts:</p>
          <p className="mt-2"><kbd className="px-2 py-1 bg-sidebar-bg rounded">Cmd+K</kbd> AI Commands</p>
          <p className="mt-1"><kbd className="px-2 py-1 bg-sidebar-bg rounded">Cmd+L</kbd> AI Chat</p>
          <p className="mt-1"><kbd className="px-2 py-1 bg-sidebar-bg rounded">Cmd+B</kbd> Toggle Explorer</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Tabs */}
      <div className="flex bg-sidebar-bg border-b border-panel-border overflow-x-auto scrollbar-thin">
        {openFiles.map((file) => (
          <div
            key={file.id}
            className={`flex items-center gap-2 px-3 py-2 border-r border-panel-border cursor-pointer min-w-0 ${
              activeFile?.id === file.id
                ? 'bg-editor-bg text-editor-fg'
                : 'text-sidebar-fg hover:bg-sidebar-hover'
            }`}
            onClick={() => setActiveFile(file)}
          >
            {isModified(file.id!) && (
              <Circle size={8} className="fill-current text-accent-primary flex-shrink-0" />
            )}
            <span className="truncate text-sm">{file.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                closeFile(file.id!);
              }}
              className="p-0.5 hover:bg-sidebar-hover rounded flex-shrink-0"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        {activeFile && (
          <Editor
            height="100%"
            language={activeFile.language}
            value={activeFile.content}
            theme="vs-dark"
            onMount={handleEditorMount}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: true },
              fontSize: 14,
              fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
              lineNumbers: 'on',
              renderWhitespace: 'selection',
              tabSize: 2,
              wordWrap: 'on',
              automaticLayout: true,
              scrollBeyondLastLine: false,
              smoothScrolling: true,
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
            }}
          />
        )}
      </div>
    </div>
  );
}
