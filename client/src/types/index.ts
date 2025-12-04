// File System Types
export interface Project {
  id?: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FileEntry {
  id?: number;
  projectId: number;
  path: string;
  name: string;
  content: string;
  language: string;
  isFolder: boolean;
  parentPath: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FileTreeNode {
  id: number;
  name: string;
  path: string;
  isFolder: boolean;
  children?: FileTreeNode[];
  isExpanded?: boolean;
}

// Editor Types
export interface EditorTab {
  id: number;
  fileId: number;
  name: string;
  path: string;
  language: string;
  isModified: boolean;
}

export interface CursorPosition {
  lineNumber: number;
  column: number;
}

export interface Selection {
  startLineNumber: number;
  startColumn: number;
  endLineNumber: number;
  endColumn: number;
}

// AI Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  context?: CodeContext;
}

export interface CodeContext {
  filename?: string;
  language?: string;
  selectedCode?: string;
  fullContent?: string;
  cursorPosition?: CursorPosition;
}

export interface CompletionRequest {
  prefix: string;
  suffix: string;
  language: string;
  filename: string;
  maxTokens?: number;
}

export interface CompletionResponse {
  completion: string;
  finishReason: string;
}

export interface TransformRequest {
  code: string;
  instruction: string;
  language: string;
  context?: string;
}

export interface TransformResponse {
  transformedCode: string;
  explanation?: string;
}

// WebSocket Types
export interface WSMessage {
  type: 'chat' | 'complete' | 'transform';
  requestId: string;
  payload: unknown;
}

export interface WSResponse {
  type: 'token' | 'complete' | 'error';
  requestId: string;
  payload: string | { error: string };
}

// Settings Types
export interface Settings {
  apiKey?: string;
  model: 'gpt-4-turbo' | 'gpt-3.5-turbo';
  completionModel: 'gpt-4-turbo' | 'gpt-3.5-turbo';
  theme: 'dark' | 'light';
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  completionEnabled: boolean;
  completionDelay: number;
}

export const defaultSettings: Settings = {
  model: 'gpt-4-turbo',
  completionModel: 'gpt-3.5-turbo',
  theme: 'dark',
  fontSize: 14,
  tabSize: 2,
  wordWrap: true,
  minimap: true,
  completionEnabled: true,
  completionDelay: 300,
};

// Utility Types
export type LanguageId = 
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'c'
  | 'csharp'
  | 'go'
  | 'rust'
  | 'ruby'
  | 'php'
  | 'swift'
  | 'kotlin'
  | 'html'
  | 'css'
  | 'scss'
  | 'json'
  | 'yaml'
  | 'markdown'
  | 'sql'
  | 'shell'
  | 'plaintext';

export const languageExtensions: Record<string, LanguageId> = {
  '.js': 'javascript',
  '.jsx': 'javascript',
  '.ts': 'typescript',
  '.tsx': 'typescript',
  '.py': 'python',
  '.java': 'java',
  '.cpp': 'cpp',
  '.cc': 'cpp',
  '.c': 'c',
  '.h': 'c',
  '.cs': 'csharp',
  '.go': 'go',
  '.rs': 'rust',
  '.rb': 'ruby',
  '.php': 'php',
  '.swift': 'swift',
  '.kt': 'kotlin',
  '.html': 'html',
  '.htm': 'html',
  '.css': 'css',
  '.scss': 'scss',
  '.sass': 'scss',
  '.json': 'json',
  '.yaml': 'yaml',
  '.yml': 'yaml',
  '.md': 'markdown',
  '.sql': 'sql',
  '.sh': 'shell',
  '.bash': 'shell',
  '.zsh': 'shell',
  '.txt': 'plaintext',
};

export function getLanguageFromFilename(filename: string): LanguageId {
  const ext = filename.substring(filename.lastIndexOf('.'));
  return languageExtensions[ext] || 'plaintext';
}
