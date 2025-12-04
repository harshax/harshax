import { create } from 'zustand';
import { FileEntry, Project, getLanguageFromFilename } from '../types';
import { db } from '../services/storage';

interface FileStore {
  // State
  currentProject: Project | null;
  files: FileEntry[];
  openFiles: FileEntry[];
  activeFile: FileEntry | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  createProject: (name: string) => Promise<Project>;
  loadProject: (id: number) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
  getAllProjects: () => Promise<Project[]>;

  createFile: (name: string, parentPath?: string, content?: string) => Promise<FileEntry>;
  createFolder: (name: string, parentPath?: string) => Promise<FileEntry>;
  updateFile: (id: number, content: string) => Promise<void>;
  renameFile: (id: number, newName: string) => Promise<void>;
  deleteFile: (id: number) => Promise<void>;

  openFile: (file: FileEntry) => void;
  closeFile: (id: number) => void;
  setActiveFile: (file: FileEntry | null) => void;

  clearError: () => void;
}

export const useFileStore = create<FileStore>((set, get) => ({
  currentProject: null,
  files: [],
  openFiles: [],
  activeFile: null,
  isLoading: false,
  error: null,

  createProject: async (name: string) => {
    set({ isLoading: true, error: null });
    try {
      const project: Project = {
        name,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const id = await db.projects.add(project);
      const newProject = { ...project, id };
      set({ currentProject: newProject, files: [], openFiles: [], activeFile: null, isLoading: false });
      return newProject;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  loadProject: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const project = await db.projects.get(id);
      if (!project) {
        throw new Error('Project not found');
      }
      const files = await db.files.where('projectId').equals(id).toArray();
      set({ currentProject: project, files, openFiles: [], activeFile: null, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  deleteProject: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await db.files.where('projectId').equals(id).delete();
      await db.projects.delete(id);
      const { currentProject } = get();
      if (currentProject?.id === id) {
        set({ currentProject: null, files: [], openFiles: [], activeFile: null });
      }
      set({ isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  getAllProjects: async () => {
    try {
      return await db.projects.toArray();
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  createFile: async (name: string, parentPath?: string, content: string = '') => {
    const { currentProject, files } = get();
    if (!currentProject?.id) {
      throw new Error('No project selected');
    }

    set({ isLoading: true, error: null });
    try {
      const path = parentPath ? `${parentPath}/${name}` : name;
      const language = getLanguageFromFilename(name);

      const file: FileEntry = {
        projectId: currentProject.id,
        path,
        name,
        content,
        language,
        isFolder: false,
        parentPath: parentPath || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const id = await db.files.add(file);
      const newFile = { ...file, id };
      set({ files: [...files, newFile], isLoading: false });
      return newFile;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  createFolder: async (name: string, parentPath?: string) => {
    const { currentProject, files } = get();
    if (!currentProject?.id) {
      throw new Error('No project selected');
    }

    set({ isLoading: true, error: null });
    try {
      const path = parentPath ? `${parentPath}/${name}` : name;

      const folder: FileEntry = {
        projectId: currentProject.id,
        path,
        name,
        content: '',
        language: 'plaintext',
        isFolder: true,
        parentPath: parentPath || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const id = await db.files.add(folder);
      const newFolder = { ...folder, id };
      set({ files: [...files, newFolder], isLoading: false });
      return newFolder;
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
      throw error;
    }
  },

  updateFile: async (id: number, content: string) => {
    const { files, openFiles, activeFile } = get();
    
    try {
      await db.files.update(id, { content, updatedAt: new Date() });
      
      const updateFileInList = (list: FileEntry[]) =>
        list.map((f) => (f.id === id ? { ...f, content, updatedAt: new Date() } : f));

      set({
        files: updateFileInList(files),
        openFiles: updateFileInList(openFiles),
        activeFile: activeFile?.id === id ? { ...activeFile, content, updatedAt: new Date() } : activeFile,
      });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  renameFile: async (id: number, newName: string) => {
    const { files, openFiles, activeFile } = get();
    const file = files.find((f) => f.id === id);
    if (!file) return;

    try {
      const newPath = file.parentPath ? `${file.parentPath}/${newName}` : newName;
      const language = file.isFolder ? 'plaintext' : getLanguageFromFilename(newName);

      await db.files.update(id, { name: newName, path: newPath, language, updatedAt: new Date() });

      const updateFileInList = (list: FileEntry[]) =>
        list.map((f) =>
          f.id === id ? { ...f, name: newName, path: newPath, language, updatedAt: new Date() } : f
        );

      set({
        files: updateFileInList(files),
        openFiles: updateFileInList(openFiles),
        activeFile:
          activeFile?.id === id
            ? { ...activeFile, name: newName, path: newPath, language, updatedAt: new Date() }
            : activeFile,
      });
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  deleteFile: async (id: number) => {
    const { files, openFiles, activeFile } = get();
    const file = files.find((f) => f.id === id);
    if (!file) return;

    try {
      // If it's a folder, delete all children
      if (file.isFolder) {
        const childPaths = files
          .filter((f) => f.path.startsWith(file.path + '/'))
          .map((f) => f.id!);
        await db.files.bulkDelete([id, ...childPaths]);
        set({
          files: files.filter((f) => f.id !== id && !childPaths.includes(f.id!)),
          openFiles: openFiles.filter((f) => f.id !== id && !childPaths.includes(f.id!)),
          activeFile: activeFile?.id === id || childPaths.includes(activeFile?.id!) ? null : activeFile,
        });
      } else {
        await db.files.delete(id);
        set({
          files: files.filter((f) => f.id !== id),
          openFiles: openFiles.filter((f) => f.id !== id),
          activeFile: activeFile?.id === id ? null : activeFile,
        });
      }
    } catch (error) {
      set({ error: (error as Error).message });
      throw error;
    }
  },

  openFile: (file: FileEntry) => {
    if (file.isFolder) return;
    
    const { openFiles } = get();
    const isAlreadyOpen = openFiles.some((f) => f.id === file.id);
    
    if (!isAlreadyOpen) {
      set({ openFiles: [...openFiles, file], activeFile: file });
    } else {
      set({ activeFile: file });
    }
  },

  closeFile: (id: number) => {
    const { openFiles, activeFile } = get();
    const newOpenFiles = openFiles.filter((f) => f.id !== id);
    
    if (activeFile?.id === id) {
      const currentIndex = openFiles.findIndex((f) => f.id === id);
      const newActiveFile = newOpenFiles[currentIndex] || newOpenFiles[currentIndex - 1] || null;
      set({ openFiles: newOpenFiles, activeFile: newActiveFile });
    } else {
      set({ openFiles: newOpenFiles });
    }
  },

  setActiveFile: (file: FileEntry | null) => {
    set({ activeFile: file });
  },

  clearError: () => {
    set({ error: null });
  },
}));
