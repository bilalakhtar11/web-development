import { create } from 'zustand';
import type { Agent, LogEntry, AgentStatus } from '../types';

interface AgentState {
  agents: Agent[];
  logs: LogEntry[];
  connectionStatus: 'connected' | 'disconnected' | 'reconnecting';
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  addLog: (log: Omit<LogEntry, 'id' | 'timestamp'>) => void;
  executeAgentAction: (id: string, action: 'pause' | 'resume' | 'kill') => void;
  setConnectionStatus: (status: 'connected' | 'disconnected' | 'reconnecting') => void;
}

const getTimestampString = (): string => {
  const d = new Date();
  const pad = (n: number, width = 2) => String(n).padStart(width, '0');
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  const ss = pad(d.getSeconds());
  const ms = pad(Math.floor(d.getMilliseconds() / 10)); // hundredths of a second
  return `${hh}:${mm}:${ss}.${ms}`;
};

const initialAgents: Agent[] = [
  {
    id: 'alpha',
    name: 'Scout-Alpha',
    role: 'WORKER NODE',
    status: 'running',
    progress: 82,
    currentTask: 'Indexing vector store...',
  },
  {
    id: 'beta',
    name: 'Echo-Beta',
    role: 'ANALYZER NODE',
    status: 'idle',
    progress: 0,
    currentTask: 'Awaiting prompt assignment...',
  },
  {
    id: 'gamma',
    name: 'Delta-Gamma',
    role: 'EXECUTOR NODE',
    status: 'running',
    progress: 15,
    currentTask: 'Spinning up neural engine container...',
  },
];

const initialLogs: LogEntry[] = [
  {
    id: 'l1',
    timestamp: '09:56:01.04',
    agentId: 'system',
    message: 'Initializing Neural Core... OK',
    type: 'success',
  },
  {
    id: 'l2',
    timestamp: '09:56:05.12',
    agentId: 'alpha',
    message: 'Beginning crawl: https://docs.orch.ai/v1/vectors',
    type: 'info',
  },
  {
    id: 'l3',
    timestamp: '09:56:08.45',
    agentId: 'beta',
    message: 'Handshake complete with LLM provider.',
    type: 'success',
  },
  {
    id: 'l4',
    timestamp: '09:56:12.90',
    agentId: 'gamma',
    message: 'CRITICAL: Token limit of 8192 reached in agent Delta-Gamma.',
    type: 'error',
  },
];

export const useAgentStore = create<AgentState>((set) => ({
  agents: initialAgents,
  logs: initialLogs,
  connectionStatus: 'connected',

  updateAgent: (id, updates) =>
    set((state) => ({
      agents: state.agents.map((agent) =>
        agent.id === id ? { ...agent, ...updates } : agent
      ),
    })),

  addLog: (log) =>
    set((state) => {
      const newLog: LogEntry = {
        ...log,
        id: Math.random().toString(36).substring(2, 9),
        timestamp: getTimestampString(),
      };
      const updatedLogs = [...state.logs, newLog];
      // Cap at 300 logs
      if (updatedLogs.length > 300) {
        updatedLogs.shift();
      }
      return { logs: updatedLogs };
    }),

  executeAgentAction: (id, action) =>
    set((state) => {
      const updatedAgents = state.agents.map((agent) => {
        if (agent.id === id) {
          let updatedStatus: AgentStatus = agent.status;
          let progress = agent.progress;
          let currentTask = agent.currentTask;

          if (action === 'pause') {
            updatedStatus = 'paused';
          } else if (action === 'resume') {
            updatedStatus = 'running';
          } else if (action === 'kill') {
            updatedStatus = 'idle';
            progress = 0;
            currentTask = 'Terminated by user override';
          }

          return {
            ...agent,
            status: updatedStatus,
            progress,
            currentTask,
          };
        }
        return agent;
      });

      // Find the agent name to write a log
      const agent = state.agents.find((a) => a.id === id);
      const agentName = agent ? agent.name : id;
      
      // Generate a log for the user action
      const newLog: LogEntry = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: getTimestampString(),
        agentId: id,
        message: `USER OVERRIDE: ${action.toUpperCase()} command issued to ${agentName}`,
        type: action === 'kill' ? 'error' : action === 'pause' ? 'warning' : 'success',
      };
      
      const updatedLogs = [...state.logs, newLog];
      if (updatedLogs.length > 300) {
        updatedLogs.shift();
      }

      return {
        agents: updatedAgents,
        logs: updatedLogs,
      };
    }),

  setConnectionStatus: (status) => set({ connectionStatus: status }),
}));
