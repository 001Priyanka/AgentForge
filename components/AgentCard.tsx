
import React from 'react';
import { 
  CheckCircle2, 
  Clock, 
  GitPullRequest, 
  FileCode, 
  ExternalLink,
  ChevronRight,
  Code
} from 'lucide-react';
import { AgentResult } from '../types';

interface AgentCardProps {
  result: AgentResult;
  onCreatePR: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({ result, onCreatePR }) => {
  const isRunning = result.status === 'running';
  const isCompleted = result.status === 'completed';

  return (
    <div className={`
      relative rounded-xl border flex flex-col transition-all duration-500 overflow-hidden
      ${isRunning ? 'bg-blue-600/[0.03] border-blue-500/20 shadow-blue-900/10' : ''}
      ${isCompleted ? 'bg-white/[0.02] border-[#333] hover:border-[#444]' : 'bg-[#0a0a0a] border-[#222]'}
    `}>
      {/* Top Status Bar */}
      <div className={`h-1.5 w-full ${isRunning ? 'bg-blue-500 animate-pulse' : isCompleted ? 'bg-green-500' : 'bg-gray-700'}`} />
      
      <div className="p-5 flex flex-col h-full">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isRunning ? 'bg-blue-500/10 text-blue-400' : 'bg-gray-800 text-gray-400'}`}>
              <Code size={20} />
            </div>
            <div>
              <h3 className="font-bold text-lg">{result.agentName} Agent</h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 flex items-center gap-1 uppercase font-bold tracking-widest">
                  {isRunning ? <Clock size={10} className="animate-spin" /> : <CheckCircle2 size={10} />}
                  {result.status}
                </span>
              </div>
            </div>
          </div>
          
          {isCompleted && (
            <div className="flex gap-2">
               <span className="bg-[#1a1a1a] border border-[#333] text-[11px] px-2 py-1 rounded text-gray-400 flex items-center gap-1.5">
                  <FileCode size={12} /> {result.filesChanged} files
               </span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-4">
          {isRunning ? (
            <div className="space-y-3 py-6">
              <div className="h-4 bg-white/5 rounded w-3/4 animate-pulse" />
              <div className="h-4 bg-white/5 rounded w-1/2 animate-pulse" />
              <div className="h-4 bg-white/5 rounded w-2/3 animate-pulse" />
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-400 leading-relaxed italic">
                "{result.message}"
              </p>
              
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Modified Branch</label>
                <div className="mono text-xs bg-[#050505] p-2 rounded-lg border border-[#222] text-blue-400 flex items-center justify-between">
                  {result.branch}
                  <ChevronRight size={14} className="text-gray-700" />
                </div>
              </div>

              <div className="space-y-2 flex-1 flex flex-col">
                <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Diff Preview</label>
                <div className="flex-1 min-h-[140px] max-h-[250px] bg-[#050505] rounded-lg border border-[#222] p-3 mono text-[11px] overflow-auto scrollbar-thin">
                  {result.diff.split('\n').map((line, i) => (
                    <div key={i} className={`
                      ${line.startsWith('+') ? 'text-green-500 bg-green-500/5' : ''}
                      ${line.startsWith('-') ? 'text-red-500 bg-red-500/5' : ''}
                      ${line.startsWith('@@') ? 'text-blue-500/70' : ''}
                      ${!line.startsWith('+') && !line.startsWith('-') && !line.startsWith('@@') ? 'text-gray-500' : ''}
                    `}>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-[#222]">
          {result.prUrl ? (
            <a 
              href={result.prUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg flex items-center justify-center gap-2 font-bold transition-all shadow-lg shadow-green-900/20"
            >
              <ExternalLink size={16} /> VIEW PULL REQUEST
            </a>
          ) : (
            <button
              onClick={onCreatePR}
              disabled={!isCompleted}
              className={`w-full py-2.5 rounded-lg flex items-center justify-center gap-2 font-bold transition-all ${
                isCompleted 
                ? 'bg-[#1a1a1a] border border-[#333] hover:border-blue-500/50 hover:text-blue-400 text-gray-400' 
                : 'bg-transparent border border-[#222] text-gray-700 cursor-not-allowed'
              }`}
            >
              <GitPullRequest size={16} /> CREATE PULL REQUEST
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentCard;
