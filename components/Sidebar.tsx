import React from 'react';
import { View, Theme } from '../types';
import { Terminal, Shield, Network, Zap, Sun, Moon, Palette, BookOpen, Settings } from 'lucide-react';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange, currentTheme, onThemeChange }) => {
  const menuItems = [
    { id: View.CODE_ANALYZER, label: 'Code Analyzer', icon: <Terminal size={20} /> },
    { id: View.API_TESTER, label: 'API Tester', icon: <Network size={20} /> },
    { id: View.SECURITY_SCANNER, label: 'Security Scan', icon: <Shield size={20} /> },
    { id: View.PROJECT_SETTINGS, label: 'Project Settings', icon: <Settings size={20} /> },
    { id: View.DOCUMENTATION, label: 'Help & Docs', icon: <BookOpen size={20} /> },
  ];

  const themes: { id: Theme; label: string; icon: React.ReactNode }[] = [
    { id: 'dark', label: 'Dark', icon: <Moon size={14} /> },
    { id: 'light', label: 'Light', icon: <Sun size={14} /> },
    { id: 'dracula', label: 'Dracula', icon: <Palette size={14} /> },
    { id: 'solarized', label: 'Solar', icon: <Palette size={14} /> },
  ];

  return (
    <div className="w-64 bg-sidebar border-r border-border flex flex-col h-full text-main transition-colors duration-300">
      <div className="p-6 flex items-center space-x-2 border-b border-border">
        <Zap className="text-purple-500" size={24} aria-hidden="true" />
        <span className="font-bold text-xl tracking-tight">DevGuard</span>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto min-h-0" aria-label="Main Navigation">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            aria-current={currentView === item.id ? 'page' : undefined}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              currentView === item.id
                ? 'bg-purple-600/20 text-purple-400 border border-purple-600/30'
                : 'hover:bg-card hover:text-main text-muted'
            }`}
          >
            <span aria-hidden="true">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-border space-y-4">
        <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Theme</div>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Theme Selection">
          {themes.map((theme) => (
            <button
              key={theme.id}
              onClick={() => onThemeChange(theme.id)}
              role="radio"
              aria-checked={currentTheme === theme.id}
              className={`flex items-center justify-center gap-2 px-2 py-1.5 rounded text-xs font-medium border transition-colors ${
                currentTheme === theme.id
                  ? 'bg-purple-600 text-white border-purple-500'
                  : 'bg-card text-muted border-border hover:border-purple-500/50'
              }`}
            >
              {theme.icon}
              {theme.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 text-xs text-muted text-center">
        Powered by Gemini 3.0 Pro & Flash
      </div>
    </div>
  );
};

export default Sidebar;