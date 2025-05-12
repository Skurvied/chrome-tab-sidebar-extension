export interface Tab {
  id: string;
  type: 'tab';
  title: string;
  url: string;
  favicon: string;
  isActive?: boolean;
  isPinned?: boolean;
  isAudible?: boolean;
}

export interface TabGroup {
  id: string;
  type: 'group';
  name: string;
  color: string;
  isOpen: boolean;
  items: (Tab | TabGroup)[];
}

export interface Space {
  id: string;
  name: string;
  icon: string;
  color: string;
  items: (Tab | TabGroup)[];
}

export interface SpacesData {
  [key: string]: Space;
}

export interface DraggedItemInfo {
  item: Tab | TabGroup;
  parentArray: (Tab | TabGroup)[];
  index: number;
  parentGroupId: string | null;
  itemDeepCopyForRestore: Tab | TabGroup;
}

export type DropTargetType = 'tab' | 'group-header' | 'group-content' | 'group-content-empty';

export interface PlaceholderInfo {
  parentElement: HTMLElement;
  isNextSibling: boolean;
  relativeItemId: string | null;
  isEmptyContainer: boolean;
}

export interface ContextMenuAction {
  label: string;
  icon: string;
  action: string;
  divider?: boolean;
}
