# HarshaX Implementation Plan

This document provides a detailed, step-by-step implementation guide for building HarshaX, a web-based Cursor clone.

## Prerequisites

Before starting, ensure you have:
- Node.js 18+ installed
- npm or pnpm package manager
- OpenAI API key
- Basic knowledge of React, TypeScript, and Monaco Editor

## Phase 1: Project Foundation (Days 1-3)

### Task 1.1: Initialize Monorepo Structure
```bash
# Create root package.json with workspaces
# Initialize client and server directories
# Set up shared TypeScript configuration
```

**Files to create:**
- `package.json` - Root workspace configuration
- `tsconfig.base.json` - Shared TypeScript config
- `.gitignore` - Git ignore patterns
- `.env.example` - Environment variable template
- `README.md` - Project documentation

### Task 1.2: Set Up React Frontend with Vite
```bash
cd client
npm create vite@latest . -- --template react-ts
npm install
```

**Dependencies to install:**
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "zustand": "^4.4.0",
    "dexie": "^3.2.0",
    "dexie-react-hooks": "^1.1.0",
    "@monaco-editor/react": "^4.6.0",
    "lucide-react": "^0.294.0",
    "clsx": "^2.0.0",
    "react-markdown": "^9.0.0",
    "react-syntax-highlighter": "^15.5.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "typescript": "^5.3.0"
  }
}
```

### Task 1.3: Configure Tailwind CSS
**Files to create:**
- `client/tailwind.config.js`
- `client/postcss.config.js`
- `client/src/index.css` - Base styles with Tailwind directives

### Task 1.4: Create Base Layout Components

**Component: MainLayout.tsx**
```
Purpose: Three-panel layout (file explorer | editor | chat)
Features:
- Resizable panels using CSS resize or react-resizable-panels
- Collapsible sidebars
- Dark theme by default
```

**Component: Sidebar.tsx**
```
Purpose: Left sidebar container
Features:
- File explorer toggle
- Search toggle
- Settings access
```

**Component: StatusBar.tsx**
```
Purpose: Bottom status bar
Features:
- Current file info
- Language mode
- Line/column position
- AI status indicator
```

### Task 1.5: Set Up Express Backend
```bash
cd server
npm init -y
npm install express cors dotenv openai ws
npm install -D typescript @types/express @types/node @types/ws ts-node nodemon
```

**Files to create:**
- `server/src/index.ts` - Express app entry point
- `server/src/routes/health.ts` - Health check endpoint
- `server/tsconfig.json` - TypeScript config

---

## Phase 2: File System & Editor (Days 4-6)

### Task 2.1: Implement IndexedDB Storage with Dexie

**File: client/src/services/storage.ts**
```typescript
// Database schema
interface Project {
  id?: number;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

interface FileEntry {
  id?: number;
  projectId: number;
  path: string;
  name: string;
  content: string;
  language: string;
  createdAt: Date;
  updatedAt: Date;
}

// Dexie database class
// CRUD operations for projects and files
```

### Task 2.2: Create File Store with Zustand

**File: client/src/stores/fileStore.ts**
```typescript
interface FileStore {
  // State
  currentProject: Project | null;
  files: FileEntry[];
  openFiles: FileEntry[];
  activeFileId: number | null;
  
  // Actions
  createProject: (name: string) => Promise<void>;
  loadProject: (id: number) => Promise<void>;
  createFile: (path: string, content?: string) => Promise<void>;
  updateFile: (id: number, content: string) => Promise<void>;
  deleteFile: (id: number) => Promise<void>;
  openFile: (id: number) => void;
  closeFile: (id: number) => void;
  setActiveFile: (id: number) => void;
}
```

### Task 2.3: Build File Explorer Component

**Component: FileExplorer/FileTree.tsx**
```
Features:
- Tree view of project files
- Create file/folder buttons
- Right-click context menu
- Drag and drop (optional)
- File type icons
```

**Component: FileExplorer/FileItem.tsx**
```
Features:
- File/folder icon based on type
- Click to open file
- Double-click to rename
- Delete confirmation
```

### Task 2.4: Integrate Monaco Editor

**Component: Editor/MonacoEditor.tsx**
```typescript
// Key implementation points:
// 1. Use @monaco-editor/react for React integration
// 2. Configure dark theme (vs-dark or custom)
// 3. Set up language detection from file extension
// 4. Handle onChange to update file store
// 5. Configure editor options (minimap, line numbers, etc.)
```

**Configuration options:**
```typescript
const editorOptions = {
  minimap: { enabled: true },
  fontSize: 14,
  fontFamily: 'JetBrains Mono, Fira Code, monospace',
  lineNumbers: 'on',
  renderWhitespace: 'selection',
  tabSize: 2,
  wordWrap: 'on',
  automaticLayout: true,
  suggestOnTriggerCharacters: true,
};
```

### Task 2.5: Implement Editor Tabs

**Component: Editor/EditorTabs.tsx**
```
Features:
- Display open files as tabs
- Active tab highlighting
- Close button on each tab
- Modified indicator (dot)
- Tab overflow handling
- Middle-click to close
```

---

## Phase 3: AI Chat Integration (Days 7-10)

### Task 3.1: Create OpenAI Service on Backend

**File: server/src/services/openai.ts**
```typescript
// Initialize OpenAI client
// Chat completion function with streaming
// Completion function for inline suggestions
// Transform function for Cmd+K
```

### Task 3.2: Set Up WebSocket Server

**File: server/src/websocket/handler.ts**
```typescript
// WebSocket connection handling
// Message routing (chat, complete, transform)
// Streaming response forwarding
// Error handling and reconnection
```

### Task 3.3: Create AI API Routes

**File: server/src/routes/ai.ts**
```typescript
// POST /api/ai/chat - Non-streaming fallback
// POST /api/ai/complete - Inline completion
// POST /api/ai/transform - Code transformation
```

### Task 3.4: Build Chat Sidebar UI

**Component: Chat/ChatSidebar.tsx**
```
Layout:
- Header with title and clear button
- Scrollable message list
- Input area at bottom
- Context indicator (current file)
```

**Component: Chat/ChatMessage.tsx**
```
Features:
- User/Assistant message styling
- Markdown rendering
- Code block with syntax highlighting
- Copy code button
- Apply to editor button
```

**Component: Chat/ChatInput.tsx**
```
Features:
- Multi-line input
- Send button
- Keyboard shortcuts (Enter to send, Shift+Enter for newline)
- Context attachment (selected code)
```

### Task 3.5: Implement WebSocket Client

**File: client/src/services/websocket.ts**
```typescript
// WebSocket connection management
// Auto-reconnection logic
// Message sending with request IDs
// Event emitter for responses
```

### Task 3.6: Create AI Store

**File: client/src/stores/aiStore.ts**
```typescript
interface AIStore {
  // State
  messages: ChatMessage[];
  isStreaming: boolean;
  currentStreamContent: string;
  
  // Actions
  sendMessage: (content: string, context?: CodeContext) => Promise<void>;
  clearChat: () => void;
  cancelStream: () => void;
}
```

### Task 3.7: Implement Streaming Display

```typescript
// Handle token-by-token display
// Smooth scrolling to bottom
// Loading indicator during generation
// Error state handling
```

---

## Phase 4: Inline Completion (Days 11-13)

### Task 4.1: Create Completion Provider

**File: client/src/components/Editor/InlineCompletion.ts**
```typescript
// Monaco inline completions provider
// Debounce logic (300ms)
// Context extraction (prefix, suffix, language)
// Ghost text rendering
```

### Task 4.2: Implement Debounced API Calls

```typescript
// Debounce utility function
// Cancel in-flight requests on new input
// Request deduplication
```

### Task 4.3: Handle Accept/Reject Mechanics

```typescript
// Tab key to accept full completion
// Cmd+Right for partial accept (word by word)
// Escape to dismiss
// Continue typing to dismiss
```

### Task 4.4: Add Completion Caching

```typescript
// Cache recent completions by context hash
// LRU cache with size limit
// Cache invalidation on file change
```

### Task 4.5: Create Editor Store for Completion State

**File: client/src/stores/editorStore.ts**
```typescript
interface EditorStore {
  // Completion state
  isCompletionLoading: boolean;
  currentCompletion: string | null;
  completionPosition: Position | null;
  
  // Actions
  requestCompletion: (context: CompletionContext) => Promise<void>;
  acceptCompletion: () => void;
  dismissCompletion: () => void;
}
```

---

## Phase 5: Cmd+K Command Palette (Days 14-16)

### Task 5.1: Create Command Palette Modal

**Component: CommandPalette/AICommandModal.tsx**
```
Layout:
- Modal overlay
- Selected code preview
- Instruction input
- Action buttons (Transform, Cancel)
- Diff preview area
```

### Task 5.2: Implement Selection Detection

```typescript
// Get current selection from Monaco
// If no selection, use current line
// Extract surrounding context
```

### Task 5.3: Build Diff Preview Component

**Component: CommandPalette/DiffView.tsx**
```
Features:
- Side-by-side or inline diff view
- Syntax highlighting
- Line numbers
- Added/removed highlighting
```

### Task 5.4: Implement Transform API Integration

```typescript
// Send selected code + instruction to backend
// Receive transformed code
// Generate diff for preview
```

### Task 5.5: Apply/Reject Workflow

```typescript
// Apply: Replace selection with transformed code
// Reject: Close modal, no changes
// Edit: Modify instruction and retry
```

### Task 5.6: Add Keyboard Shortcuts

```typescript
// Cmd+K: Open command palette
// Cmd+L: Focus chat
// Escape: Close modals
// Custom keybindings registration with Monaco
```

---

## Phase 6: Polish & Production (Days 17-20)

### Task 6.1: Settings Panel

**Component: Settings/SettingsModal.tsx**
```
Settings to include:
- API key input (stored in localStorage)
- Model selection (GPT-4, GPT-3.5)
- Editor preferences (font size, theme)
- Completion settings (enable/disable, delay)
```

### Task 6.2: Error Handling & Loading States

```typescript
// Global error boundary
// Toast notifications for errors
// Loading skeletons
// Retry mechanisms
```

### Task 6.3: Keyboard Shortcuts Guide

**Component: Help/ShortcutsModal.tsx**
```
Display all keyboard shortcuts:
- Cmd+K: AI transform
- Cmd+L: Focus chat
- Cmd+S: Save file
- Cmd+P: Quick file open
- Cmd+Shift+P: Command palette
```

### Task 6.4: Responsive Design

```typescript
// Mobile-friendly layout
// Collapsible panels on small screens
// Touch-friendly interactions
```

### Task 6.5: Performance Optimization

```typescript
// Code splitting for Monaco languages
// Lazy loading of heavy components
// Memoization of expensive renders
// Virtual scrolling for large files
```

### Task 6.6: Documentation

**Files to create:**
- `README.md` - Setup and usage guide
- `CONTRIBUTING.md` - Contribution guidelines
- `docs/API.md` - API documentation

---

## Testing Strategy

### Unit Tests
- Store actions and state updates
- Utility functions
- API service functions

### Integration Tests
- File operations with IndexedDB
- WebSocket communication
- Monaco editor interactions

### E2E Tests (Optional)
- Full user workflows
- AI feature integration

---

## Deployment Considerations

### Frontend Deployment
- Build: `npm run build`
- Deploy to: Vercel, Netlify, or CloudFlare Pages
- Environment variables for API URL

### Backend Deployment
- Deploy to: Railway, Render, or Fly.io
- Environment variables for OpenAI key
- WebSocket support required

### Environment Variables

**Frontend (.env):**
```
VITE_API_URL=http://localhost:3001
VITE_WS_URL=ws://localhost:3001
```

**Backend (.env):**
```
PORT=3001
OPENAI_API_KEY=sk-...
CORS_ORIGIN=http://localhost:5173
```

---

## Estimated Timeline

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| Phase 1 | 3 days | Project setup, basic layout |
| Phase 2 | 3 days | File system, Monaco editor |
| Phase 3 | 4 days | AI chat with streaming |
| Phase 4 | 3 days | Inline completion |
| Phase 5 | 3 days | Cmd+K commands |
| Phase 6 | 4 days | Polish, settings, docs |
| **Total** | **20 days** | **Full MVP** |

---

## Quick Start Commands

```bash
# Clone and setup
git clone <repo>
cd harshax

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your OpenAI API key

# Start development
npm run dev

# Build for production
npm run build
```
