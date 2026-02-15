import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Terminal as TerminalIcon, 
  GitBranch, 
  Play, 
  Github, 
  Layers, 
  Cpu, 
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Code
} from 'lucide-react';
import { LogEntry, AgentResult, TaskRequest } from './types';
import Header from './components/Header';
import TaskForm from './components/TaskForm';
import LogViewer from './components/LogViewer';
import AgentCard from './components/AgentCard';

const App: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [results, setResults] = useState<Record<string, AgentResult>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [repoUrl, setRepoUrl] = useState('');
  
  // Ref for the logs container to handle scrolling
  const logsEndRef = useRef<HTMLDivElement>(null);

  const addLog = useCallback((message: string, level: LogEntry['level'] = 'info', agent?: string) => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message,
      level,
      agent
    };
    setLogs(prev => [...prev, newLog]);
  }, []);

  const runAgents = async (request: TaskRequest) => {
    setIsProcessing(true);
    setRepoUrl(request.repoUrl);
    setLogs([]); // Clear previous logs
    setResults({});
    
    addLog(`Initializing AgentForge for repo: ${request.repoUrl}`, 'info');
    
    // In a real environment, we would connect to the backend API here.
    // For this demonstration, we'll simulate the backend flow with realistic delays.
    
    try {
      addLog('Cloning repository into workspace...', 'info');
      await new Promise(r => setTimeout(r, 1500));
      addLog('Repository cloned successfully.', 'success');

      addLog('Generating file tree and indexing source code...', 'info');
      await new Promise(r => setTimeout(r, 1000));

      const activeAgents = request.agents;
      
      // Initialize results for each agent
      const initialResults: Record<string, AgentResult> = {};
      activeAgents.forEach(agent => {
        initialResults[agent] = {
          agentName: agent,
          message: '',
          filesChanged: 0,
          diff: '',
          branch: `agent-${agent.toLowerCase()}-${Date.now().toString().slice(-4)}`,
          status: 'running'
        };
      });
      setResults(initialResults);

      // Simulate parallel processing
      await Promise.all(activeAgents.map(async (agent) => {
        addLog(`Agent [${agent}] is analyzing task: "${request.task}"`, 'info', agent);
        await new Promise(r => setTimeout(r, 2000 + Math.random() * 2000));
        
        addLog(`Agent [${agent}] is generating code modifications...`, 'info', agent);
        await new Promise(r => setTimeout(r, 3000 + Math.random() * 2000));

        const mockDiff = `--- a/src/main.ts
+++ b/src/main.ts
@@ -10,5 +10,6 @@
 function initialize() {
   console.log("App starting...");
+  // Added by AgentForge ${agent}
   setupPerformanceMonitoring();
 }`;

        setResults(prev => ({
          ...prev,
          [agent]: {
            ...prev[agent],
            status: 'completed',
            message: `Implemented the requested change by adding setupPerformanceMonitoring calls and optimizing imports.`,
            filesChanged: 2,
            diff: mockDiff
          }
        }));
        
        addLog(`Agent [${agent}] completed modifications and committed changes.`, 'success', agent);
      }));

      addLog('All agents have finished their tasks.', 'success');
    } catch (error) {
      addLog(`Error during execution: ${error instanceof Error ? error.message : String(error)}`, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const createPR = async (agentName: string) => {
    const agentData = results[agentName];
    if (!agentData) return;

    addLog(`Creating Pull Request for Agent ${agentName}...`, 'info');
    
    try {
      // Simulate PR creation
      await new Promise(r => setTimeout(r, 2000));
      const mockPrUrl = `https://github.com/user/repo/pull/${Math.floor(Math.random() * 100) + 1}`;
      
      setResults(prev => ({
        ...prev,
        [agentName]: {
          ...prev[agentName],
          prUrl: mockPrUrl
        }
      }));
      
      addLog(`PR created successfully for ${agentName}: ${mockPrUrl}`, 'success', agentName);
    } catch (error) {
      addLog(`Failed to create PR for ${agentName}: ${error instanceof Error ? error.message : String(error)}`, 'error');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-gray-100">
      <Header />
      
      <main className="flex-1 overflow-hidden flex flex-col md:flex-row p-4 gap-4">
        {/* Left Column: Form & Logs */}
        <div className="flex flex-col w-full md:w-1/3 gap-4 overflow-hidden">
          <section className="bg-[#141414] border border-[#222] rounded-xl p-5 shadow-2xl">
            <h2 className="text-sm font-semibold text-gray-400 mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Layers size={16} className="text-blue-500" />
              Project Orchestrator
            </h2>
            <TaskForm onSubmit={runAgents} isLoading={isProcessing} />
          </section>
          
          <section className="flex-1 bg-[#141414] border border-[#222] rounded-xl flex flex-col overflow-hidden shadow-2xl">
            <div className="p-3 border-b border-[#222] flex items-center justify-between bg-[#1a1a1a]">
              <h2 className="text-sm font-semibold text-gray-400 flex items-center gap-2 uppercase tracking-wider">
                <TerminalIcon size={16} className="text-green-500" />
                Live Execution Logs
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded bg-green-500/10 text-green-500 border border-green-500/20 animate-pulse">
                STREAMING
              </span>
            </div>
            <LogViewer logs={logs} />
          </section>
        </div>

        {/* Right Column: Agent Results */}
        <div className="flex-1 flex flex-col gap-4 overflow-hidden">
          <section className="flex-1 bg-[#141414] border border-[#222] rounded-xl p-5 flex flex-col shadow-2xl overflow-hidden">
            <h2 className="text-sm font-semibold text-gray-400 mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Cpu size={16} className="text-purple-500" />
              Agent Forge Output Comparison
            </h2>
            
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-y-auto pr-2">
              {Object.keys(results).length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center opacity-30 h-full border-2 border-dashed border-[#333] rounded-xl py-20">
                  <Cpu size={64} className="mb-4" />
                  <p className="text-lg">Run agents to see code generation results</p>
                </div>
              ) : (
                /* Explicitly cast Object.values(results) to AgentResult[] to ensure correct type inference in map callback */
                (Object.values(results) as AgentResult[]).map((result) => (
                  <AgentCard 
                    key={result.agentName} 
                    result={result} 
                    onCreatePR={() => createPR(result.agentName)} 
                  />
                ))
              )}
            </div>
          </section>
        </div>
      </main>
      
      <footer className="h-8 bg-[#050505] border-t border-[#1a1a1a] flex items-center px-6 justify-between text-[11px] text-gray-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Github size={12} /> AgentForge v0.1.0-alpha</span>
          <span className="flex items-center gap-1"><GitBranch size={12} /> main</span>
        </div>
        <div>
          Connected to Forge Engine @ localhost:3000
        </div>
      </footer>
    </div>
  );
};

export default App;