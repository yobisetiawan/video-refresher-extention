chrome.runtime.onInstalled.addListener(() => {
  console.log("Video Refresher Extension installed!");
  
  // Create context menu
  chrome.contextMenus.create({
    id: "refreshVideos",
    title: "Refresh all videos",
    contexts: ["page", "video"]
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "refreshVideos") {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: refreshAllVideos
    });
  }
});

// Function to be injected into pages
function refreshAllVideos() {
  const videos = document.querySelectorAll('video');
  let refreshedCount = 0;
  
  videos.forEach(video => {
    video.load();
    refreshedCount++;
  });
  
  // Show notification to user
  if (refreshedCount > 0) {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 10px 20px;
      border-radius: 4px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      font-size: 14px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;
    notification.textContent = `Refreshed ${refreshedCount} video(s)`;
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }
  
  return refreshedCount;
}
