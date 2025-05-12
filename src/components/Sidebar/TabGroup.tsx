import React, { useState } from 'react';
import { TabGroup as TabGroupType, Tab as TabType } from '../../types';
import { useTabs } from '../../contexts/TabsContext';
import { useDragAndDrop } from '../../hooks/useDragAndDrop';
import { useContextMenu } from '../../hooks/useContextMenu';
import Tab from './Tab';

interface TabGroupProps {
  group: TabGroupType;
  level: number;
  isRenaming: boolean;
  onRenameStart: (id: string, type: string) => void;
}

function TabGroup({ group, level, isRenaming, onRenameStart }: TabGroupProps) {
  const { toggleGroupOpen } = useTabs();
  const {
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
    isTargetDescendantOfDraggedGroup
  } = useDragAndDrop();

  const { showContextMenu } = useContextMenu();
  const [dragOverState, setDragOverState] = useState<'none' | 'header' | 'content'>('none');

  const groupContentId = `group-content-${group.id}`;

  const handleHeaderClick = (event: React.MouseEvent) => {
    if (isRenaming ||
        event.target instanceof HTMLButtonElement ||
        (event.target as HTMLElement).closest('.group-actions')?.contains(event.target as HTMLElement) ||
        (event.target as HTMLElement).closest('.rename-input')) {
      return;
    }

    toggleGroupOpen(group.id);
  };

  const handleDragEnter = (event: React.DragEvent, target: 'header' | 'content') => {
    event.preventDefault();
    event.stopPropagation();

    if (isRenaming) return;

    // Check if there's a visible placeholder
    const visiblePlaceholder = document.querySelector('.drag-over-placeholder.visible');
    if (visiblePlaceholder) return;

    setDragOverState(target);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setDragOverState('none');
    }
  };

  return (
    <div
      className="tab-group-11"
      data-item-id={group.id}
      data-item-type="group"
      draggable={!isRenaming}
      onDragStart={(e) => !isRenaming && handleDragStart(e, group)}
      onDragEnd={handleDragEnd}
    >
      <div
        className={`group-header-11 ${dragOverState === 'header' ? 'drag-over-group-header' : ''}`}
        data-level={level}
        aria-controls={groupContentId}
        aria-expanded={group.isOpen}
        data-item-id={group.id}
        data-item-type="group-header"
        onClick={handleHeaderClick}
        onContextMenu={(e) => !isRenaming && showContextMenu(e, group)}
        onDragOver={handleDragOver}
        onDragEnter={(e) => handleDragEnter(e, 'header')}
        onDragLeave={handleDragLeave}
        onDrop={(e) => {
          e.stopPropagation();
          setDragOverState('none');
          if (!isRenaming) {
            handleDrop(e, group.id, 'group-header');
          }
        }}
      >
        <div className="group-name-container">
          <span className="group-name-display">{group.name}</span>
        </div>
        <div className="group-actions">
          <span
            className="group-color-indicator-11"
            style={{ backgroundColor: group.color || '#6c757d' }}
          ></span>
          <i className={`fas ${group.isOpen ? 'fa-chevron-down' : 'fa-chevron-up'}`}></i>
        </div>
      </div>

      <div
        className={`group-content-11 ${dragOverState === 'content' ? 'drag-over-group-content' : ''}`}
        id={groupContentId}
        style={{ display: group.isOpen ? 'block' : 'none' }}
        data-parent-item-id={group.id}
        data-item-type="group-content"
        onDragOver={handleDragOver}
        onDragEnter={(e) => handleDragEnter(e, 'content')}
        onDragLeave={handleDragLeave}
        onDrop={(e) => {
          e.stopPropagation();
          setDragOverState('none');
          if (!isRenaming) {
            handleDrop(e, group.id, 'group-content');
          }
        }}
      >
        {group.items && group.items.length > 0 ? (
          group.items.map((item) => {
            if (item.type === 'tab') {
              return (
                <Tab
                  key={item.id}
                  tab={item as TabType}
                  isRenaming={isRenaming}
                  onRenameStart={onRenameStart}
                />
              );
            } else if (item.type === 'group') {
              return (
                <TabGroup
                  key={item.id}
                  group={item as TabGroupType}
                  level={level + 1}
                  isRenaming={isRenaming}
                  onRenameStart={onRenameStart}
                />
              );
            }
            return null;
          })
        ) : group.isOpen ? (
          <div
            className="text-xs text-center py-2 text-gray-500 italic drag-over-empty-group"
            data-parent-item-id={group.id}
            style={{ minHeight: '20px' }}
            onDragOver={handleDragOver}
            onDrop={(e) => {
              e.stopPropagation();
              if (!isRenaming) {
                handleDrop(e, group.id, 'group-content-empty');
              }
            }}
          >
            Drop tab here
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default TabGroup;
