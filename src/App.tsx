import { useState, useEffect } from 'react';
import { useAgentStore } from './store/useAgentStore';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AgentCard } from './components/AgentCard';
import { TerminalConsole } from './components/TerminalConsole';
import { 
  Sliders, 
  Terminal, 
  Bot, 
  TrendingUp, 
  Activity, 
  HardDrive 
} from 'lucide-react';

// Task pools for agents to cycle through
const AGENT_TASKS: Record<string, string[]> = {
  alpha: [
    'Indexing vector store...',
    'Crawling API endpoint: https://docs.orch.ai/v1/vectors',
    'Ingesting documents into Milvus database...',
    'Running text splitter utility on document corpus...',
    'Searching database for query embeddings...',
  ],
  beta: [
    'Evaluating context retrieval relevance...',
    'Querying GPT-4o inference engine...',
    'Formatting response JSON structure...',
    'Running moderation checks on generated output...',
    'Tokenizing prompt queries...',
  ],
  gamma: [
    'Spinning up neural engine container...',
    'Compiling TypeScript execution bundle...',
    'Running sandbox unit tests...',
    'Executing code block via isolated environment...',
    'Garbage collecting inactive sessions...',
  ],
};

// Detailed intermediate logs for each task type to make terminal extremely active
const TASK_SUB_LOGS: Record<string, string[]> = {
  'Indexing vector store...': [
    'Ingesting embeddings chunk 12/50',
    'Rebuilding HNSW graph index trees',
    'Optimizing vector lookup dimensions',
  ],
  'Crawling API endpoint: https://docs.orch.ai/v1/vectors': [
    'HTTP GET 200: /v1/vectors?page=12',
    'Parsed 24 anchor tags from HTML document',
    'Filtered out 3 duplicate assets',
  ],
  'Ingesting documents into Milvus database...': [
    'Connected to Milvus instance port 19530',
    'Inserted 500 document segments',
    'Flushed cache buffer to persistent disk storage',
  ],
  'Running text splitter utility on document corpus...': [
    'Chunk size: 1000, Chunk overlap: 200',
    'Splitting document index_final.pdf',
    'Created 48 distinct tokens from section 3',
  ],
  'Searching database for query embeddings...': [
    'Generated query vector with dimensions: 1536',
    'Top k matching query search execution time: 14ms',
    'Distance metric calculation complete',
  ],
  'Evaluating context retrieval relevance...': [
    'Retrieving semantic documents threshold > 0.76',
    'Cross-encoding document similarity matrix',
    'Ranked 15 chunks, selected top 3 context nodes',
  ],
  'Querying GPT-4o inference engine...': [
    'Serialized payload: 12.4k input tokens',
    'Streaming tokens from completion response...',
    'Inference latency: 450ms, TTL: 1200ms',
  ],
  'Formatting response JSON structure...': [
    'Validating JSON schema conformances',
    'Casting types schema parser',
    'Sanitizing raw output payload string',
  ],
  'Running moderation checks on generated output...': [
    'Scanning response for restricted policies',
    'Hate/violence classifier score: 0.001',
    'Moderation guardrail check: PASS',
  ],
  'Tokenizing prompt queries...': [
    'Loaded cl100k_base tokenizer model',
    'Counted 254 prompt tokens in query stream',
    'Chunking tokens to safety limit bounds',
  ],
  'Spinning up neural engine container...': [
    'Docker daemon pulling image agent-runner:latest',
    'Mapping virtual ports 8080:80',
    'Enforcing resource limit boundaries',
  ],
  'Compiling TypeScript execution bundle...': [
    'Invoking tsc target esnext',
    'TypeScript transpilation complete in 102ms',
    'Webpack bundling minified files',
  ],
  'Running sandbox unit tests...': [
    'Executing Jest engine suite',
    'Test Suite basic_addition.test.ts: PASS',
    'Test Suite filesystem_sandbox.test.ts: PASS',
  ],
  'Executing code block via isolated environment...': [
    'Spawning isolated subprocess container',
    'Memory limit: 512MB, execution timeout: 5000ms',
    'Reading standard output stream buffers',
  ],
  'Garbage collecting inactive sessions...': [
    'Checking active sockets registry list',
    'Killed idle container session id: c_839a',
    'Deallocated memory allocation address: 0x48f9',
  ],
};

const SYSTEM_LOGS = [
  'Garbage collection successful. Reclaimed 142MB RAM.',
  'Connection load balanced: Route Node-A to Node-B.',
  'API rate limit check: 45/1000 requests used.',
  'Syncing database replicas... OK.',
  'System thermal status: 42°C (Optimal).',
  'Orchestration scheduler heartbeat verification: OK.',
];

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('fleet'); // 'fleet' | 'logs' | 'health' | 'metrics'
  
  const agents = useAgentStore((state) => state.agents);

  // Handle mobile backdrop click
  const closeSidebar = () => setIsSidebarOpen(false);

  // Setup Mock WebSocket Events Simulator
  useEffect(() => {
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const interval = setInterval(() => {
      const currentStatus = useAgentStore.getState().connectionStatus;
      const currentAgents = useAgentStore.getState().agents;
      const storeUpdateAgent = useAgentStore.getState().updateAgent;
      const storeAddLog = useAgentStore.getState().addLog;
      const storeSetConnectionStatus = useAgentStore.getState().setConnectionStatus;

      // 1. Check for connection status fluctuation simulation
      if (currentStatus === 'connected' && Math.random() < 0.015) {
        // Toggle to reconnecting
        storeSetConnectionStatus('reconnecting');
        storeAddLog({
          agentId: 'system',
          message: 'WARNING: Connection to Orchestration Cluster lost. Retrying...',
          type: 'warning',
        });

        // Set timeout to restore connection in 1.6s (2 ticks)
        reconnectTimer = setTimeout(() => {
          useAgentStore.getState().setConnectionStatus('connected');
          useAgentStore.getState().addLog({
            agentId: 'system',
            message: 'Orchestration Cluster connection restored. Sync complete.',
            type: 'success',
          });
        }, 1600);
      }

      // If disconnected or reconnecting, halt agent updates
      if (currentStatus !== 'connected') return;

      // 2. Update active agents progress and tasks
      currentAgents.forEach((agent) => {
        if (agent.status !== 'running') return;

        // Progress increment
        const increment = Math.floor(Math.random() * 8) + 3; // +3% to +10%
        let nextProgress = agent.progress + increment;

        if (nextProgress >= 100) {
          nextProgress = 100;
          
          // Agent finished current task
          storeAddLog({
            agentId: agent.id,
            message: `Task Complete: "${agent.currentTask}" successfully compiled.`,
            type: 'success',
          });

          // Schedule resetting to 0% and assigning next task
          storeUpdateAgent(agent.id, { progress: 100 });
          
          setTimeout(() => {
            const taskPool = AGENT_TASKS[agent.id] || [];
            // Pick a different task from the pool
            const currentTaskIndex = taskPool.indexOf(agent.currentTask);
            let nextTaskIndex = Math.floor(Math.random() * taskPool.length);
            if (nextTaskIndex === currentTaskIndex && taskPool.length > 1) {
              nextTaskIndex = (nextTaskIndex + 1) % taskPool.length;
            }
            const nextTask = taskPool[nextTaskIndex] || 'Running tasks...';

            useAgentStore.getState().updateAgent(agent.id, {
              progress: 0,
              currentTask: nextTask,
            });

            useAgentStore.getState().addLog({
              agentId: agent.id,
              message: `Starting next assignment: "${nextTask}"`,
              type: 'info',
            });
          }, 600);
        } else {
          // Standard progress update
          storeUpdateAgent(agent.id, { progress: nextProgress });

          // 25% chance to output a sub-log for the active task
          if (Math.random() < 0.25) {
            const subLogs = TASK_SUB_LOGS[agent.currentTask] || [];
            if (subLogs.length > 0) {
              const randomSubLog = subLogs[Math.floor(Math.random() * subLogs.length)];
              storeAddLog({
                agentId: agent.id,
                message: randomSubLog,
                type: 'info',
              });
            }
          }
        }
      });

      // 3. 15% chance to post a general system status log
      if (Math.random() < 0.15) {
        const sysLog = SYSTEM_LOGS[Math.floor(Math.random() * SYSTEM_LOGS.length)];
        storeAddLog({
          agentId: 'system',
          message: sysLog,
          type: 'info',
        });
      }

    }, 800);

    return () => {
      clearInterval(interval);
      if (reconnectTimer) clearTimeout(reconnectTimer);
    };
  }, []);

  // Render content based on selected tab / sidebar navigation
  const renderTabContent = () => {
    switch (activeTab) {
      case 'fleet':
        return (
          <>
            <div className="agents-grid">
              {agents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
            <TerminalConsole />
          </>
        );
      case 'logs':
        return (
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>System Audit Logs</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Viewing full real-time event logs streaming from active nodes. Capped at 300 entries.
              </p>
            </div>
            <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <TerminalConsole />
            </div>
          </div>
        );
      case 'health':
      case 'metrics':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Cluster Metrics & Health</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Real-time telemetry and resource usage statistics across active nodes.
              </p>
            </div>

            <div className="agents-grid">
              <div className="agent-card" style={{ gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-success)' }}>
                  <TrendingUp size={18} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>CPU Utilization</span>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 700 }}>38.4%</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Average across 8 virtual cores</div>
                <div className="progress-bar-bg" style={{ height: '8px' }}>
                  <div className="progress-bar-fill success" style={{ width: '38.4%' }}></div>
                </div>
              </div>

              <div className="agent-card" style={{ gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-info)' }}>
                  <HardDrive size={18} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Cluster Storage</span>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 700 }}>2.1 TB / 10 TB</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Used for Vector Store index storage</div>
                <div className="progress-bar-bg" style={{ height: '8px' }}>
                  <div className="progress-bar-fill success" style={{ width: '21%', backgroundColor: 'var(--color-info)', boxShadow: '0 0 8px var(--color-info)' }}></div>
                </div>
              </div>

              <div className="agent-card" style={{ gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-warning)' }}>
                  <Activity size={18} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>Network Latency</span>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: 700 }}>12 ms</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Gateway node round trip time</div>
                <div className="progress-bar-bg" style={{ height: '8px' }}>
                  <div className="progress-bar-fill warning" style={{ width: '12%' }}></div>
                </div>
              </div>
            </div>

            <div className="agent-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '16px' }}>Network Nodes Connectivity Matrix</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { name: 'Scout-Alpha Gateway', status: 'online', rtt: '8ms' },
                  { name: 'Echo-Beta LLM Gateway', status: 'online', rtt: '45ms' },
                  { name: 'Delta-Gamma Exec Node', status: 'online', rtt: '14ms' },
                  { name: 'Autoscale Registry Node', status: 'online', rtt: '3ms' },
                ].map((node, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                    <span style={{ fontWeight: 500 }}>{node.name}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{node.rtt}</span>
                      <span className="status-badge running" style={{ padding: '2px 8px', fontSize: '0.65rem' }}>{node.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'config':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Orchestrator Settings</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Configure global parameters, cluster keys, and default agent runtimes.
              </p>
            </div>

            <div className="agent-card" style={{ padding: '24px', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>API Endpoints Cluster URI</label>
                <input 
                  type="text" 
                  value="https://api.orch.ai/v1/orchestrator" 
                  readOnly 
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '12px',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Inference Provider Token Key</label>
                <input 
                  type="password" 
                  value="sk-proj-••••••••••••••••••••••••••••" 
                  readOnly 
                  style={{
                    backgroundColor: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '12px',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Default LLM Model</label>
                  <select 
                    disabled
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      padding: '12px',
                      color: 'var(--text-primary)',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  >
                    <option>GPT-4o (default)</option>
                    <option>Claude 3.5 Sonnet</option>
                    <option>Gemini 1.5 Pro</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Task Poll Interval</label>
                  <select 
                    disabled
                    style={{
                      backgroundColor: 'var(--bg-primary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      padding: '12px',
                      color: 'var(--text-primary)',
                      fontSize: '0.9rem',
                      outline: 'none'
                    }}
                  >
                    <option>800 ms (Real-time)</option>
                    <option>2000 ms (Balanced)</option>
                    <option>5000 ms (Eco-mode)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button className="btn-primary btn-resume" style={{ flexGrow: 0, padding: '12px 24px' }} onClick={() => alert('Settings are in read-only mode during mock cluster sessions.')}>
                  Save Configurations
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar - Desktop Navigation / Mobile Left Drawer */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          closeSidebar();
        }} 
      />

      {/* Sidebar Backdrop for Mobile */}
      <div 
        className={`sidebar-backdrop ${isSidebarOpen ? 'open' : ''}`} 
        onClick={closeSidebar}
      ></div>

      {/* Main Panel */}
      <main className="main-content">
        <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        {/* Scrollable grid/content container */}
        <div className="dashboard-grid-container">
          {renderTabContent()}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav">
        <button 
          onClick={() => setActiveTab('fleet')} 
          className={`bottom-nav-item ${activeTab === 'fleet' ? 'active' : ''}`}
        >
          <Bot />
          <span>Agents</span>
        </button>
        <button 
          onClick={() => setActiveTab('logs')} 
          className={`bottom-nav-item ${activeTab === 'logs' ? 'active' : ''}`}
        >
          <Terminal />
          <span>Logs</span>
        </button>
        <button 
          onClick={() => setActiveTab('health')} 
          className={`bottom-nav-item ${activeTab === 'health' || activeTab === 'metrics' ? 'active' : ''}`}
        >
          <TrendingUp />
          <span>Metrics</span>
        </button>
        <button 
          onClick={() => setActiveTab('config')} 
          className={`bottom-nav-item ${activeTab === 'config' ? 'active' : ''}`}
        >
          <Sliders />
          <span>Config</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
