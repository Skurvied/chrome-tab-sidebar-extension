import React, { useState } from 'react';
import { useTabs } from '../../contexts/TabsContext';
import TabGroup from './TabGroup';
import Tab from './Tab';
import ContextMenu from '../ContextMenu/ContextMenu';

function SpaceContent() {
  const { spacesData, activeSpaceId, createNewTab, createNewGroup, renameItem } = useTabs();
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameItemId, setRenameItemId] = useState<string | null>(null);
  const [renameItemType, setRenameItemType] = useState<'tab' | 'group' | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');

  const activeSpace = spacesData[activeSpaceId];

  if (!activeSpace) {
    return <div className="p-4 text-sm text-gray-500">Space not found.</div>;
  }

  const handleSearchInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      alert(`Searching for: ${(e.target as HTMLInputElement).value} (Not Implemented)`);
    }
  };

  const handleRenameStart = (itemId: string, itemType: string) => {
    if (isRenaming) return;

    setIsRenaming(true);
    setRenameItemId(itemId);
    setRenameItemType(itemType as 'tab' | 'group');

    // Get current name from item
    const items = activeSpace.items;
    const found = findItemInNestedStructure(items, itemId);

    if (found) {
      if (itemType === 'tab') {
        setRenameInputValue(found.title);
      } else {
        setRenameInputValue(found.name);
      }

      // Focus will be handled by the component after rendering
    }
  };

  const handleRenameComplete = (save: boolean) => {
    if (!isRenaming || !renameItemId || !renameItemType) return;

    if (save && renameInputValue.trim() !== '') {
      renameItem(renameItemId, renameInputValue.trim(), renameItemType);
    }

    setIsRenaming(false);
    setRenameItemId(null);
    setRenameItemType(null);
    setRenameInputValue('');
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleRenameComplete(true);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleRenameComplete(false);
    }
  };

  const findItemInNestedStructure = (items: any[], id: string): any => {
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
  };

  return (
    <>
      <div className="sidedrawer-header-11">
        <h2 id="currentSpaceName">{activeSpace.name}</h2>
      </div>

      <div className="sidebar-actions-panel-11">
        <input
          type="text"
          id="searchInputSidebar-11"
          placeholder="Search in this Space..."
          onKeyDown={handleSearchInput}
        />
        <button
          title="New Tab"
          id="newTabBtnSidebar-11"
          onClick={() => createNewTab()}
        >
          <i className="fas fa-plus"></i>
        </button>
      </div>

      <div className="new-group-divider-integrated-11">
        <button id="newGroupBtnIntegrated-11" onClick={() => createNewGroup()}>
          <i className="fas fa-folder-plus"></i> New Group
        </button>
      </div>

      <div className="tab-list-container-11" id="tabListContainer11">
        {activeSpace.items.map((item) => {
          if (item.type === 'tab') {
            return (
              <Tab
                key={item.id}
                tab={item}
                isRenaming={isRenaming && renameItemId === item.id}
                onRenameStart={handleRenameStart}
              />
            );
          } else if (item.type === 'group') {
            return (
              <TabGroup
                key={item.id}
                group={item}
                level={0}
                isRenaming={isRenaming && renameItemId === item.id}
                onRenameStart={handleRenameStart}
              />
            );
          }
          return null;
        })}

        {isRenaming && renameItemId && renameItemType && (
          <div className="rename-overlay">
            <input
              type="text"
              className="rename-input"
              value={renameInputValue}
              onChange={(e) => setRenameInputValue(e.target.value)}
              onBlur={() => handleRenameComplete(true)}
              onKeyDown={handleRenameKeyDown}
              autoFocus
            />
          </div>
        )}
      </div>

      <div className="sidedrawer-footer-11">
        <button title="Settings" id="settingsBtnFooter-11">
          <i className="fas fa-cog"></i>
        </button>
      </div>

      <ContextMenu onRenameStart={handleRenameStart} />
    </>
  );
}

export default SpaceContent;
