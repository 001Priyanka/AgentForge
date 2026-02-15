
import React, { useState } from 'react';
import { Play, Github, MessageSquare, ShieldCheck } from 'lucide-react';
import { TaskRequest } from '../types';

interface TaskFormProps {
  onSubmit: (data: TaskRequest) => void;
  isLoading: boolean;
}

const TaskForm: React.FC<TaskFormProps> = ({ onSubmit, isLoading }) => {
  const [repoUrl, setRepoUrl] = useState('');
  const [task, setTask] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<string[]>(['Gemini', 'OpenAI']);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl || !task || selectedAgents.length === 0) return;
    onSubmit({ repoUrl, task, agents: selectedAgents });
  };

  const toggleAgent = (agent: string) => {
    setSelectedAgents(prev => 
      prev.includes(agent) ? prev.filter(a => a !== agent) : [...prev, agent]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-500 flex items-center gap-1.5 ml-1">
          <Github size={12} /> GITHUB REPOSITORY URL
        </label>
        <input
          type="text"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/username/repo"
          className="w-full bg-[#0a0a0a] border border-[#333] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-gray-700"
          disabled={isLoading}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-500 flex items-center gap-1.5 ml-1">
          <MessageSquare size={12} /> TASK DESCRIPTION
        </label>
        <textarea
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="e.g. Add a performance monitoring utility to the core services..."
          className="w-full bg-[#0a0a0a] border border-[#333] rounded-lg px-3 py-2 text-sm h-32 resize-none focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-gray-700"
          disabled={isLoading}
        ></textarea>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-gray-500 flex items-center gap-1.5 ml-1">
          <ShieldCheck size={12} /> ACTIVE AGENTS
        </label>
        <div className="flex gap-2">
          {['Gemini', 'OpenAI'].map(agent => (
            <button
              key={agent}
              type="button"
              onClick={() => toggleAgent(agent)}
              className={`flex-1 py-2 px-3 rounded-lg border text-sm transition-all ${
                selectedAgents.includes(agent)
                  ? 'bg-blue-600/10 border-blue-600 text-blue-400'
                  : 'bg-[#0a0a0a] border-[#333] text-gray-500 hover:border-[#444]'
              }`}
              disabled={isLoading}
            >
              {agent}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !repoUrl || !task || selectedAgents.length === 0}
        className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
          isLoading 
            ? 'bg-[#333] text-gray-500 cursor-not-allowed' 
            : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 active:scale-[0.98]'
        }`}
      >
        <Play size={18} className={isLoading ? 'animate-pulse' : ''} />
        {isLoading ? 'FORGING IN PROGRESS...' : 'LAUNCH FORGE'}
      </button>
    </form>
  );
};

export default TaskForm;
