// Set up the side panel when the extension is installed
chrome.runtime.onInstalled.addListener(() => {
  // Configure the side panel to open our extension
  chrome.sidePanel.setOptions({
    path: 'index.html',
    enabled: true
  });
});

// Open the side panel when the extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ tabId: tab.id });
});

// Listen for tab events to update our tab manager data
chrome.tabs.onCreated.addListener(async (tab) => {
  updateTabsData();
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    updateTabsData();
  }
});

chrome.tabs.onRemoved.addListener(async (tabId, removeInfo) => {
  updateTabsData();
});

chrome.tabGroups.onCreated.addListener(async (group) => {
  updateTabsData();
});

chrome.tabGroups.onUpdated.addListener(async (group) => {
  updateTabsData();
});

chrome.tabGroups.onRemoved.addListener(async (groupId) => {
  updateTabsData();
});

// Function to update tab data in storage
async function updateTabsData() {
  try {
    // Get all windows
    const windows = await chrome.windows.getAll({ populate: true });

    // Get all tab groups
    const groups = await chrome.tabGroups.query({});

    // Organize the data
    const tabsData = {
      windows,
      groups,
      lastUpdated: Date.now()
    };

    // Store in local storage
    await chrome.storage.local.set({ tabsData });

    // Notify the side panel that data has been updated
    chrome.runtime.sendMessage({ type: 'TABS_DATA_UPDATED' });
  } catch (error) {
    console.error('Error updating tabs data:', error);
  }
}
