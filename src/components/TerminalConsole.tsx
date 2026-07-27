import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Maximize2, Minimize2, Trash2 } from 'lucide-react';
import { useAgentStore } from '../store/useAgentStore';

export const TerminalConsole: React.FC = () => {
  const logs = useAgentStore((state) => state.logs);
  
  // Set logs in store manually if we want to clear, or we can just access set from zustand.
  // Since we want a clear button, we can call useAgentStore.setState({ logs: [] }) directly!
  // This is a simple and clean way to clear the logs without modifying the interface excessively.
  const handleClearLogs = () => {
    useAgentStore.setState({ logs: [] });
  };

  const [isExpanded, setIsExpanded] = useState(false);
  const consoleBodyRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logic
  useEffect(() => {
    if (consoleBodyRef.current) {
      consoleBodyRef.current.scrollTop = consoleBodyRef.current.scrollHeight;
    }
  }, [logs]);

  // Helper to format agent tag
  const formatTag = (agentId: string) => {
    switch (agentId) {
      case 'system':
        return { text: '[SYS]', className: 'system' };
      case 'alpha':
        return { text: '[n-ALPHA]', className: 'alpha' };
      case 'beta':
        return { text: '[E-BETA]', className: 'beta' };
      case 'gamma':
        return { text: '[D-G]', className: 'gamma' };
      default:
        return { text: `[${agentId.toUpperCase()}]`, className: 'system' };
    }
  };

  // Helper to style message based on keywords or log type
  const getMessageClass = (message: string, type: string) => {
    if (message.includes('CRITICAL') || message.includes('ERROR') || type === 'error') {
      return 'error';
    }
    if (message.includes('WARNING') || message.includes('PAUSE') || type === 'warning') {
      return 'warning';
    }
    if (message.includes('OK') || message.includes('complete') || message.includes('successful') || type === 'success') {
      return 'success';
    }
    return 'info';
  };

  return (
    <div className={`system-console ${isExpanded ? 'expanded' : ''}`}>
      <div className="console-header">
        <div className="console-title-area">
          <Terminal size={16} />
          <span className="console-title">System Console</span>
          <div className="live-indicator">
            <span className="live-dot"></span>
            <span>LIVE</span>
          </div>
        </div>

        <div className="console-actions">
          <button
            className="console-action-btn"
            onClick={handleClearLogs}
            title="Clear Console"
            aria-label="Clear Console"
          >
            <Trash2 size={14} />
          </button>
          <button
            className="console-action-btn"
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Minimize Console' : 'Maximize Console'}
            aria-label={isExpanded ? 'Minimize Console' : 'Maximize Console'}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      <div className="console-body" ref={consoleBodyRef}>
        {logs.length === 0 ? (
          <div className="log-entry" style={{ color: 'var(--text-muted)' }}>
            <span className="log-message">Console cleared. Awaiting logs...</span>
          </div>
        ) : (
          logs.map((log) => {
            const tagInfo = formatTag(log.agentId);
            return (
              <div className="log-entry" key={log.id}>
                <span className="log-timestamp">{log.timestamp}</span>
                <span className={`log-tag ${tagInfo.className}`}>{tagInfo.text}</span>
                <span className={`log-message ${getMessageClass(log.message, log.type)}`}>
                  {log.message}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
