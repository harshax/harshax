# HarshaX

A web-based AI-powered code editor inspired by Cursor, featuring AI chat, inline code completion, and Cmd+K commands.

## Features

- **Monaco Editor** - VS Code-like editing experience with syntax highlighting for 50+ languages
- **AI Chat Sidebar** - Conversational coding assistance with streaming responses
- **Inline Code Completion** - Ghost text suggestions powered by OpenAI
- **Cmd+K Commands** - AI-powered code transformations with diff preview
- **Browser-based Storage** - IndexedDB for persistent file storage

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Editor**: Monaco Editor
- **State Management**: Zustand
- **Storage**: Dexie.js (IndexedDB)
- **Backend**: Node.js, Express, WebSocket
- **AI**: OpenAI API (GPT-4, GPT-3.5)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- OpenAI API key

### Installation

```bash
# Clone the repository
git clone https://github.com/harshax/harshax.git
cd harshax

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your OpenAI API key

# Also copy client environment
cp .env.example client/.env
```

### Development

```bash
# Start both client and server in development mode
npm run dev

# Or start them separately
npm run dev:client  # Frontend at http://localhost:5173
npm run dev:server  # Backend at http://localhost:3001
```

### Production Build

```bash
# Build both client and server
npm run build
```

## Project Structure

```
harshax/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── stores/        # Zustand stores
│   │   ├── services/      # API and storage services
│   │   └── types/         # TypeScript types
│   └── ...
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   └── websocket/     # WebSocket handlers
│   └── ...
└── docs/                   # Documentation
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd+K` | Open AI command palette |
| `Cmd+L` | Focus chat sidebar |
| `Cmd+S` | Save current file |
| `Cmd+P` | Quick file open |
| `Tab` | Accept inline completion |
| `Escape` | Dismiss completion/close modal |

## Environment Variables

### Server

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `OPENAI_API_KEY` | Your OpenAI API key | Required |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |

### Client

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:3001` |
| `VITE_WS_URL` | WebSocket URL | `ws://localhost:3001` |

## License

MIT
