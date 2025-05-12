import { useState, useCallback } from 'react';
import { useTabs } from '../contexts/TabsContext';

export function useRenaming() {
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameItemId, setRenameItemId] = useState<string | null>(null);
  const [renameItemType, setRenameItemType] = useState<'tab' | 'group' | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');

  const { renameItem, spacesData, activeSpaceId } = useTabs();

  const findItemInNestedStructure = useCallback((items: any[], id: string): any => {
    for (const item of items) {
      if (item.id === id) {
        return item;
      }

      if (item.type === 'group' && item.items) {
        const found = findItemInNestedStructure(item.items, id);
        if (found) return found;
      }
    }

    return null;
  }, []);

  const startRenaming = useCallback((itemId: string, itemType: string) => {
    if (isRenaming) return;

    setIsRenaming(true);
    setRenameItemId(itemId);
    setRenameItemType(itemType as 'tab' | 'group');

    // Get current name from item
    const items = spacesData[activeSpaceId].items;
    const found = findItemInNestedStructure(items, itemId);

    if (found) {
      if (itemType === 'tab') {
        setRenameInputValue(found.title);
      } else {
        setRenameInputValue(found.name);
      }
    }
  }, [activeSpaceId, findItemInNestedStructure, isRenaming, spacesData]);

  const finishRenaming = useCallback((save: boolean) => {
    if (!isRenaming || !renameItemId || !renameItemType) return;

    if (save && renameInputValue.trim() !== '') {
      renameItem(renameItemId, renameInputValue.trim(), renameItemType);
    }

    setIsRenaming(false);
    setRenameItemId(null);
    setRenameItemType(null);
    setRenameInputValue('');
  }, [isRenaming, renameItem, renameInputValue, renameItemId, renameItemType]);

  const handleRenameKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      finishRenaming(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      finishRenaming(false);
    }
  }, [finishRenaming]);

  return {
    isRenaming,
    renameItemId,
    renameItemType,
    renameInputValue,
    setRenameInputValue,
    startRenaming,
    finishRenaming,
    handleRenameKeyDown
  };
}
