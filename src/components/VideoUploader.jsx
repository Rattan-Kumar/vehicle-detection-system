import React, { useState, useRef } from 'react';
import { UploadCloud, FileVideo } from 'lucide-react';

const VideoUploader = ({ onVideoUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const processFile = (file) => {
    if (file && file.type.startsWith('video/')) {
      const url = URL.createObjectURL(file);
      onVideoUpload(url);
    } else {
      alert('Please upload a valid video file.');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
      <h2>Upload Video for Analysis</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Select a CCTV recording or video file to identify and count objects.
      </p>

      <div
        className={`upload-container ${isDragging ? 'drag-active' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current.click()}
      >
        <UploadCloud className="upload-icon" />
        <h3 className="upload-text">Drag & Drop your video here</h3>
        <p className="upload-subtext">or click to browse from your computer</p>

        <button className="upload-button">Select Video</button>

        <input
          type="file"
          accept="video/*"
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem', color: 'var(--text-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileVideo size={20} />
          <span>Supports MP4, WebM, Ogg</span>
        </div>
      </div>
    </div>
  );
};

export default VideoUploader;
