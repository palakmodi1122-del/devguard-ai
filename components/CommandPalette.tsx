import React, { useEffect, useState } from 'react';
import { View, Theme } from '../types';
import { Search, Terminal, Shield, Network, Settings, BookOpen, Sun, Moon, ArrowRight, Play } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: View) => void;
  onThemeChange: (theme: Theme) => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onNavigate, onThemeChange }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const actions = [
    { id: 'nav-code', label: 'Go to Code Analyzer', icon: <Terminal size={14} />, action: () => onNavigate(View.CODE_ANALYZER) },
    { id: 'nav-api', label: 'Go to API Tester', icon: <Network size={14} />, action: () => onNavigate(View.API_TESTER) },
    { id: 'nav-sec', label: 'Go to Security Scanner', icon: <Shield size={14} />, action: () => onNavigate(View.SECURITY_SCANNER) },
    { id: 'nav-settings', label: 'Go to Project Settings', icon: <Settings size={14} />, action: () => onNavigate(View.PROJECT_SETTINGS) },
    { id: 'nav-docs', label: 'Go to Documentation', icon: <BookOpen size={14} />, action: () => onNavigate(View.DOCUMENTATION) },
    { id: 'action-analyze', label: 'Execute: Analyze Code', icon: <Play size={14} className="text-purple-400" />, action: () => window.dispatchEvent(new CustomEvent('devguard:analyze_code')) },
    { id: 'action-api', label: 'Execute: Send API Request', icon: <Play size={14} className="text-green-400" />, action: () => window.dispatchEvent(new CustomEvent('devguard:send_api_request')) },
    { id: 'theme-dark', label: 'Switch Theme: Dark', icon: <Moon size={14} />, action: () => onThemeChange('dark') },
    { id: 'theme-light', label: 'Switch Theme: Light', icon: <Sun size={14} />, action: () => onThemeChange('light') },
  ];

  const filteredActions = actions.filter(action => 
    action.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredActions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredActions.length) % filteredActions.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredActions[selectedIndex]) {
           filteredActions[selectedIndex].action();
           onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredActions, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-[20vh]">
      <div className="w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-100">
        <div className="p-4 border-b border-border flex items-center gap-3">
          <Search className="text-muted" size={18} />
          <input 
            autoFocus
            className="flex-1 bg-transparent border-none outline-none text-main placeholder:text-muted"
            placeholder="Type a command or search..."
            value={query}
            onChange={e => {setQuery(e.target.value); setSelectedIndex(0);}}
          />
          <div className="text-xs text-muted border border-border px-1.5 py-0.5 rounded">ESC</div>
        </div>
        <div className="max-h-[300px] overflow-y-auto p-2 space-y-1">
          {filteredActions.length === 0 ? (
            <div className="text-center text-muted text-sm py-8">No results found.</div>
          ) : (
            filteredActions.map((action, idx) => (
              <button
                key={action.id}
                onClick={() => { action.action(); onClose(); }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                   idx === selectedIndex ? 'bg-purple-600 text-white' : 'text-main hover:bg-input'
                }`}
              >
                <div className="flex items-center gap-3">
                   {action.icon}
                   {action.label}
                </div>
                {idx === selectedIndex && <ArrowRight size={14}/>}
              </button>
            ))
          )}
        </div>
        <div className="p-2 border-t border-border bg-input/50 text-[10px] text-muted flex justify-between px-4">
           <span>Select <span className="font-bold">↑↓</span></span>
           <span>Confirm <span className="font-bold">↵</span></span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;