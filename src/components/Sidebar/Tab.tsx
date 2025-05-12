import React from 'react';
import { Tab as TabType } from '../../types';
import { useTabs } from '../../contexts/TabsContext';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useContextMenu } from '../../hooks/useContextMenu';

interface TabProps {
  tab: TabType;
  isRenaming: boolean;
  onRenameStart: (id: string, type: string) => void;
}

function Tab({ tab, isRenaming, onRenameStart }: TabProps) {
  const { deleteItem, clearAllActiveFlags, updateItem } = useTabs();
  const {
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop
  } = useDragAndDrop();

  const { showContextMenu } = useContextMenu();

  const faviconUrl = tab.favicon
    ? `https://www.google.com/s2/favicons?domain=${tab.favicon}&sz=32`
    : 'https://placehold.co/32x32/35393e/b0b0b0?text=?';

  const handleTabClick = (event: React.MouseEvent) => {
    if (isRenaming || event.target instanceof HTMLButtonElement ||
        (event.target as HTMLElement).closest('.tab-actions-11')?.contains(event.target as HTMLElement) ||
        (event.target as HTMLElement).closest('.rename-input')) {
      return;
    }

    clearAllActiveFlags();
    updateItem(tab.id, { ...tab, isActive: true });
  };

  const handleCloseTab = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (isRenaming) return;
    deleteItem(tab.id);
  };

  return (
    <div
      className={`tab-item-11 ${tab.isActive ? 'active' : ''}`}
      data-item-id={tab.id}
      data-item-type="tab"
      data-url={tab.url}
      draggable={!isRenaming}
      onClick={handleTabClick}
      onDragStart={(e) => !isRenaming && handleDragStart(e, tab)}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDrop={(e) => !isRenaming && handleDrop(e, tab.id, 'tab')}
      onContextMenu={(e) => !isRenaming && showContextMenu(e, tab)}
    >
      <img
        src={faviconUrl}
        alt="Favicon"
        className="favicon-11"
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'https://placehold.co/32x32/35393e/b0b0b0?text=X';
          (e.target as HTMLImageElement).onerror = null;
        }}
      />
      <div className="tab-title-container">
        <span className="tab-title-display">{tab.title}</span>
      </div>
      <div className="status-icons-11">
        {tab.isPinned && <i className="fas fa-thumbtack" title="Pinned"></i>}
        {tab.isAudible && <i className="fas fa-volume-up" title="Playing audio"></i>}
      </div>
      <div className="tab-actions-11">
        <button
          title="Close Tab"
          data-action="close-tab"
          onClick={handleCloseTab}
        >
          <i className="fas fa-times"></i>
        </button>
      </div>
    </div>
  );
}

export default Tab;
