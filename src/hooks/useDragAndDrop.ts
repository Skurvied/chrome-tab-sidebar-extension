import { useState, useRef, useCallback } from 'react';
import { Tab, TabGroup, DraggedItemInfo, DropTargetType, PlaceholderInfo } from '../types';
import { useTabs } from '../contexts/TabsContext';

export function useDragAndDrop() {
  const { spacesData, activeSpaceId, findItemAndParent, clearAllActiveFlags } = useTabs();
  const [draggedItem, setDraggedItem] = useState<Tab | TabGroup | null>(null);
  const [draggedItemElement, setDraggedItemElement] = useState<HTMLElement | null>(null);
  const [draggedItemInitialParentInfo, setDraggedItemInitialParentInfo] = useState<DraggedItemInfo | null>(null);
  const [draggedItemWasActive, setDraggedItemWasActive] = useState(false);

  const isTargetDescendantOfDraggedGroup = useCallback((draggedGroupData: TabGroup, targetItemId: string): boolean => {
    if (!draggedGroupData || draggedGroupData.type !== 'group' || !targetItemId) {
      return false;
    }

    if (draggedGroupData.id === targetItemId) return true;

    const findInChildren = (currentItems: (Tab | TabGroup)[], idToFind: string): boolean => {
      if (!currentItems) return false;

      for (const item of currentItems) {
        if (!item) continue;
        if (item.id === idToFind) return true;
        if (item.type === 'group' && findInChildren(item.items, idToFind)) {
          return true;
        }
      }

      return false;
    };

    return findInChildren(draggedGroupData.items, targetItemId);
  }, []);

  const clearAllDragOverVisuals = useCallback(() => {
    removeDragOverPlaceholder();
    document.querySelectorAll('.drag-over-group-header').forEach(el =>
      el.classList.remove('drag-over-group-header')
    );
    document.querySelectorAll('.drag-over-group-content').forEach(el =>
      el.classList.remove('drag-over-group-content')
    );
  }, []);

  const removeDragOverPlaceholder = useCallback(() => {
    const existingPlaceholder = document.querySelector('.drag-over-placeholder');
    if (existingPlaceholder) {
      existingPlaceholder.classList.remove('visible');
      if (existingPlaceholder.parentElement) {
        existingPlaceholder.remove();
      }
    }
  }, []);

  const insertDragOverPlaceholder = useCallback((
    relativeToElement: HTMLElement,
    after: boolean = false,
    isEmptyContainer: boolean = false
  ) => {
    let placeholder = document.querySelector('.drag-over-placeholder');
    if (!placeholder) {
      placeholder = document.createElement('div');
      placeholder.className = 'drag-over-placeholder';
    }

    if (isEmptyContainer) {
      if (relativeToElement.classList.contains('drag-over-empty-group')) {
        relativeToElement.parentElement?.insertBefore(placeholder, relativeToElement);
      } else {
        relativeToElement.appendChild(placeholder);
      }
    } else if (after) {
      relativeToElement.parentNode?.insertBefore(placeholder, relativeToElement.nextSibling);
    } else {
      relativeToElement.parentNode?.insertBefore(placeholder, relativeToElement);
    }

    placeholder.classList.add('visible');
  }, []);

  const handleDragStart = useCallback((event: React.DragEvent<HTMLElement>, itemDataFromRender: Tab | TabGroup) => {
    if (!itemDataFromRender || !itemDataFromRender.id || !itemDataFromRender.type) {
      event.preventDefault();
      return;
    }

    setDraggedItem(JSON.parse(JSON.stringify(itemDataFromRender)));

    const element = event.currentTarget;
    setDraggedItemElement(element);

    const parentInfo = findItemAndParent(itemDataFromRender.id, spacesData[activeSpaceId].items);
    if (parentInfo) {
      setDraggedItemInitialParentInfo({
        item: parentInfo.item,
        parentArray: parentInfo.parentArray,
        index: parentInfo.index,
        parentGroupId: parentInfo.parentGroupId,
        itemDeepCopyForRestore: JSON.parse(JSON.stringify(parentInfo.item))
      });
    } else {
      setDraggedItemInitialParentInfo(null);
      event.preventDefault();
      return;
    }

    setDraggedItemWasActive((itemDataFromRender.type === 'tab') ?
      (itemDataFromRender as Tab).isActive || false : false);

    setTimeout(() => {
      element.classList.add('dragging');
    }, 0);

    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', itemDataFromRender.id);
  }, [activeSpaceId, findItemAndParent, spacesData]);

  const handleDragEnd = useCallback((event: React.DragEvent<HTMLElement>) => {
    if (draggedItemElement) {
      draggedItemElement.classList.remove('dragging');
    }

    clearAllDragOverVisuals();

    setDraggedItem(null);
    setDraggedItemElement(null);
    setDraggedItemInitialParentInfo(null);
    setDraggedItemWasActive(false);
  }, [clearAllDragOverVisuals, draggedItemElement]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLElement>) => {
    if (!draggedItem) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';

    const existingPlaceholder = document.querySelector('.drag-over-placeholder.visible');
    if (existingPlaceholder) {
      existingPlaceholder.classList.remove('visible');
    }

    clearAllDragOverVisuals();

    const targetElement = event.target as HTMLElement;
    const closestItemEl = targetElement.closest('.tab-item-11, .tab-group-11') as HTMLElement;
    const closestGroupHeaderEl = targetElement.closest('.group-header-11') as HTMLElement;
    const closestGroupContentEl = targetElement.closest('.group-content-11') as HTMLElement;
    const closestEmptyMsgEl = targetElement.closest('.drag-over-empty-group') as HTMLElement;

    let placeholderShownThisCycle = false;

    // Placeholder Logic
    if (closestItemEl && closestItemEl !== draggedItemElement &&
        (!draggedItemElement || !draggedItemElement.contains(closestItemEl))) {

      if (!(draggedItem.type === 'group' &&
            isTargetDescendantOfDraggedGroup(draggedItem as TabGroup, closestItemEl.dataset.itemId || ''))) {

        if (!(draggedItem.type === 'tab' && closestItemEl.dataset.itemType === 'group-header')) {
          const rect = closestItemEl.getBoundingClientRect();
          const isAfter = event.clientY > rect.top + rect.height / 2;
          insertDragOverPlaceholder(closestItemEl, isAfter);
          placeholderShownThisCycle = true;
        }
      }
    } else if (draggedItem.type === 'tab' && (closestGroupContentEl || closestEmptyMsgEl)) {
      const targetGroupContent = closestGroupContentEl || closestEmptyMsgEl?.parentElement;
      if (targetGroupContent) {
        const childItems = Array.from(targetGroupContent.children).filter(
          el => el.matches('.tab-item-11, .tab-group-11') && el !== draggedItemElement
        );

        if (childItems.length === 0 || closestEmptyMsgEl) {
          insertDragOverPlaceholder(targetGroupContent, false, true);
          placeholderShownThisCycle = true;
        } else {
          let inserted = false;
          for (const child of childItems) {
            const rect = child.getBoundingClientRect();
            if (event.clientY < rect.top + rect.height / 2) {
              insertDragOverPlaceholder(child as HTMLElement, false);
              inserted = true;
              break;
            }
          }

          if (!inserted) {
            insertDragOverPlaceholder(childItems[childItems.length - 1] as HTMLElement, true);
          }

          placeholderShownThisCycle = true;
        }
      }
    } else if (targetElement.id === 'tabListContainer11' ||
               targetElement.parentElement?.id === 'tabListContainer11') {

      const tabListContainer = document.getElementById('tabListContainer11');
      if (tabListContainer) {
        const directChildren = Array.from(tabListContainer.children).filter(
          el => el.matches('.tab-item-11, .tab-group-11') && el !== draggedItemElement
        );

        if (directChildren.length === 0) {
          insertDragOverPlaceholder(tabListContainer, false, true);
          placeholderShownThisCycle = true;
        } else {
          let inserted = false;
          for (const child of directChildren) {
            if (child === draggedItemElement ||
                (draggedItemElement && child.contains(draggedItemElement))) continue;

            const rect = child.getBoundingClientRect();
            if (event.clientY < rect.top + rect.height / 2) {
              insertDragOverPlaceholder(child as HTMLElement, false);
              inserted = true;
              break;
            }
          }

          if (!inserted) {
            insertDragOverPlaceholder(directChildren[directChildren.length - 1] as HTMLElement, true);
          }

          placeholderShownThisCycle = true;
        }
      }
    }

    // Group Highlighting (Secondary)
    if (!placeholderShownThisCycle && draggedItem.type === 'tab') {
      if (closestGroupHeaderEl && draggedItem.id !== closestGroupHeaderEl.dataset.itemId) {
        closestGroupHeaderEl.classList.add('drag-over-group-header');
      } else if (closestGroupContentEl && draggedItem.id !== closestGroupContentEl.dataset.parentItemId) {
        closestGroupContentEl.classList.add('drag-over-group-content');
      }
    }

    if (draggedItem.type === 'group' && closestItemEl) {
      if (isTargetDescendantOfDraggedGroup(
            draggedItem as TabGroup,
            closestItemEl.dataset.itemId || '')) {
        clearAllDragOverVisuals();
        return;
      }
    }
  }, [
    clearAllDragOverVisuals,
    draggedItem,
    draggedItemElement,
    insertDragOverPlaceholder,
    isTargetDescendantOfDraggedGroup
  ]);

  const handleDrop = useCallback((
    event: React.DragEvent<HTMLElement>,
    targetItemId: string,
    targetItemType: DropTargetType
  ) => {
    if (!draggedItem) return;

    event.preventDefault();
    event.stopPropagation();

    // Capture placeholder info BEFORE clearing visuals
    const placeholderElement = document.querySelector('.drag-over-placeholder.visible');
    let placeholderParentEl: HTMLElement | null = null;
    let placeholderIsNextSibling = false;
    let placeholderRelativeItemId: string | null = null;

    if (placeholderElement) {
      placeholderParentEl = placeholderElement.parentElement as HTMLElement;
      const prevSibling = placeholderElement.previousElementSibling;
      const nextSibling = placeholderElement.nextElementSibling;

      if (prevSibling &&
          (prevSibling.classList.contains('tab-item-11') ||
           prevSibling.classList.contains('tab-group-11'))) {
        placeholderIsNextSibling = true;
        placeholderRelativeItemId = (prevSibling as HTMLElement).dataset.itemId || null;
      } else if (nextSibling &&
                (nextSibling.classList.contains('tab-item-11') ||
                 nextSibling.classList.contains('tab-group-11'))) {
        placeholderIsNextSibling = false;
        placeholderRelativeItemId = (nextSibling as HTMLElement).dataset.itemId || null;
      }
    }

    clearAllDragOverVisuals();

    if (!draggedItemInitialParentInfo) {
      return;
    }

    // Find and remove the dragged item from its original location
    const sourceInfo = findItemAndParent(draggedItem.id, spacesData[activeSpaceId].items);
    if (!sourceInfo) {
      return;
    }

    const sourceParentArray = sourceInfo.parentArray;
    const sourceIndex = sourceInfo.index;

    // Create a copy of the dragged item
    const itemToInsert = JSON.parse(JSON.stringify(draggedItem));
    if (itemToInsert.type === 'tab') {
      (itemToInsert as Tab).isActive = draggedItemWasActive;
    }

    // Remove the item from its original location
    sourceParentArray.splice(sourceIndex, 1);

    // Determine the target location and insert the item
    let targetParentArray: (Tab | TabGroup)[] | null = null;
    let insertAtIndex = 0;
    let targetParentGroupId: string | null = null;

    // Handle drop based on the placeholder's position
    if (placeholderElement && placeholderParentEl) {
      if (placeholderParentEl.id === 'tabListContainer11') {
        targetParentArray = spacesData[activeSpaceId].items;
        targetParentGroupId = null;
      } else if (placeholderParentEl.classList.contains('group-content-11')) {
        targetParentGroupId = placeholderParentEl.dataset.parentItemId || null;
        const parentGroupInfo = findItemAndParent(targetParentGroupId || '', spacesData[activeSpaceId].items);
        if (parentGroupInfo && parentGroupInfo.item.type === 'group') {
          if (!(parentGroupInfo.item as TabGroup).items) {
            (parentGroupInfo.item as TabGroup).items = [];
          }
          targetParentArray = (parentGroupInfo.item as TabGroup).items;
        }
      } else if (placeholderParentEl.classList.contains('drag-over-empty-group')) {
        targetParentGroupId = placeholderParentEl.dataset.parentItemId || null;
        const parentGroupInfo = findItemAndParent(targetParentGroupId || '', spacesData[activeSpaceId].items);
        if (parentGroupInfo && parentGroupInfo.item.type === 'group') {
          if (!(parentGroupInfo.item as TabGroup).items) {
            (parentGroupInfo.item as TabGroup).items = [];
          }
          targetParentArray = (parentGroupInfo.item as TabGroup).items;
        }
      } else if (placeholderRelativeItemId) {
        const relativeItemInfo = findItemAndParent(
          placeholderRelativeItemId,
          spacesData[activeSpaceId].items
        );
        if (relativeItemInfo) {
          targetParentArray = relativeItemInfo.parentArray;
          targetParentGroupId = relativeItemInfo.parentGroupId;

          // Calculate the insertion index based on the relative item's position
          const relativeIndex = relativeItemInfo.index;
          insertAtIndex = placeholderIsNextSibling ? relativeIndex + 1 : relativeIndex;
        }
      }
    } else if (targetItemType === 'group-header' && itemToInsert.type === 'tab') {
      // Drop directly on a group header
      targetParentGroupId = targetItemId;
      const targetGroupInfo = findItemAndParent(targetParentGroupId, spacesData[activeSpaceId].items);
      if (targetGroupInfo && targetGroupInfo.item.type === 'group') {
        if (!(targetGroupInfo.item as TabGroup).items) {
          (targetGroupInfo.item as TabGroup).items = [];
        }
        targetParentArray = (targetGroupInfo.item as TabGroup).items;
        insertAtIndex = targetParentArray.length;
        (targetGroupInfo.item as TabGroup).isOpen = true;
      }
    } else if ((targetItemType === 'group-content' || targetItemType === 'group-content-empty') &&
               itemToInsert.type === 'tab') {
      // Drop in a group content area
      targetParentGroupId = targetItemId;
      const targetGroupInfo = findItemAndParent(targetParentGroupId, spacesData[activeSpaceId].items);
      if (targetGroupInfo && targetGroupInfo.item.type === 'group') {
        if (!(targetGroupInfo.item as TabGroup).items) {
          (targetGroupInfo.item as TabGroup).items = [];
        }
        targetParentArray = (targetGroupInfo.item as TabGroup).items;
        insertAtIndex = targetParentArray.length;
        (targetGroupInfo.item as TabGroup).isOpen = true;
      }
    }

    // If it's a group being dropped, make sure it's not being dropped inside itself
    if (itemToInsert.type === 'group' && targetParentGroupId) {
      if (isTargetDescendantOfDraggedGroup(itemToInsert as TabGroup, targetParentGroupId)) {
        return;
      }
    }

    // Insert the item at the target location
    if (targetParentArray) {
      insertAtIndex = Math.max(0, Math.min(insertAtIndex, targetParentArray.length));
      targetParentArray.splice(insertAtIndex, 0, itemToInsert);

      // Handle tab activation state
      if (itemToInsert.type === 'tab' && draggedItemWasActive) {
        clearAllActiveFlags();

        const newLocationOfDragged = findItemAndParent(
          itemToInsert.id,
          spacesData[activeSpaceId].items
        );
        if (newLocationOfDragged && newLocationOfDragged.item.type === 'tab') {
          (newLocationOfDragged.item as Tab).isActive = true;
        }
      }

      // Make sure the parent group is open
      if (targetParentGroupId) {
        const parentGroup = findItemAndParent(targetParentGroupId, spacesData[activeSpaceId].items);
        if (parentGroup && parentGroup.item.type === 'group') {
          (parentGroup.item as TabGroup).isOpen = true;
        }
      }
    }
  }, [
    activeSpaceId,
    clearAllActiveFlags,
    clearAllDragOverVisuals,
    draggedItem,
    draggedItemInitialParentInfo,
    draggedItemWasActive,
    findItemAndParent,
    isTargetDescendantOfDraggedGroup,
    spacesData
  ]);

  return {
    draggedItem,
    draggedItemElement,
    draggedItemInitialParentInfo,
    draggedItemWasActive,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
    clearAllDragOverVisuals,
    removeDragOverPlaceholder,
    insertDragOverPlaceholder,
    isTargetDescendantOfDraggedGroup
  };
}
