import { create } from 'zustand';
import { CursorPosition, Selection } from '../types';
import type * as Monaco from 'monaco-editor';

interface EditorStore {
  // State
  editorInstance: Monaco.editor.IStandaloneCodeEditor | null;
  cursorPosition: CursorPosition | null;
  selection: Selection | null;
  isCompletionLoading: boolean;
  currentCompletion: string | null;
  completionPosition: CursorPosition | null;

  // Actions
  setEditorInstance: (editor: Monaco.editor.IStandaloneCodeEditor | null) => void;
  setCursorPosition: (position: CursorPosition | null) => void;
  setSelection: (selection: Selection | null) => void;
  setCompletionLoading: (loading: boolean) => void;
  setCurrentCompletion: (completion: string | null, position?: CursorPosition | null) => void;
  clearCompletion: () => void;
  
  // Editor operations
  insertText: (text: string) => void;
  replaceSelection: (text: string) => void;
  getSelectedText: () => string | null;
  getCurrentLineContent: () => string | null;
  getContextAroundCursor: (linesBefore?: number, linesAfter?: number) => { prefix: string; suffix: string } | null;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  editorInstance: null,
  cursorPosition: null,
  selection: null,
  isCompletionLoading: false,
  currentCompletion: null,
  completionPosition: null,

  setEditorInstance: (editor) => {
    set({ editorInstance: editor });
  },

  setCursorPosition: (position) => {
    set({ cursorPosition: position });
  },

  setSelection: (selection) => {
    set({ selection: selection });
  },

  setCompletionLoading: (loading) => {
    set({ isCompletionLoading: loading });
  },

  setCurrentCompletion: (completion, position = null) => {
    set({ currentCompletion: completion, completionPosition: position });
  },

  clearCompletion: () => {
    set({ currentCompletion: null, completionPosition: null, isCompletionLoading: false });
  },

  insertText: (text: string) => {
    const { editorInstance } = get();
    if (!editorInstance) return;

    const position = editorInstance.getPosition();
    if (!position) return;

    editorInstance.executeEdits('insert', [
      {
        range: {
          startLineNumber: position.lineNumber,
          startColumn: position.column,
          endLineNumber: position.lineNumber,
          endColumn: position.column,
        },
        text,
      },
    ]);
  },

  replaceSelection: (text: string) => {
    const { editorInstance } = get();
    if (!editorInstance) return;

    const selection = editorInstance.getSelection();
    if (!selection) return;

    editorInstance.executeEdits('replace', [
      {
        range: selection,
        text,
      },
    ]);
  },

  getSelectedText: () => {
    const { editorInstance } = get();
    if (!editorInstance) return null;

    const selection = editorInstance.getSelection();
    if (!selection) return null;

    const model = editorInstance.getModel();
    if (!model) return null;

    return model.getValueInRange(selection);
  },

  getCurrentLineContent: () => {
    const { editorInstance } = get();
    if (!editorInstance) return null;

    const position = editorInstance.getPosition();
    if (!position) return null;

    const model = editorInstance.getModel();
    if (!model) return null;

    return model.getLineContent(position.lineNumber);
  },

  getContextAroundCursor: (linesBefore = 10, linesAfter = 5) => {
    const { editorInstance } = get();
    if (!editorInstance) return null;

    const position = editorInstance.getPosition();
    if (!position) return null;

    const model = editorInstance.getModel();
    if (!model) return null;

    const totalLines = model.getLineCount();
    const startLine = Math.max(1, position.lineNumber - linesBefore);
    const endLine = Math.min(totalLines, position.lineNumber + linesAfter);

    // Get prefix (lines before cursor + current line up to cursor)
    const prefixLines: string[] = [];
    for (let i = startLine; i < position.lineNumber; i++) {
      prefixLines.push(model.getLineContent(i));
    }
    const currentLinePrefix = model.getLineContent(position.lineNumber).substring(0, position.column - 1);
    prefixLines.push(currentLinePrefix);
    const prefix = prefixLines.join('\n');

    // Get suffix (rest of current line + lines after cursor)
    const currentLineSuffix = model.getLineContent(position.lineNumber).substring(position.column - 1);
    const suffixLines: string[] = [currentLineSuffix];
    for (let i = position.lineNumber + 1; i <= endLine; i++) {
      suffixLines.push(model.getLineContent(i));
    }
    const suffix = suffixLines.join('\n');

    return { prefix, suffix };
  },
}));
