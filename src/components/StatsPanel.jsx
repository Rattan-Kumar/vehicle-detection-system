import { Car, User, Bike, Truck, Activity } from 'lucide-react';

const StatsPanel = ({ counts }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'car': return <Car size={24} />;
      case 'person': return <User size={24} />;
      case 'biker': return <Bike size={24} />;
      case 'truck': return <Truck size={24} />;
      default: return <Activity size={24} />;
    }
  };

  const stats = [
    { type: 'person', label: 'Bikers' },
    { type: 'car', label: 'Cars' },
    { type: 'truck', label: 'Trucks' }
  ];

  return (
    <div className="glass-panel" style={{ height: '100%' }}>
      <div className="stats-header">
        <Activity color="var(--accent-primary)" />
        <h3 style={{ margin: 0 }}>Live Detection Stats</h3>
      </div>
      
      <div className="stats-grid">
        {stats.map(({ type, label }) => (
          <div className="stat-card" key={type}>
            <div className="stat-info">
              <div className={`stat-icon ${type}`}>
                {getIcon(type)}
              </div>
              <span className="stat-name">{label}</span>
            </div>
            <div className="stat-value">
              {counts[type] || 0}
            </div>
          </div>
        ))}
      </div>
      
      <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center' }}>
          * Counts are updated in real-time based on AI confidence &gt; 60%
        </p>
      </div>
    </div>
  );
};

export default StatsPanel;
