import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [currentTab, setCurrentTab] = useState(null);
  const [videoCount, setVideoCount] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [intervalId, setIntervalId] = useState(null);

  useEffect(() => {
    // Get current tab information
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      setCurrentTab(tabs[0]);
    });
  }, []);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh && currentTab) {
      const id = setInterval(() => {
        removePopup();
        playAndFullscreenVideos();
      }, 5000); // 5 seconds

      setIntervalId(id);

      return () => {
        if (id) {
          clearInterval(id);
        }
      };
    } else if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
  }, [autoRefresh, currentTab]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId]);

  const removePopup = async () => {
    if (!currentTab) return;

    try {
      await chrome.scripting.executeScript({
        target: { tabId: currentTab.id },
        function: () => {
          console.info("🚫 Checking for popup dialogs...");
          
          // Remove dialog containers
          const dialogContainer = document.querySelector(".fc-dialog-container");
          if (dialogContainer) {
            console.log("✅ Found and removed popup dialog");
            dialogContainer.remove();
            return 1; // Return 1 to indicate popup was removed
          } else {
            console.log("ℹ️ No popup dialogs found");
            return 0;
          }
        },
      });
    } catch (error) {
      console.error("Failed to remove popup:", error);
    }
  };

 

  const playAndFullscreenVideos = async () => {
    if (!currentTab) return;

    try {
      await chrome.scripting.executeScript({
        target: { tabId: currentTab.id },
        function: () => {
          // This console.log will appear in the webpage's console
          console.info("🎥 Playing and fullscreening videos");
          
          // This function runs with user gesture context
          const videos = document.querySelectorAll("video");
          let actionCount = 0;

          videos.forEach(async (video) => {
            try {
              console.log(`🎬 Trying to play video ${actionCount + 1}`);
              
              // Try to play the video
              await video.play();
              console.log(`✅ Video ${actionCount + 1} started playing`);

              // Try to go fullscreen on the first video only
              if (actionCount === 0) {
                console.log("🔍 Requesting fullscreen for first video");
                await video.requestFullscreen();
                console.log("✅ Fullscreen activated");
              }

              actionCount++;
            } catch (error) {
              console.log(`❌ Could not play/fullscreen video ${actionCount + 1}:`, error);
              actionCount++;
            }
          });

          console.log(`🎯 Processed ${actionCount} video(s) total`);
          return actionCount;
        },
      });
    } catch (error) {
      console.error("Failed to inject video script:", error);
    }
  };

  const reloadPage = () => {
    if (currentTab) {
      chrome.tabs.reload(currentTab.id);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Video Refresher</h1>
        <p>Refresh videos on the current page</p>
      </header>

      <main>
        {currentTab && (
          <div className="tab-info">
            <p>
              <strong>Current page:</strong>
            </p>
            <p className="url">{currentTab.url}</p>
          </div>
        )}

        <div className="actions">
           

          <button
            className="play-btn"
            onClick={()=>{
              removePopup();
              playAndFullscreenVideos();
            }}
            disabled={!currentTab}
          >
            ▶️ Play & Fullscreen
          </button>

          <button
            className={
              autoRefresh ? "auto-refresh-btn active" : "auto-refresh-btn"
            }
            onClick={() => setAutoRefresh(!autoRefresh)}
            disabled={!currentTab}
          >
            {autoRefresh ? "⏹️ Stop Auto-Refresh" : "🔁 Auto-Refresh (5s)"}
          </button>

          <button
            className="secondary-btn"
            onClick={reloadPage}
            disabled={!currentTab}
          >
            🔃 Reload Page
          </button>
        </div>

        {autoRefresh && (
          <div className="status auto-status">
            <p>🔄 Auto-refreshing every 5 seconds...</p>
          </div>
        )}

        {videoCount > 0 && (
          <div className="status">
            <p>✅ Refreshed {videoCount} video(s)</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
