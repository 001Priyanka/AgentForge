
import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface LogViewerProps {
  logs: LogEntry[];
}

const LogViewer: React.FC<LogViewerProps> = ({ logs }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div 
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-2 mono text-[12px] scroll-smooth"
    >
      {logs.length === 0 && (
        <div className="text-gray-600 italic">Waiting for process initiation...</div>
      )}
      {logs.map((log) => (
        <div key={log.id} className="flex gap-3 leading-relaxed group">
          <span className="text-gray-700 select-none shrink-0">[{log.timestamp}]</span>
          
          <div className="flex flex-col flex-1">
            <span className={`
              ${log.level === 'info' ? 'text-blue-400' : ''}
              ${log.level === 'success' ? 'text-green-400' : ''}
              ${log.level === 'error' ? 'text-red-400 font-bold' : ''}
              ${log.level === 'warning' ? 'text-yellow-400' : ''}
            `}>
              {log.agent && (
                <span className="font-bold border border-current rounded px-1 text-[10px] mr-2 uppercase">
                  {log.agent}
                </span>
              )}
              {log.message}
            </span>
          </div>
        </div>
      ))}
      <div className="h-4" /> {/* Spacer at bottom */}
    </div>
  );
};

export default LogViewer;
