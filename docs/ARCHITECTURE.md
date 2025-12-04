# HarshaX - Web-based Cursor Clone Architecture

## Overview

HarshaX is a web-based AI-powered code editor inspired by Cursor, featuring:
- Monaco Editor for VS Code-like editing experience
- AI Chat sidebar for conversational coding assistance
- Inline code completion powered by OpenAI
- Cmd+K command palette for AI-powered code transformations
- Browser-based file storage using IndexedDB

## System Architecture

```mermaid
graph TB
    subgraph Frontend [React Frontend]
        UI[Main UI Layout]
        ME[Monaco Editor]
        CS[Chat Sidebar]
        CP[Command Palette]
        FE[File Explorer]
        IC[Inline Completion Provider]
    end

    subgraph State [State Management]
        FS[File Store - Zustand]
        AS[AI Store]
        ES[Editor Store]
    end

    subgraph Storage [Browser Storage]
        IDB[(IndexedDB)]
        LS[(LocalStorage)]
    end

    subgraph Backend [Node.js Backend]
        API[Express API Server]
        OAI[OpenAI Service]
        WS[WebSocket Server]
    end

    subgraph External [External Services]
        OPENAI[OpenAI API]
    end

    UI --> ME
    UI --> CS
    UI --> FE
    ME --> IC
    ME --> CP

    ME --> ES
    CS --> AS
    FE --> FS

    FS --> IDB
    AS --> LS

    CS --> API
    IC --> API
    CP --> API

    API --> OAI
    OAI --> OPENAI
    WS --> CS
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React 18 + TypeScript | UI framework |
| Editor | Monaco Editor | Code editing |
| Styling | Tailwind CSS | Utility-first CSS |
| State | Zustand | Lightweight state management |
| Storage | Dexie.js + IndexedDB | Client-side file persistence |
| Backend | Node.js + Express | API server |
| AI | OpenAI API | GPT-4/GPT-3.5 for completions and chat |
| Real-time | WebSocket | Streaming AI responses |
| Build | Vite | Fast development and bundling |

## Project Structure

```
harshax/
├── docs/
│   └── ARCHITECTURE.md
├── client/                    # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Editor/
│   │   │   │   ├── MonacoEditor.tsx
│   │   │   │   ├── InlineCompletion.tsx
│   │   │   │   └── EditorTabs.tsx
│   │   │   ├── Chat/
│   │   │   │   ├── ChatSidebar.tsx
│   │   │   │   ├── ChatMessage.tsx
│   │   │   │   └── ChatInput.tsx
│   │   │   ├── FileExplorer/
│   │   │   │   ├── FileTree.tsx
│   │   │   │   └── FileItem.tsx
│   │   │   ├── CommandPalette/
│   │   │   │   ├── CommandPalette.tsx
│   │   │   │   └── AICommandModal.tsx
│   │   │   └── Layout/
│   │   │       ├── MainLayout.tsx
│   │   │       ├── Sidebar.tsx
│   │   │       └── StatusBar.tsx
│   │   ├── hooks/
│   │   │   ├── useAI.ts
│   │   │   ├── useFiles.ts
│   │   │   └── useEditor.ts
│   │   ├── stores/
│   │   │   ├── fileStore.ts
│   │   │   ├── editorStore.ts
│   │   │   └── aiStore.ts
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── storage.ts
│   │   │   └── websocket.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── utils/
│   │   │   └── helpers.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
├── server/                    # Node.js backend
│   ├── src/
│   │   ├── routes/
│   │   │   ├── ai.ts
│   │   │   └── health.ts
│   │   ├── services/
│   │   │   └── openai.ts
│   │   ├── middleware/
│   │   │   ├── auth.ts
│   │   │   └── rateLimit.ts
│   │   ├── websocket/
│   │   │   └── handler.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
├── package.json               # Root workspace
├── .env.example
└── README.md
```

## Component Deep Dives

### 1. Monaco Editor Integration

The Monaco Editor is the heart of the application, providing VS Code-like editing capabilities.

```mermaid
graph LR
    subgraph Monaco Integration
        ME[Monaco Editor Instance]
        LP[Language Providers]
        IC[Inline Completion Provider]
        CM[Context Menu Extensions]
        KB[Keybinding Extensions]
    end

    ME --> LP
    ME --> IC
    ME --> CM
    ME --> KB

    IC --> |Debounced Request| API[Backend API]
    API --> |Completion| IC
```

**Key Features:**
- Multi-file tab support
- Syntax highlighting for 50+ languages
- IntelliSense and autocomplete
- Custom inline completion provider for AI suggestions
- Keyboard shortcuts (Cmd+K, Cmd+L for chat)

**Implementation Notes:**
```typescript
// Inline completion provider registration
monaco.languages.registerInlineCompletionsProvider('*', {
  provideInlineCompletions: async (model, position, context, token) => {
    // Debounce and call OpenAI API
    // Return ghost text suggestions
  }
});
```

### 2. AI Chat Sidebar

A conversational interface for interacting with the AI assistant.

```mermaid
sequenceDiagram
    participant User
    participant Chat as Chat Sidebar
    participant WS as WebSocket
    participant Server as Backend
    participant OpenAI

    User->>Chat: Types message
    User->>Chat: Includes code context
    Chat->>WS: Send message + context
    WS->>Server: Forward request
    Server->>OpenAI: Stream completion
    OpenAI-->>Server: Token stream
    Server-->>WS: Forward tokens
    WS-->>Chat: Display streaming
    Chat-->>User: See response build
```

**Features:**
- Streaming responses for real-time feedback
- Code block rendering with syntax highlighting
- Apply code suggestions directly to editor
- Conversation history persistence
- Context awareness (current file, selection)

### 3. Inline Code Completion

Ghost text suggestions that appear as you type, similar to GitHub Copilot.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Typing: User types
    Typing --> Debouncing: Wait 300ms
    Debouncing --> Typing: More typing
    Debouncing --> Requesting: Timeout
    Requesting --> Displaying: Response received
    Requesting --> Idle: Error/Cancel
    Displaying --> Accepted: Tab key
    Displaying --> Rejected: Escape/Continue typing
    Accepted --> Idle
    Rejected --> Idle
```

**Implementation Strategy:**
- Debounce user input (300ms delay)
- Send context: current line, surrounding lines, file type
- Display as ghost text (dimmed, italic)
- Tab to accept, Escape to dismiss
- Partial acceptance with Cmd+Right

### 4. Cmd+K Command Palette

AI-powered code transformation interface.

```mermaid
flowchart TD
    A[User selects code] --> B[Press Cmd+K]
    B --> C[Modal appears with input]
    C --> D[User types instruction]
    D --> E[Send to AI with context]
    E --> F[AI generates transformation]
    F --> G{Show diff preview}
    G --> |Accept| H[Apply changes]
    G --> |Reject| I[Close modal]
    G --> |Edit| D
```

**Features:**
- Selection-aware (operates on selected code or current line)
- Natural language instructions
- Diff preview before applying
- Common operations: refactor, explain, fix, optimize
- History of recent commands

### 5. IndexedDB File Storage

Browser-based file system using Dexie.js for IndexedDB abstraction.

```mermaid
erDiagram
    PROJECT ||--o{ FILE : contains
    PROJECT {
        string id PK
        string name
        datetime createdAt
        datetime updatedAt
    }
    FILE {
        string id PK
        string projectId FK
        string path
        string name
        string content
        string language
        datetime createdAt
        datetime updatedAt
    }
    SETTINGS {
        string key PK
        json value
    }
    CHAT_HISTORY {
        string id PK
        string projectId FK
        json messages
        datetime createdAt
    }
```

**Storage Schema:**
```typescript
// Dexie.js schema
const db = new Dexie('HarshaXDB');
db.version(1).stores({
  projects: '++id, name, createdAt',
  files: '++id, projectId, path, name',
  settings: 'key',
  chatHistory: '++id, projectId, createdAt'
});
```

## API Design

### Backend Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/ai/chat | Send chat message, receive streaming response |
| POST | /api/ai/complete | Get inline completion suggestions |
| POST | /api/ai/transform | Transform code based on instruction |
| GET | /api/health | Health check |

### Request/Response Formats

**Chat Request:**
```typescript
interface ChatRequest {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
  context: {
    currentFile?: string;
    selectedCode?: string;
    language?: string;
  };
  stream: boolean;
}
```

**Completion Request:**
```typescript
interface CompletionRequest {
  prefix: string;      // Code before cursor
  suffix: string;      // Code after cursor
  language: string;
  filename: string;
  maxTokens?: number;
}
```

**Transform Request:**
```typescript
interface TransformRequest {
  code: string;
  instruction: string;
  language: string;
  context?: string;    // Surrounding code for context
}
```

### WebSocket Events

```typescript
// Client -> Server
interface WSMessage {
  type: 'chat' | 'complete' | 'transform';
  payload: ChatRequest | CompletionRequest | TransformRequest;
  requestId: string;
}

// Server -> Client
interface WSResponse {
  type: 'token' | 'complete' | 'error';
  requestId: string;
  payload: string | { error: string };
}
```

## OpenAI Integration

### Model Selection Strategy

| Feature | Model | Reasoning |
|---------|-------|-----------|
| Chat | gpt-4-turbo | Best reasoning for complex questions |
| Inline Completion | gpt-3.5-turbo | Fast, cost-effective for short completions |
| Code Transform | gpt-4-turbo | Accurate for refactoring tasks |

### Prompt Engineering

**System Prompt for Chat:**
```
You are an expert programming assistant integrated into a code editor. 
You help developers write, understand, debug, and improve code.
When providing code, use markdown code blocks with language identifiers.
Be concise but thorough. Explain your reasoning when helpful.
```

**Completion Prompt Template:**
```
Complete the following {language} code. Only provide the completion, no explanation.
File: {filename}

{prefix}<CURSOR>{suffix}
```

**Transform Prompt Template:**
```
Transform the following {language} code according to this instruction: {instruction}

Original code:
```{language}
{code}
```

Provide only the transformed code, no explanation.
```

## Security Considerations

1. **API Key Protection**
   - Never expose OpenAI API key to frontend
   - All AI requests go through backend
   - Use environment variables

2. **Rate Limiting**
   - Implement per-user rate limits
   - Debounce frontend requests
   - Queue management for high load

3. **Input Validation**
   - Sanitize all user inputs
   - Limit request sizes
   - Validate file paths

4. **CORS Configuration**
   - Strict origin policies
   - Credentials handling

## Performance Optimizations

1. **Editor Performance**
   - Virtual scrolling for large files
   - Web Workers for syntax highlighting
   - Lazy loading of language features

2. **AI Response Caching**
   - Cache common completions
   - Deduplicate in-flight requests
   - Local storage for recent suggestions

3. **Bundle Optimization**
   - Code splitting by route
   - Dynamic imports for Monaco languages
   - Tree shaking unused features

## Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Project setup with Vite + React + TypeScript
- [ ] Basic layout with resizable panels
- [ ] Monaco Editor integration
- [ ] File explorer with IndexedDB storage
- [ ] Basic file CRUD operations

### Phase 2: AI Chat (Week 2)
- [ ] Backend API setup with Express
- [ ] OpenAI service integration
- [ ] WebSocket server for streaming
- [ ] Chat sidebar UI
- [ ] Streaming message display
- [ ] Code block rendering

### Phase 3: Inline Completion (Week 3)
- [ ] Monaco inline completion provider
- [ ] Debounced API calls
- [ ] Ghost text rendering
- [ ] Accept/reject mechanics
- [ ] Completion caching

### Phase 4: Cmd+K Commands (Week 4)
- [ ] Command palette UI
- [ ] Selection detection
- [ ] Transform API endpoint
- [ ] Diff preview component
- [ ] Apply/reject workflow

### Phase 5: Polish (Week 5)
- [ ] Settings panel
- [ ] Keyboard shortcuts
- [ ] Error handling
- [ ] Loading states
- [ ] Responsive design
- [ ] Documentation

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| OpenAI API costs | High | Implement usage limits, caching, use gpt-3.5 where possible |
| Monaco bundle size | Medium | Dynamic imports, code splitting |
| IndexedDB limits | Low | Implement file size limits, cleanup old projects |
| Streaming complexity | Medium | Use established WebSocket libraries, fallback to polling |
| Browser compatibility | Low | Target modern browsers only, use feature detection |

## Future Enhancements

1. **Multi-file Context** - Include related files in AI context
2. **Git Integration** - Connect to GitHub for version control
3. **Collaborative Editing** - Real-time collaboration with CRDT
4. **Custom AI Models** - Support for local LLMs via Ollama
5. **Extensions API** - Plugin system for custom features
6. **Terminal Integration** - Embedded terminal with AI assistance
