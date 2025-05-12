import { useState, useEffect, useCallback } from 'react';
import { Tab, TabGroup, ContextMenuAction } from '../types';
import { useTabs } from '../contexts/TabsContext';

export function useContextMenu() {
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [contextMenuActions, setContextMenuActions] = useState<ContextMenuAction[]>([]);
  const [currentContextItem, setCurrentContextItem] = useState<Tab | TabGroup | null>(null);

  const { deleteItem, toggleGroupOpen } = useTabs();

  const generateMenuActions = useCallback((item: Tab | TabGroup): ContextMenuAction[] => {
    if (item.type === 'tab') {
      return [
        { label: 'Open Tab', icon: 'fa-external-link-alt', action: 'open-tab' },
        { label: 'Rename Tab', icon: 'fa-pencil-alt', action: 'rename-tab' },
        { label: 'Close Tab', icon: 'fa-times', action: 'close-tab', divider: true }
      ];
    } else {
      return [
        { label: 'Rename Group', icon: 'fa-edit', action: 'rename-group' },
        {
          label: item.isOpen ? 'Collapse Group' : 'Expand Group',
          icon: item.isOpen ? 'fa-folder-open' : 'fa-folder',
          action: 'toggle-group'
        },
        { label: 'Delete Group', icon: 'fa-trash-alt', action: 'delete-group', divider: true }
      ];
    }
  }, []);

  const showContextMenu = useCallback((event: React.MouseEvent, item: Tab | TabGroup) => {
    event.preventDefault();
    event.stopPropagation();

    setCurrentContextItem(item);
    setContextMenuActions(generateMenuActions(item));

    const { clientX, clientY } = event;
    const { innerWidth, innerHeight } = window;

    // We'll calculate exact position in the UI component based on menu width/height
    setContextMenuPosition({ x: clientX, y: clientY });
    setContextMenuVisible(true);
  }, [generateMenuActions]);

  const hideContextMenu = useCallback(() => {
    setContextMenuVisible(false);
    setCurrentContextItem(null);
  }, []);

  const handleContextAction = useCallback((
    action: string,
    onRenameStart?: (id: string, type: string) => void
  ) => {
    if (!currentContextItem) return;

    switch (action) {
      case 'open-tab':
        // In a real app, this would actually open the tab
        alert(`Opening tab: ${(currentContextItem as Tab).title}`);
        break;

      case 'rename-tab':
      case 'rename-group':
        if (onRenameStart) {
          onRenameStart(currentContextItem.id, currentContextItem.type);
        }
        break;

      case 'close-tab':
        deleteItem(currentContextItem.id);
        break;

      case 'toggle-group':
        toggleGroupOpen(currentContextItem.id);
        break;

      case 'delete-group':
        if (confirm(`Are you sure you want to delete the group "${(currentContextItem as TabGroup).name}" and all its contents?`)) {
          deleteItem(currentContextItem.id);
        }
        break;
    }

    hideContextMenu();
  }, [currentContextItem, deleteItem, hideContextMenu, toggleGroupOpen]);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (contextMenuVisible) {
        const target = e.target as HTMLElement;
        if (!target.closest('.context-menu')) {
          hideContextMenu();
        }
      }
    };

    document.addEventListener('click', handleDocumentClick);

    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [contextMenuVisible, hideContextMenu]);

  // Close context menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && contextMenuVisible) {
        hideContextMenu();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenuVisible, hideContextMenu]);

  return {
    contextMenuVisible,
    contextMenuPosition,
    contextMenuActions,
    currentContextItem,
    showContextMenu,
    hideContextMenu,
    handleContextAction
  };
}
