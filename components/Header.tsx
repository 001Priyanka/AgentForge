
import React from 'react';
import { Box, Sparkles } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="h-16 bg-[#111] border-b border-[#222] flex items-center px-6 justify-between z-10">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2 rounded-lg">
          <Box className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            AgentForge
          </h1>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-[0.2em] -mt-1">
            Multi-Agent Dev Environment
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-6 text-sm font-medium">
        <nav className="flex gap-6 text-gray-400">
          <a href="#" className="hover:text-white transition-colors">Workspaces</a>
          <a href="#" className="hover:text-white transition-colors">History</a>
          <a href="#" className="hover:text-white transition-colors">Settings</a>
        </nav>
        <button className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-lg text-white flex items-center gap-2 transition-all">
          <Sparkles size={16} className="text-yellow-500" />
          Pro Features
        </button>
      </div>
    </header>
  );
};

export default Header;
