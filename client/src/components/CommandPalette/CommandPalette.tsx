import { useState, useEffect, useRef } from 'react';
import { X, Wand2, Loader2, Check, RotateCcw } from 'lucide-react';
import { useFileStore } from '../../stores/fileStore';
import { useEditorStore } from '../../stores/editorStore';

interface CommandPaletteProps {
  onClose: () => void;
}

export default function CommandPalette({ onClose }: CommandPaletteProps) {
  const { activeFile, updateFile } = useFileStore();
  const { getSelectedText, replaceSelection, getCurrentLineContent } = useEditorStore();

  const [instruction, setInstruction] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [originalCode, setOriginalCode] = useState('');
  const [transformedCode, setTransformedCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Get selected code or current line
  const selectedCode = getSelectedText() || getCurrentLineContent() || '';

  useEffect(() => {
    inputRef.current?.focus();
    setOriginalCode(selectedCode);
  }, [selectedCode]);

  // Close on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleTransform = async () => {
    if (!instruction.trim() || !selectedCode) return;

    setIsLoading(true);
    setError(null);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      
      const response = await fetch(`${apiUrl}/api/ai/transform`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: selectedCode,
          instruction: instruction.trim(),
          language: activeFile?.language || 'plaintext',
          context: activeFile?.content,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      setTransformedCode(data.transformedCode);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (transformedCode) {
      replaceSelection(transformedCode);
      onClose();
    }
  };

  const handleReset = () => {
    setTransformedCode('');
    setInstruction('');
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (transformedCode) {
        handleApply();
      } else {
        handleTransform();
      }
    }
  };

  const quickActions = [
    { label: 'Refactor', instruction: 'Refactor this code to be more readable and maintainable' },
    { label: 'Add comments', instruction: 'Add helpful comments explaining what this code does' },
    { label: 'Fix bugs', instruction: 'Fix any bugs or issues in this code' },
    { label: 'Optimize', instruction: 'Optimize this code for better performance' },
    { label: 'Add types', instruction: 'Add TypeScript types to this code' },
    { label: 'Simplify', instruction: 'Simplify this code while keeping the same functionality' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-sidebar-bg border border-panel-border rounded-lg shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-panel-border">
          <div className="flex items-center gap-2">
            <Wand2 size={18} className="text-accent-primary" />
            <span className="font-semibold">AI Transform</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-sidebar-hover rounded"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Selected code preview */}
          {originalCode && (
            <div className="mb-4">
              <label className="block text-xs text-sidebar-fg/60 mb-1">Selected Code</label>
              <pre className="bg-editor-bg border border-panel-border rounded p-3 text-sm overflow-auto max-h-32 font-mono">
                {originalCode.length > 500 ? originalCode.slice(0, 500) + '...' : originalCode}
              </pre>
            </div>
          )}

          {/* Instruction input */}
          <div className="mb-4">
            <label className="block text-xs text-sidebar-fg/60 mb-1">What would you like to do?</label>
            <input
              ref={inputRef}
              type="text"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g., Refactor to use async/await, Add error handling..."
              className="w-full bg-editor-bg border border-panel-border rounded px-3 py-2 text-sm focus:outline-none focus:border-accent-primary"
              disabled={isLoading || !!transformedCode}
            />
          </div>

          {/* Quick actions */}
          {!transformedCode && (
            <div className="mb-4">
              <label className="block text-xs text-sidebar-fg/60 mb-2">Quick Actions</label>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action) => (
                  <button
                    key={action.label}
                    onClick={() => setInstruction(action.instruction)}
                    className="px-2 py-1 text-xs bg-sidebar-hover hover:bg-sidebar-active rounded"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Transformed code preview */}
          {transformedCode && (
            <div className="mb-4">
              <label className="block text-xs text-sidebar-fg/60 mb-1">Transformed Code</label>
              <pre className="bg-editor-bg border border-accent-primary/50 rounded p-3 text-sm overflow-auto max-h-64 font-mono">
                {transformedCode}
              </pre>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mb-4 px-3 py-2 bg-red-900/20 border border-red-500/50 rounded text-red-400 text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-panel-border bg-sidebar-hover/30">
          <div className="text-xs text-sidebar-fg/50">
            {!selectedCode && 'Select some code first or place cursor on a line'}
            {selectedCode && !transformedCode && 'Press Enter to transform'}
            {transformedCode && 'Press Enter to apply, Escape to cancel'}
          </div>
          <div className="flex items-center gap-2">
            {transformedCode && (
              <button
                onClick={handleReset}
                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-sidebar-hover hover:bg-sidebar-active rounded"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            )}
            <button
              onClick={transformedCode ? handleApply : handleTransform}
              disabled={isLoading || !instruction.trim() || !selectedCode}
              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-accent-primary hover:bg-accent-secondary rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Transforming...
                </>
              ) : transformedCode ? (
                <>
                  <Check size={14} />
                  Apply
                </>
              ) : (
                <>
                  <Wand2 size={14} />
                  Transform
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
