import { useState, useEffect } from 'react';
import { SpacesData, Tab, TabGroup } from '../types';
import { mockSpacesData } from '../data/mockData';

export function useChromeTabsData() {
  const [spacesData, setSpacesData] = useState<SpacesData>(mockSpacesData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTabsData = async () => {
      try {
        setIsLoading(true);

        // Check if we're running in a Chrome extension context
        if (typeof chrome !== 'undefined' && chrome.storage) {
          const storedData = await chrome.storage.local.get('tabsData');

          if (storedData.tabsData) {
            // Transform Chrome's tab data into our app's format
            const transformedData = transformChromeTabsData(storedData.tabsData);
            setSpacesData(transformedData);
          } else {
            // If no data exists yet, trigger data collection
            if (chrome.runtime && chrome.runtime.sendMessage) {
              chrome.runtime.sendMessage({ type: 'REQUEST_TABS_DATA' });
            }
          }
        } else {
          // We're running in development mode, use mock data
          console.log('Using mock data (not running as Chrome extension)');
        }
      } catch (err) {
        console.error('Error fetching tabs data:', err);
        setError('Failed to load tabs data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTabsData();

    // Listen for updates from the background script
    const messageListener = (message: any) => {
      if (message.type === 'TABS_DATA_UPDATED') {
        fetchTabsData();
      }
    };

    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.onMessage.addListener(messageListener);
    }

    return () => {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.onMessage.removeListener(messageListener);
      }
    };
  }, []);

  // Function to transform Chrome's tab data format to our app's format
  const transformChromeTabsData = (chromeData: any): SpacesData => {
    const result: SpacesData = {};

    // Create a "Windows" space
    result.windows = {
      id: "windows",
      name: "Windows",
      icon: "window-maximize",
      color: "#3b82f6",
      items: []
    };

    // Process each window
    chromeData.windows.forEach((window: chrome.windows.Window, windowIndex: number) => {
      const windowGroup: TabGroup = {
        id: `window-${window.id}`,
        type: "group",
        name: `Window ${windowIndex + 1}${window.incognito ? ' (Incognito)' : ''}`,
        color: "#8b5cf6",
        isOpen: true,
        items: []
      };

      // Add ungrouped tabs first
      if (window.tabs) {
        const ungroupedTabs = window.tabs.filter(tab => tab.groupId === chrome.tabGroups.TAB_GROUP_ID_NONE);

        ungroupedTabs.forEach(tab => {
          const tabItem: Tab = {
            id: `tab-${tab.id}`,
            type: "tab",
            title: tab.title || "Untitled Tab",
            url: tab.url || "",
            favicon: tab.favIconUrl || "",
            isActive: tab.active,
            isPinned: tab.pinned,
            isAudible: tab.audible || false
          };

          windowGroup.items.push(tabItem);
        });
      }

      // Process tab groups in this window
      const windowGroups = chromeData.groups.filter((group: chrome.tabGroups.TabGroup) =>
        window.tabs?.some(tab => tab.groupId === group.id)
      );

      windowGroups.forEach((group: chrome.tabGroups.TabGroup) => {
        const groupTabs = window.tabs?.filter(tab => tab.groupId === group.id) || [];

        if (groupTabs.length > 0) {
          const tabGroupItem: TabGroup = {
            id: `group-${group.id}`,
            type: "group",
            name: group.title || "Unnamed Group",
            color: group.color || "#6c757d",
            isOpen: true,
            items: groupTabs.map(tab => ({
              id: `tab-${tab.id}`,
              type: "tab",
              title: tab.title || "Untitled Tab",
              url: tab.url || "",
              favicon: tab.favIconUrl || "",
              isActive: tab.active,
              isPinned: tab.pinned,
              isAudible: tab.audible || false
            }))
          };

          windowGroup.items.push(tabGroupItem);
        }
      });

      result.windows.items.push(windowGroup);
    });

    // Keep any existing custom spaces from mock data or previous state
    // (In a real implementation, you might store these in chrome.storage)
    return { ...mockSpacesData, ...result };
  };

  const updateChromeTabs = async (action: string, data: any) => {
    if (typeof chrome === 'undefined' || !chrome.tabs) {
      console.log('Chrome APIs not available, action not performed:', action);
      return;
    }

    try {
      switch (action) {
        case 'ACTIVATE_TAB':
          // Extract the actual Chrome tab ID from our internal ID format
          const tabId = parseInt(data.id.replace('tab-', ''));
          await chrome.tabs.update(tabId, { active: true });
          break;

        case 'CLOSE_TAB':
          const closeTabId = parseInt(data.id.replace('tab-', ''));
          await chrome.tabs.remove(closeTabId);
          break;

        case 'CREATE_GROUP':
          // Create a new tab group with the selected tabs
          const tabIds = data.tabIds.map((id: string) => parseInt(id.replace('tab-', '')));
          await chrome.tabs.group({ tabIds });
          break;

        case 'RENAME_GROUP':
          const groupId = parseInt(data.id.replace('group-', ''));
          await chrome.tabGroups.update(groupId, { title: data.newName });
          break;

        default:
          console.log('Unknown action:', action);
      }
    } catch (err) {
      console.error(`Error performing action ${action}:`, err);
      setError(`Failed to perform action: ${err}`);
    }
  };

  return {
    spacesData,
    isLoading,
    error,
    updateChromeTabs
  };
}
