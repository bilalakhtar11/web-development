import React from 'react';
import { Menu } from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const connectionStatus = useAgentStore((state) => state.connectionStatus);

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'API Connected';
      case 'reconnecting':
        return 'Reconnecting';
      case 'disconnected':
        return 'API Offline';
      default:
        return 'Unknown';
    }
  };

  return (
    <header className="main-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={onToggleSidebar} aria-label="Toggle Sidebar">
          <Menu size={24} />
        </button>
        <h1 className="header-title">AI Orchestrator</h1>
      </div>
      
      <div className="header-right">
        <div className="connection-pill">
          <span className={`connection-dot ${connectionStatus}`}></span>
          <span>{getStatusText()}</span>
        </div>
      </div>
    </header>
  );
};
