
export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  level: 'info' | 'success' | 'error' | 'warning';
  agent?: string;
}

export interface AgentFile {
  path: string;
  content: string;
}

export interface AgentResult {
  agentName: string;
  message: string;
  filesChanged: number;
  diff: string;
  branch: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  prUrl?: string;
}

export interface TaskRequest {
  repoUrl: string;
  task: string;
  agents: string[];
}
