import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Space, Tab, TabGroup, SpacesData } from '../types';
import { mockSpacesData } from '../data/mockData';

interface TabsContextType {
  spacesData: SpacesData;
  activeSpaceId: string;
  setActiveSpaceId: (id: string) => void;
  findItemAndParent: (itemId: string, items: (Tab | TabGroup)[]) => any;
  updateItem: (itemId: string, updates: Partial<Tab | TabGroup>) => void;
  deleteItem: (itemId: string) => void;
  addTabToGroup: (groupId: string, tab: Tab) => void;
  moveItem: (itemId: string, targetId: string, position: 'before' | 'after' | 'inside') => void;
  clearAllActiveFlags: () => void;
  toggleGroupOpen: (groupId: string) => void;
  renameItem: (itemId: string, newName: string, itemType: 'tab' | 'group') => void;
  createNewTab: (groupId?: string) => void;
  createNewGroup: (parentGroupId?: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

export function TabsProvider({ children }: { children: ReactNode }) {
  const [spacesData, setSpacesData] = useState<SpacesData>(mockSpacesData);
  const [activeSpaceId, setActiveSpaceId] = useState('work');

  type FindItemAndParentResult = {
    item: Tab | TabGroup;
    parentArray: (Tab | TabGroup)[];
    index: number;
    parentGroupId: string | null;
  } | null;

  const findItemAndParent = useCallback(
    (
      itemId: string,
      items: (Tab | TabGroup)[],
      parentArray: (Tab | TabGroup)[] | undefined = undefined,
      parentGroupId: string | null = null
    ): FindItemAndParentResult => {
      if (!items || !Array.isArray(items)) return null;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (!item) continue;

        if (item.id === itemId) {
          return {
            item,
            parentArray: parentArray || items,
            index: i,
            parentGroupId,
          };
        }

        if (item.type === "group" && item.items) {
          const foundInGroup = findItemAndParent(
            itemId,
            item.items,
            item.items,
            item.id
          );
          if (foundInGroup) return foundInGroup;
        }
      }

      return null;
    },
    []
  );

  const updateItem = useCallback((itemId: string, updates: Partial<Tab | TabGroup>) => {
    setSpacesData(prevData => {
      const newData = { ...prevData };
      const found = findItemAndParent(itemId, newData[activeSpaceId].items);

      if (found) {
        let updatedItem: Tab | TabGroup;
        if (found.item.type === 'tab') {
          updatedItem = { ...(found.item as Tab), ...(updates as Partial<Tab>) };
        } else {
          updatedItem = { ...(found.item as TabGroup), ...(updates as Partial<TabGroup>) };
        }
        found.parentArray[found.index] = updatedItem;
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  const deleteItem = useCallback((itemId: string) => {
    setSpacesData(prevData => {
      const newData = { ...prevData };
      const found = findItemAndParent(itemId, newData[activeSpaceId].items);

      if (found) {
        found.parentArray.splice(found.index, 1);
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  const addTabToGroup = useCallback((groupId: string, tab: Tab) => {
    setSpacesData(prevData => {
      const newData = { ...prevData };
      const found = findItemAndParent(groupId, newData[activeSpaceId].items);

      if (found && found.item.type === 'group') {
        if (!found.item.items) {
          found.item.items = [];
        }
        // Only push if the item is a valid Tab
        if (tab.type === 'tab') {
          found.item.items.push(tab);
        }
        found.item.isOpen = true;
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  const moveItem = useCallback((itemId: string, targetId: string, position: 'before' | 'after' | 'inside') => {
    setSpacesData(prevData => {
      const newData = { ...prevData };
      const sourceFound = findItemAndParent(itemId, newData[activeSpaceId].items);

      if (!sourceFound) return prevData;

      const item = { ...sourceFound.item };
      sourceFound.parentArray.splice(sourceFound.index, 1);

      if (position === 'inside') {
        const targetFound = findItemAndParent(targetId, newData[activeSpaceId].items);
        if (targetFound && targetFound.item.type === 'group') {
          if (!targetFound.item.items) targetFound.item.items = [];
          targetFound.item.items.push(item);
          targetFound.item.isOpen = true;
        }
      } else {
        const targetFound = findItemAndParent(targetId, newData[activeSpaceId].items);
        if (targetFound) {
          const insertIndex = position === 'after' ? targetFound.index + 1 : targetFound.index;
          targetFound.parentArray.splice(insertIndex, 0, item);
        }
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  const clearAllActiveFlags = useCallback(() => {
    const clearFlags = (items: (Tab | TabGroup)[]) => {
      items.forEach(item => {
        if (!item) return;
        if (item.type === 'tab') {
          (item as Tab).isActive = false;
        } else if (item.type === 'group' && item.items) {
          clearFlags(item.items);
        }
      });
    };

    setSpacesData(prevData => {
      const newData = { ...prevData };
      clearFlags(newData[activeSpaceId].items);
      return newData;
    });
  }, [activeSpaceId]);

  const toggleGroupOpen = useCallback((groupId: string) => {
    setSpacesData(prevData => {
      const newData = { ...prevData };
      const found = findItemAndParent(groupId, newData[activeSpaceId].items);

      if (found && found.item.type === 'group') {
        found.item.isOpen = !found.item.isOpen;
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  const renameItem = useCallback((itemId: string, newName: string, itemType: 'tab' | 'group') => {
    setSpacesData(prevData => {
      const newData = { ...prevData };
      const found = findItemAndParent(itemId, newData[activeSpaceId].items);

      if (found) {
        if (itemType === 'tab' && found.item.type === 'tab') {
          found.item.title = newName;
        } else if (itemType === 'group' && found.item.type === 'group') {
          found.item.name = newName;
        }
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  const createNewTab = useCallback((groupId?: string) => {
    const newTab: Tab = {
      id: `tab-${Date.now()}`,
      type: 'tab',
      title: 'New Tab',
      url: 'about:blank',
      favicon: '',
      isActive: false
    };

    setSpacesData(prevData => {
      const newData = { ...prevData };

      if (groupId) {
        const found = findItemAndParent(groupId, newData[activeSpaceId].items);
        if (found && found.item.type === 'group') {
          if (!found.item.items) found.item.items = [];
          found.item.items.push(newTab);
          found.item.isOpen = true;
        }
      } else {
        newData[activeSpaceId].items.push(newTab);
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  const createNewGroup = useCallback((parentGroupId?: string) => {
    const newGroup: TabGroup = {
      id: `group-${Date.now()}`,
      type: 'group',
      name: 'New Group',
      color: '#6c757d',
      isOpen: true,
      items: []
    };

    setSpacesData(prevData => {
      const newData = { ...prevData };

      if (parentGroupId) {
        const found = findItemAndParent(parentGroupId, newData[activeSpaceId].items);
        if (found && found.item.type === 'group') {
          if (!found.item.items) found.item.items = [];
          found.item.items.push(newGroup);
          found.item.isOpen = true;
        }
      } else {
        newData[activeSpaceId].items.push(newGroup);
      }

      return newData;
    });
  }, [activeSpaceId, findItemAndParent]);

  return (
    <TabsContext.Provider value={{
      spacesData,
      activeSpaceId,
      setActiveSpaceId,
      findItemAndParent,
      updateItem,
      deleteItem,
      addTabToGroup,
      moveItem,
      clearAllActiveFlags,
      toggleGroupOpen,
      renameItem,
      createNewTab,
      createNewGroup
    }}>
      {children}
    </TabsContext.Provider>
  );
}

export function useTabs() {
  const context = useContext(TabsContext);
  if (context === undefined) {
    throw new Error('useTabs must be used within a TabsProvider');
  }
  return context;
}
