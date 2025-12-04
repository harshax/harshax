import { useState, useEffect } from 'react';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, Plus, FilePlus, FolderPlus, X, Trash2 } from 'lucide-react';
import { useFileStore } from '../../stores/fileStore';
import { FileEntry, FileTreeNode } from '../../types';
import { initializeDefaultProject } from '../../services/storage';

interface FileExplorerProps {
  onClose: () => void;
}

export default function FileExplorer({ onClose }: FileExplorerProps) {
  const {
    currentProject,
    files,
    activeFile,
    loadProject,
    createFile,
    createFolder,
    deleteFile,
    openFile,
  } = useFileStore();

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [isCreating, setIsCreating] = useState<'file' | 'folder' | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; file: FileEntry } | null>(null);

  // Initialize project on mount
  useEffect(() => {
    async function init() {
      if (!currentProject) {
        const project = await initializeDefaultProject();
        if (project.id) {
          await loadProject(project.id);
        }
      }
    }
    init();
  }, [currentProject, loadProject]);

  // Build file tree from flat file list
  const buildFileTree = (files: FileEntry[]): FileTreeNode[] => {
    const rootFiles = files.filter((f) => !f.parentPath);
    
    const buildNode = (file: FileEntry): FileTreeNode => {
      const children = files
        .filter((f) => f.parentPath === file.path)
        .map(buildNode)
        .sort((a, b) => {
          // Folders first, then alphabetically
          if (a.isFolder && !b.isFolder) return -1;
          if (!a.isFolder && b.isFolder) return 1;
          return a.name.localeCompare(b.name);
        });

      return {
        id: file.id!,
        name: file.name,
        path: file.path,
        isFolder: file.isFolder,
        children: children.length > 0 ? children : undefined,
        isExpanded: expandedFolders.has(file.path),
      };
    };

    return rootFiles
      .map(buildNode)
      .sort((a, b) => {
        if (a.isFolder && !b.isFolder) return -1;
        if (!a.isFolder && b.isFolder) return 1;
        return a.name.localeCompare(b.name);
      });
  };

  const fileTree = buildFileTree(files);

  const toggleFolder = (path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  };

  const handleCreateItem = async () => {
    if (!newItemName.trim()) {
      setIsCreating(null);
      setNewItemName('');
      return;
    }

    try {
      if (isCreating === 'file') {
        await createFile(newItemName.trim());
      } else if (isCreating === 'folder') {
        await createFolder(newItemName.trim());
      }
    } catch (error) {
      console.error('Failed to create item:', error);
    }

    setIsCreating(null);
    setNewItemName('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCreateItem();
    } else if (e.key === 'Escape') {
      setIsCreating(null);
      setNewItemName('');
    }
  };

  const handleContextMenu = (e: React.MouseEvent, file: FileEntry) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, file });
  };

  const handleDelete = async () => {
    if (contextMenu?.file.id) {
      await deleteFile(contextMenu.file.id);
    }
    setContextMenu(null);
  };

  const renderTreeNode = (node: FileTreeNode, depth: number = 0) => {
    const file = files.find((f) => f.id === node.id);
    if (!file) return null;

    const isActive = activeFile?.id === node.id;
    const paddingLeft = depth * 12 + 8;

    return (
      <div key={node.id}>
        <div
          className={`flex items-center gap-1 py-1 px-2 cursor-pointer hover:bg-sidebar-hover ${
            isActive ? 'bg-sidebar-active' : ''
          }`}
          style={{ paddingLeft }}
          onClick={() => {
            if (node.isFolder) {
              toggleFolder(node.path);
            } else {
              openFile(file);
            }
          }}
          onContextMenu={(e) => handleContextMenu(e, file)}
        >
          {node.isFolder ? (
            <>
              {node.isExpanded ? (
                <ChevronDown size={16} className="text-sidebar-fg/60 flex-shrink-0" />
              ) : (
                <ChevronRight size={16} className="text-sidebar-fg/60 flex-shrink-0" />
              )}
              {node.isExpanded ? (
                <FolderOpen size={16} className="text-yellow-500 flex-shrink-0" />
              ) : (
                <Folder size={16} className="text-yellow-500 flex-shrink-0" />
              )}
            </>
          ) : (
            <>
              <span className="w-4" />
              <File size={16} className="text-sidebar-fg/60 flex-shrink-0" />
            </>
          )}
          <span className="truncate text-sm">{node.name}</span>
        </div>

        {node.isFolder && node.isExpanded && node.children && (
          <div>
            {node.children.map((child) => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-panel-border">
        <span className="text-xs font-semibold uppercase tracking-wider text-sidebar-fg/60">
          Explorer
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsCreating('file')}
            className="p-1 hover:bg-sidebar-hover rounded"
            title="New File"
          >
            <FilePlus size={16} />
          </button>
          <button
            onClick={() => setIsCreating('folder')}
            className="p-1 hover:bg-sidebar-hover rounded"
            title="New Folder"
          >
            <FolderPlus size={16} />
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-sidebar-hover rounded"
            title="Close Explorer"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Project name */}
      <div className="px-4 py-2 text-sm font-medium border-b border-panel-border">
        {currentProject?.name || 'No Project'}
      </div>

      {/* File tree */}
      <div className="flex-1 overflow-auto py-2">
        {/* New item input */}
        {isCreating && (
          <div className="flex items-center gap-1 px-2 py-1" style={{ paddingLeft: 8 }}>
            {isCreating === 'folder' ? (
              <Folder size={16} className="text-yellow-500 flex-shrink-0" />
            ) : (
              <File size={16} className="text-sidebar-fg/60 flex-shrink-0" />
            )}
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={handleCreateItem}
              placeholder={isCreating === 'folder' ? 'folder name' : 'file name'}
              className="flex-1 bg-editor-bg border border-accent-primary rounded px-2 py-0.5 text-sm focus:outline-none"
              autoFocus
            />
          </div>
        )}

        {/* File tree nodes */}
        {fileTree.map((node) => renderTreeNode(node))}

        {/* Empty state */}
        {files.length === 0 && !isCreating && (
          <div className="px-4 py-8 text-center text-sidebar-fg/50 text-sm">
            No files yet.
            <br />
            Click the + button to create one.
          </div>
        )}
      </div>

      {/* Context menu */}
      {contextMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setContextMenu(null)}
          />
          <div
            className="fixed z-50 bg-sidebar-bg border border-panel-border rounded shadow-lg py-1 min-w-[120px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={handleDelete}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-sidebar-hover text-red-400"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}
