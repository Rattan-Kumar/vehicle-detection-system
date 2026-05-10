import React, { useState, useCallback } from 'react';
import VideoAnalyzer from './VideoAnalyzer';
import StatsPanel from './StatsPanel';
import { ArrowLeft, Download } from 'lucide-react';

const Dashboard = ({ videoUrl, onReset }) => {
  const [counts, setCounts] = useState({ car: 0, person: 0, biker: 0, truck: 0 });
  const [isVideoEnded, setIsVideoEnded] = useState(false);

  // Use useCallback to prevent unnecessary re-renders of the child components
  const handleCountsUpdate = useCallback((newCounts) => {
    setCounts(newCounts);
  }, []);

  const handleVideoEnd = useCallback(() => {
    setIsVideoEnded(true);
  }, []);

  const handleDownloadCSV = () => {
    // Generate CSV content
    const csvRows = [];
    csvRows.push(['Object Class', 'Total Count']);

    for (const [key, value] of Object.entries(counts)) {
      if (key === 'biker') continue; // Skip redundant biker key
      let formattedKey = key.charAt(0).toUpperCase() + key.slice(1);
      if (key === 'person') formattedKey = 'Bikers';
      if (key === 'car') formattedKey = 'Cars';
      if (key === 'truck') formattedKey = 'Trucks';
      csvRows.push([formattedKey, value]);
    }

    // Add total timestamp
    csvRows.push([]);
    csvRows.push(['Generated At', new Date().toLocaleString()]);

    const csvString = csvRows.map(row => row.join(',')).join('\n');

    // Trigger download
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `omnisight-results-${new Date().getTime()}.csv`;
    document.body.appendChild(a);
    a.click();

    // Cleanup
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  };

  return (
    <div style={{ width: '100%' }}>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn-secondary" onClick={onReset} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ArrowLeft size={18} />
          Upload Different Video
        </button>

        {isVideoEnded && (
          <button
            onClick={handleDownloadCSV}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              background: 'var(--success)', color: 'white',
              padding: '0.75rem 1.5rem', borderRadius: 'var(--border-radius-md)',
              fontWeight: '500', border: 'none', cursor: 'pointer'
            }}
          >
            <Download size={18} />
            Download Results (CSV)
          </button>
        )}
      </div>

      <div className="dashboard-layout">
        <div>
          <VideoAnalyzer
            videoUrl={videoUrl}
            onCountsUpdate={handleCountsUpdate}
            onVideoEnd={handleVideoEnd}
          />
        </div>
        <div>
          <StatsPanel counts={counts} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
