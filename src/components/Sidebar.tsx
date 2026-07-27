import React, { useEffect, useState } from 'react';
import { Bot, Terminal, Activity, TrendingUp, Cpu } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, activeTab, setActiveTab }) => {
  // Fluctuating stats for realism
  const [memory, setMemory] = useState(2.4);
  const [tokens, setTokens] = useState(42.1);

  useEffect(() => {
    const interval = setInterval(() => {
      // Memory fluctuates around 2.4 GB
      setMemory((prev) => {
        const delta = (Math.random() - 0.5) * 0.1;
        const next = prev + delta;
        return parseFloat(Math.max(2.1, Math.min(2.9, next)).toFixed(2));
      });

      // Tokens increase slowly and fluctuate
      setTokens((prev) => {
        const delta = (Math.random() - 0.3) * 0.5; // slight bias upwards
        const next = prev + delta;
        return parseFloat(Math.max(38.0, Math.min(65.0, next)).toFixed(1));
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'fleet', name: 'Fleet Status', icon: Bot },
    { id: 'logs', name: 'System Logs', icon: Terminal },
    { id: 'health', name: 'API Health', icon: Activity },
    { id: 'metrics', name: 'Metrics', icon: TrendingUp },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-top">
        <div className="sidebar-header">
          <div className="brand-section">
            <div className="brand-icon-wrapper">
              <Cpu size={24} />
            </div>
            <div className="brand-text">
              <h2>Orchestrator v1.0</h2>
              <p>All Systems Nominal</p>
            </div>
          </div>
          <div className="uptime-label">Uptime: 99.9%</div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`nav-item ${isActive ? 'active' : ''}`}
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <div className="system-health-title">System Health</div>

        <div className="health-metric">
          <div className="metric-label-row">
            <span className="metric-name">Memory</span>
            <span className="metric-value">{memory}GB / 8GB</span>
          </div>
          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill success"
              style={{ width: `${(memory / 8) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="health-metric">
          <div className="metric-label-row">
            <span className="metric-name">Token Consumption</span>
            <span className="metric-value warning">{tokens}k / 100k</span>
          </div>
          <div className="progress-bar-bg">
            <div
              className="progress-bar-fill warning"
              style={{ width: `${(tokens / 100) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </aside>
  );
};
