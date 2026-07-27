export type AgentStatus = 'idle' | 'running' | 'paused' | 'error';

export interface Agent {
  id: string;
  name: string;
  role: string;
  status: AgentStatus;
  progress: number; // 0 to 100
  currentTask: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  agentId: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}
