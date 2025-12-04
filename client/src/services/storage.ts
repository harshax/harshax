import Dexie, { Table } from 'dexie';
import { Project, FileEntry, ChatMessage, Settings, defaultSettings } from '../types';

// Database schema
class HarshaXDatabase extends Dexie {
  projects!: Table<Project, number>;
  files!: Table<FileEntry, number>;
  chatHistory!: Table<{ id?: number; projectId: number; messages: ChatMessage[]; createdAt: Date }, number>;
  settings!: Table<{ key: string; value: unknown }, string>;

  constructor() {
    super('HarshaXDB');
    
    this.version(1).stores({
      projects: '++id, name, createdAt',
      files: '++id, projectId, path, name, parentPath',
      chatHistory: '++id, projectId, createdAt',
      settings: 'key',
    });
  }
}

export const db = new HarshaXDatabase();

// Settings helpers
export async function getSetting<K extends keyof Settings>(key: K): Promise<Settings[K]> {
  const setting = await db.settings.get(key);
  if (setting) {
    return setting.value as Settings[K];
  }
  return defaultSettings[key];
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  await db.settings.put({ key, value });
}

export async function getAllSettings(): Promise<Settings> {
  const settings = await db.settings.toArray();
  const result = { ...defaultSettings };
  
  for (const setting of settings) {
    if (setting.key in defaultSettings) {
      (result as Record<string, unknown>)[setting.key] = setting.value;
    }
  }
  
  return result;
}

export async function setAllSettings(settings: Partial<Settings>): Promise<void> {
  const entries = Object.entries(settings);
  await db.settings.bulkPut(
    entries.map(([key, value]) => ({ key, value }))
  );
}

// Chat history helpers
export async function saveChatHistory(projectId: number, messages: ChatMessage[]): Promise<void> {
  const existing = await db.chatHistory.where('projectId').equals(projectId).first();
  
  if (existing) {
    await db.chatHistory.update(existing.id!, { messages, createdAt: new Date() });
  } else {
    await db.chatHistory.add({ projectId, messages, createdAt: new Date() });
  }
}

export async function loadChatHistory(projectId: number): Promise<ChatMessage[]> {
  const history = await db.chatHistory.where('projectId').equals(projectId).first();
  return history?.messages || [];
}

export async function clearChatHistory(projectId: number): Promise<void> {
  await db.chatHistory.where('projectId').equals(projectId).delete();
}

// Initialize default project if none exists
export async function initializeDefaultProject(): Promise<Project> {
  const projects = await db.projects.toArray();
  
  if (projects.length === 0) {
    const defaultProject: Project = {
      name: 'My Project',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    const id = await db.projects.add(defaultProject);
    const project = { ...defaultProject, id };
    
    // Create a welcome file
    await db.files.add({
      projectId: id,
      path: 'welcome.md',
      name: 'welcome.md',
      content: `# Welcome to HarshaX! 🚀

This is an AI-powered code editor inspired by Cursor.

## Features

- **AI Chat** - Press \`Cmd+L\` to open the AI chat sidebar
- **Inline Completion** - Get AI-powered code suggestions as you type
- **Cmd+K Commands** - Select code and press \`Cmd+K\` for AI transformations

## Getting Started

1. Create a new file using the file explorer on the left
2. Start coding and watch the AI assist you
3. Use the chat to ask questions about your code

Happy coding!
`,
      language: 'markdown',
      isFolder: false,
      parentPath: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    
    return project;
  }
  
  return projects[0];
}
