import React, { useState, useEffect, Component, ErrorInfo } from 'react';
import Sidebar from './components/Sidebar';
import CodeAnalyzer from './components/CodeAnalyzer';
import ApiTester from './components/ApiTester';
import SecurityScanner from './components/SecurityScanner';
import Documentation from './components/Documentation';
import ProjectSettings from './components/ProjectSettings';
import CommandPalette from './components/CommandPalette';
import { View, Theme } from './types';
import { X, Info, AlertTriangle } from 'lucide-react';

// Error Boundary Component
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare state: ErrorBoundaryState;
  declare props: ErrorBoundaryProps;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("Uncaught error:", error, errorInfo);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full bg-app text-main p-8 text-center" role="alert">
          <AlertTriangle size={48} className="text-red-500 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Something went wrong</h2>
          <p className="text-muted mb-6 max-w-md">
            An unexpected error occurred in the application. Please try refreshing the page.
          </p>
          <pre className="bg-card p-4 rounded text-xs font-mono text-left overflow-auto max-w-lg border border-border">
            {this.state.error?.toString()}
          </pre>
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-500 transition-colors"
          >
            Reload Application
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

// Onboarding Modal Component
const OnboardingTour: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="tour-title">
    <div className="bg-card border border-border rounded-xl shadow-2xl w-[500px] overflow-hidden">
      <div className="bg-purple-600 p-6 text-white relative">
         <h2 id="tour-title" className="text-2xl font-bold">Welcome to DevGuard AI!</h2>
         <p className="text-purple-100 mt-2">Your all-in-one developer companion.</p>
         <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white" aria-label="Close Tour">
           <X size={20} />
         </button>
      </div>
      <div className="p-6 space-y-6 text-main">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold shrink-0">1</div>
          <div>
            <h3 className="font-bold text-lg">Code Analyzer</h3>
            <p className="text-muted text-sm">Detect bugs, generate unit tests, and auto-fix issues using Gemini.</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center font-bold shrink-0">2</div>
          <div>
            <h3 className="font-bold text-lg">API Tester</h3>
            <p className="text-muted text-sm">Test endpoints, manage history, and generate test plans automatically.</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-bold shrink-0">3</div>
          <div>
            <h3 className="font-bold text-lg">Security Scanner</h3>
            <p className="text-muted text-sm">Scan code and configs for vulnerabilities with deep analysis.</p>
          </div>
        </div>
        <button onClick={onClose} className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg transition-colors">
          Get Started
        </button>
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.CODE_ANALYZER);
  const [theme, setTheme] = useState<Theme>('dark');
  const [showTour, setShowTour] = useState(false);
  const [isCmdPaletteOpen, setIsCmdPaletteOpen] = useState(false);

  useEffect(() => {
    // Load theme
    const savedTheme = localStorage.getItem('devguard_theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
      document.body.setAttribute('data-theme', savedTheme);
    } else {
      document.body.setAttribute('data-theme', 'dark');
    }

    // Load onboarding status
    const hasSeenTour = localStorage.getItem('devguard_onboarding_seen');
    if (!hasSeenTour) {
      setShowTour(true);
    }

    // Global Command Palette Shortcut
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCmdPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('devguard_theme', newTheme);
    document.body.setAttribute('data-theme', newTheme);
  };

  const closeTour = () => {
    setShowTour(false);
    localStorage.setItem('devguard_onboarding_seen', 'true');
  };

  const renderContent = () => {
    switch (currentView) {
      case View.CODE_ANALYZER:
        return <CodeAnalyzer />;
      case View.API_TESTER:
        return <ApiTester />;
      case View.SECURITY_SCANNER:
        return <SecurityScanner />;
      case View.DOCUMENTATION:
        return <Documentation />;
      case View.PROJECT_SETTINGS:
        return <ProjectSettings />;
      default:
        return <CodeAnalyzer />;
    }
  };

  return (
    <div className="flex h-[100dvh] bg-app text-main font-sans overflow-hidden transition-colors duration-300">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        currentTheme={theme}
        onThemeChange={handleThemeChange}
      />
      
      <main className="flex-1 min-h-0 min-w-0 flex flex-col p-3 md:p-6 overflow-hidden">
        <header className="mb-4 md:mb-6 flex flex-col md:flex-row justify-between items-start md:items-center shrink-0 gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">
              {currentView === View.CODE_ANALYZER && 'Intelligent Code Analysis'}
              {currentView === View.API_TESTER && 'Dynamic API Orchestration'}
              {currentView === View.SECURITY_SCANNER && 'Infrastructure Security Audit'}
              {currentView === View.DOCUMENTATION && 'Technical Documentation'}
              {currentView === View.PROJECT_SETTINGS && 'System Configuration'}
            </h1>
            <p className="text-muted text-sm mt-1">
              {currentView === View.CODE_ANALYZER && 'Heuristic logic analysis, automated unit testing, and semantic repair.'}
              {currentView === View.API_TESTER && 'Multi-step protocol testing with AI-driven test plan generation.'}
              {currentView === View.SECURITY_SCANNER && 'Deep-pass vulnerability scanning for source code and IaC manifests.'}
              {currentView === View.DOCUMENTATION && 'System architecture, requirements specification, and project roadmap.'}
              {currentView === View.PROJECT_SETTINGS && 'Manage environment variables, Git integration, and analysis profiles.'}
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setIsCmdPaletteOpen(true)} className="hidden md:flex bg-input text-muted hover:text-main px-3 py-1 rounded-lg border border-border items-center gap-2 text-xs mr-2">
              <span className="font-mono">⌘K</span> Search
            </button>
            <button onClick={() => setShowTour(true)} className="bg-card text-muted hover:text-main px-3 py-1 rounded-full text-xs border border-border flex items-center gap-1 transition-colors" aria-label="Show Tour">
              <Info size={14} /> Help
            </button>
            <div className="bg-card px-3 py-1 rounded-full text-xs text-muted border border-border flex items-center gap-2" role="status">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              System Operational
            </div>
          </div>
        </header>

        <div className="flex-1 min-h-0 relative flex flex-col">
          <ErrorBoundary>
            {renderContent()}
          </ErrorBoundary>
        </div>
      </main>

      <CommandPalette 
        isOpen={isCmdPaletteOpen} 
        onClose={() => setIsCmdPaletteOpen(false)}
        onNavigate={setCurrentView}
        onThemeChange={handleThemeChange}
      />

      {showTour && <OnboardingTour onClose={closeTour} />}
    </div>
  );
};

export default App;