import React from 'react';
import { Pause, Play, Square, Trash2 } from 'lucide-react';
import type { Agent } from '../types';
import { useAgentStore } from '../store/useAgentStore';

interface AgentCardProps {
  agent: Agent;
}

export const AgentCard: React.FC<AgentCardProps> = ({ agent }) => {
  const executeAgentAction = useAgentStore((state) => state.executeAgentAction);

  const handleMainAction = () => {
    if (agent.status === 'running') {
      executeAgentAction(agent.id, 'pause');
    } else {
      executeAgentAction(agent.id, 'resume');
    }
  };

  const handleSecondaryAction = () => {
    executeAgentAction(agent.id, 'kill');
  };

  // CSS classes helper based on agent status
  const getStatusClass = () => {
    switch (agent.status) {
      case 'running':
        return 'running';
      case 'paused':
        return 'paused';
      case 'error':
        return 'error';
      default:
        return 'idle';
    }
  };

  const isRunning = agent.status === 'running';
  const isIdle = agent.status === 'idle';

  return (
    <div className={`agent-card ${getStatusClass()}`}>
      <div className="card-header">
        <div className="node-info">
          <span className="node-role">{agent.role}</span>
          <span className="agent-name">{agent.name}</span>
        </div>
        <span className={`status-badge ${getStatusClass()}`}>
          {agent.status}
        </span>
      </div>

      <div className="task-section">
        <div className="task-label-row">
          <span className="task-desc" title={agent.currentTask}>
            {agent.currentTask}
          </span>
          <span className={`task-percentage ${getStatusClass()}`}>
            {agent.progress}%
          </span>
        </div>
        <div className="task-progress-bar-bg">
          <div
            className={`task-progress-bar-fill ${getStatusClass()}`}
            style={{ width: `${agent.progress}%` }}
          ></div>
        </div>
      </div>

      <div className="card-actions">
        {isRunning ? (
          <button className="btn-primary btn-pause" onClick={handleMainAction}>
            <Pause size={14} fill="currentColor" />
            <span>Pause</span>
          </button>
        ) : (
          <button className="btn-primary btn-resume" onClick={handleMainAction}>
            <Play size={14} fill="currentColor" />
            <span>Resume</span>
          </button>
        )}

        <button
          className="btn-icon-only"
          onClick={handleSecondaryAction}
          title={isIdle ? 'Reset Node' : 'Kill Process'}
          aria-label={isIdle ? 'Reset Node' : 'Kill Process'}
        >
          {isIdle ? (
            <Trash2 size={16} />
          ) : (
            <Square size={14} fill="currentColor" />
          )}
        </button>
      </div>
    </div>
  );
};
