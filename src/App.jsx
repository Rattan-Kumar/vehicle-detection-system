import React, { useState } from 'react';
import VideoUploader from './components/VideoUploader';
import Dashboard from './components/Dashboard';
import './styles/components.css'; // Import specific component styles
// index.css is imported in main.jsx by default in Vite React template

function App() {
  const [videoUrl, setVideoUrl] = useState(null);

  const handleVideoUpload = (url) => {
    setVideoUrl(url);
  };

  const handleReset = () => {
    // Revoke object URL to avoid memory leaks
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    setVideoUrl(null);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>OmniSight AI</h1>
        <p>Real-time video object detection and tracking</p>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {!videoUrl ? (
          <VideoUploader onVideoUpload={handleVideoUpload} />
        ) : (
          <Dashboard videoUrl={videoUrl} onReset={handleReset} />
        )}
      </main>
      
      <footer style={{ marginTop: 'auto', textAlign: 'center', padding: '2rem 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        <p>Powered by TensorFlow.js and COCO-SSD Model</p>
      </footer>
    </div>
  );
}

export default App;
