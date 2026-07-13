import React, { useState } from 'react';
import { 
  Layers, FileText, Cpu, Rocket, GitBranch, Server, Code, Lock, Book, 
  HelpCircle, ChevronRight, CheckCircle2, AlertCircle, Play, Terminal, 
  Shield, Network, ArrowRight, Settings, Command, Database, Globe, 
  Key, AlertTriangle, Upload, Zap, Activity, Cpu as CpuIcon, MousePointer2,
  MessageSquare, Star, Send
} from 'lucide-react';

type DocTab = 'OVERVIEW' | 'GUIDE' | 'USE_CASES' | 'SRS' | 'ARCHITECTURE' | 'FUTURE' | 'FAQ' | 'FEEDBACK';

const Documentation: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DocTab>('OVERVIEW');
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackData, setFeedbackData] = useState({ rating: 5, category: 'General', message: '' });

  const tabs: { id: DocTab; label: string; icon: React.ReactNode }[] = [
    { id: 'OVERVIEW', label: 'Overview', icon: <Layers size={16} /> },
    { id: 'GUIDE', label: 'User Guide', icon: <Book size={16} /> },
    { id: 'USE_CASES', label: 'Use Cases', icon: <MousePointer2 size={16} /> },
    { id: 'SRS', label: 'SRS & Requirements', icon: <FileText size={16} /> },
    { id: 'ARCHITECTURE', label: 'Architecture', icon: <Cpu size={16} /> },
    { id: 'FUTURE', label: 'Roadmap', icon: <Rocket size={16} /> },
    { id: 'FAQ', label: 'FAQ', icon: <HelpCircle size={16} /> },
    { id: 'FEEDBACK', label: 'Feedback', icon: <MessageSquare size={16} /> },
  ];

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Feedback submitted:', feedbackData);
    setFeedbackSent(true);
    setFeedbackData({ rating: 5, category: 'General', message: '' });
  };

  return (
    <div className="flex h-full min-h-0 bg-card rounded-xl border border-border overflow-hidden shadow-2xl relative">
      {/* Documentation Sidebar */}
      <div className="w-72 bg-sidebar border-r border-border flex flex-col hidden md:flex shrink-0">
        <div className="p-8 border-b border-border">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
              <Book size={18} />
            </div>
            <h2 className="font-bold text-xl tracking-tight text-main">
              DevGuard <span className="text-purple-500">Docs</span>
            </h2>
          </div>
          <p className="text-[10px] text-muted font-mono uppercase tracking-widest opacity-60">Technical Documentation v1.2</p>
        </div>
        <nav className="flex-1 p-6 space-y-2 overflow-y-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300 group ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white shadow-xl shadow-purple-600/20 translate-x-1'
                  : 'text-muted hover:text-main hover:bg-input/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className={activeTab === tab.id ? 'text-white' : 'text-muted group-hover:text-main'}>
                  {tab.icon}
                </span>
                {tab.label}
              </div>
              {activeTab === tab.id && <ArrowRight size={14} className="animate-pulse" />}
            </button>
          ))}
        </nav>
        <div className="p-6 border-t border-border bg-input/20">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-card border border-border">
            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
            <span className="text-[10px] font-bold text-muted uppercase tracking-wider">Cloud Sync Active</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-card scroll-smooth">
        <div className="max-w-5xl mx-auto p-8 lg:p-12 min-h-full">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
              {/* Hero Section - Magazine Style */}
              <div className="relative">
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl" />
                <div className="relative space-y-8 border-b border-border pb-12">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-600 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-purple-600/20">
                    <Rocket size={12} /> Project Manifest
                  </div>
                  <div className="space-y-4">
                    <h1 className="text-7xl font-black text-main tracking-tighter leading-[0.9] uppercase">
                      DevGuard <span className="text-purple-600">AI</span>
                    </h1>
                    <p className="text-2xl text-muted font-light leading-relaxed max-w-3xl italic serif">
                      "The next generation of intelligent, privacy-first developer tooling. Unifying analysis, testing, and security into a single, local-first powerhouse."
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Version</span>
                      <span className="text-sm font-mono text-main">1.2.0-stable</span>
                    </div>
                    <div className="w-px h-8 bg-border" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Engine</span>
                      <span className="text-sm font-mono text-main">Gemini 3.1 Pro</span>
                    </div>
                    <div className="w-px h-8 bg-border" />
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-muted uppercase tracking-widest">License</span>
                      <span className="text-sm font-mono text-main">Enterprise</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Core Capabilities Matrix - Technical Dashboard Style */}
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xs font-black text-muted uppercase tracking-[0.3em]">01. Core Capabilities</h2>
                  <div className="h-px flex-1 bg-border mx-8" />
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                   <div className="group bg-input/40 rounded-2xl p-8 border border-border hover:border-purple-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/5">
                      <div className="flex items-center gap-4 mb-6">
                         <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform"><Terminal size={24}/></div>
                         <div>
                            <h3 className="font-black text-xl text-main uppercase tracking-tight">Intelligent Analysis</h3>
                            <p className="text-[10px] text-muted font-mono uppercase tracking-widest">Static Code Intelligence</p>
                         </div>
                      </div>
                      <ul className="space-y-4 text-sm text-muted">
                        <li className="flex gap-3 items-start">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)] shrink-0" />
                          <span>Detects complex logical bugs and architectural code smells using deep semantic analysis.</span>
                        </li>
                        <li className="flex gap-3 items-start">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)] shrink-0" />
                          <span>Generates automated unit test suites with 90%+ branch coverage targets.</span>
                        </li>
                        <li className="flex gap-3 items-start">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)] shrink-0" />
                          <span>Auto-fixes issues with intelligent refactoring and side-by-side diff review.</span>
                        </li>
                      </ul>
                   </div>
                   
                   <div className="group bg-input/40 rounded-2xl p-8 border border-border hover:border-green-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-green-500/5">
                      <div className="flex items-center gap-4 mb-6">
                         <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform"><Network size={24}/></div>
                         <div>
                            <h3 className="font-black text-xl text-main uppercase tracking-tight">Dynamic API Testing</h3>
                            <p className="text-[10px] text-muted font-mono uppercase tracking-widest">Network & Protocol Testing</p>
                         </div>
                      </div>
                      <ul className="space-y-4 text-sm text-muted">
                        <li className="flex gap-3 items-start">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)] shrink-0" />
                          <span>Full-featured REST client supporting all standard HTTP methods and custom headers.</span>
                        </li>
                        <li className="flex gap-3 items-start">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)] shrink-0" />
                          <span>Advanced response variable chaining for complex multi-step authentication workflows.</span>
                        </li>
                        <li className="flex gap-3 items-start">
                          <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)] shrink-0" />
                          <span>AI-powered test plan generation covering edge cases and security vulnerabilities.</span>
                        </li>
                      </ul>
                   </div>

                   <div className="group bg-input/40 rounded-2xl p-8 border border-border hover:border-red-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-red-500/5 md:col-span-2">
                      <div className="flex items-center gap-4 mb-6">
                         <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform"><Shield size={24}/></div>
                         <div>
                            <h3 className="font-black text-xl text-main uppercase tracking-tight">Security Audit & Remediation</h3>
                            <p className="text-[10px] text-muted font-mono uppercase tracking-widest">Vulnerability Intelligence</p>
                         </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-8">
                        <ul className="space-y-4 text-sm text-muted">
                          <li className="flex gap-3 items-start">
                            <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] shrink-0" />
                            <span>Scans source code for OWASP Top 10 and CWE vulnerabilities with high precision.</span>
                          </li>
                          <li className="flex gap-3 items-start">
                            <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] shrink-0" />
                            <span>Identifies misconfigurations in Docker, Kubernetes, and Terraform IaC files.</span>
                          </li>
                        </ul>
                        <ul className="space-y-4 text-sm text-muted">
                          <li className="flex gap-3 items-start">
                            <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] shrink-0" />
                            <span>AI-powered "Fix All" engine automatically remediates detected security flaws.</span>
                          </li>
                          <li className="flex gap-3 items-start">
                            <div className="mt-1 w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)] shrink-0" />
                            <span>Generates detailed security reports with remediation advice and risk scores.</span>
                          </li>
                        </ul>
                      </div>
                   </div>
                </div>
              </section>

              {/* Keyboard Shortcuts - Technical Grid */}
              <section className="bg-input/20 rounded-3xl border border-border p-10">
                <div className="flex items-center justify-between mb-10">
                  <h2 className="text-xs font-black text-muted uppercase tracking-[0.3em]">02. Command Shortcuts</h2>
                  <Command size={16} className="text-muted" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <kbd className="px-2 py-1 bg-card border border-border rounded text-[10px] font-mono text-main shadow-sm">⌘</kbd>
                      <kbd className="px-2 py-1 bg-card border border-border rounded text-[10px] font-mono text-main shadow-sm">K</kbd>
                    </div>
                    <p className="text-xs font-bold text-main">Command Palette</p>
                    <p className="text-[10px] text-muted leading-tight">Global search and quick actions launcher.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <kbd className="px-2 py-1 bg-card border border-border rounded text-[10px] font-mono text-main shadow-sm">ESC</kbd>
                    </div>
                    <p className="text-xs font-bold text-main">Close Modal</p>
                    <p className="text-[10px] text-muted leading-tight">Dismiss any active overlay or palette.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <kbd className="px-2 py-1 bg-card border border-border rounded text-[10px] font-mono text-main shadow-sm">↑</kbd>
                      <kbd className="px-2 py-1 bg-card border border-border rounded text-[10px] font-mono text-main shadow-sm">↓</kbd>
                    </div>
                    <p className="text-xs font-bold text-main">Navigate List</p>
                    <p className="text-[10px] text-muted leading-tight">Move through command palette options.</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <kbd className="px-2 py-1 bg-card border border-border rounded text-[10px] font-mono text-main shadow-sm">ENTER</kbd>
                    </div>
                    <p className="text-xs font-bold text-main">Execute Action</p>
                    <p className="text-[10px] text-muted leading-tight">Confirm selection and trigger command.</p>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* USER GUIDE TAB */}
          {activeTab === 'GUIDE' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-b border-border pb-8">
                <h2 className="text-4xl font-black text-main tracking-tight uppercase">User Guide</h2>
                <p className="text-lg text-muted mt-2">Master the DevGuard AI ecosystem with these technical walkthroughs.</p>
              </div>

              {/* Code Analyzer Guide */}
              <section className="space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-400"><Terminal size={20} /></div>
                  <h3 className="text-2xl font-bold text-main">01. Code Analysis & Repair</h3>
                </div>
                <div className="bg-input/40 rounded-2xl border border-border overflow-hidden">
                   <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
                      <div className="p-8">
                         <h4 className="font-bold text-main mb-6 text-sm uppercase tracking-widest text-muted">The Workflow</h4>
                         <ol className="relative border-l border-border ml-3 space-y-8">
                           <li className="ml-6">
                             <span className="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-blue-500 border-4 border-card shadow-[0_0_10px_rgba(59,130,246,0.5)]"></span>
                             <h5 className="font-bold text-main">Input Code</h5>
                             <p className="text-sm text-muted mt-1">Paste your snippet or use the <Upload size={12} className="inline mx-1"/> Import button to load a file directly into the editor.</p>
                           </li>
                           <li className="ml-6">
                             <span className="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-border border-4 border-card"></span>
                             <h5 className="font-bold text-main">Analyze</h5>
                             <p className="text-sm text-muted mt-1">Click "Analyze Code". Our AI engine performs a multi-pass scan for logic, security, and performance.</p>
                           </li>
                           <li className="ml-6">
                             <span className="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-border border-4 border-card"></span>
                             <h5 className="font-bold text-main">Review & Fix</h5>
                             <p className="text-sm text-muted mt-1">Issues appear in the right panel. Click "Auto Fix" to generate a solution, then review it in the Side-by-Side Diff viewer.</p>
                           </li>
                         </ol>
                      </div>
                      <div className="p-8 bg-input/20">
                         <h4 className="font-bold text-main mb-6 text-sm uppercase tracking-widest text-muted">Pro Tips</h4>
                         <div className="space-y-4">
                            <div className="p-4 bg-card rounded-xl border border-border">
                              <div className="flex items-center gap-2 mb-2">
                                <Zap size={14} className="text-yellow-500" />
                                <span className="text-xs font-bold text-main">Context Matters</span>
                              </div>
                              <p className="text-xs text-muted leading-relaxed">When using "Gen Tests", ensure your function logic is complete. The AI generates tests based on the implied behavior of your code.</p>
                            </div>
                            <div className="p-4 bg-card rounded-xl border border-border">
                              <div className="flex items-center gap-2 mb-2">
                                <GitBranch size={14} className="text-purple-500" />
                                <span className="text-xs font-bold text-main">Git Staging</span>
                              </div>
                              <p className="text-xs text-muted leading-relaxed">Use the Git tab to create granular commits. You can stage changes and write commit messages without leaving the app.</p>
                            </div>
                         </div>
                      </div>
                   </div>
                </div>
              </section>

              {/* API Tester Guide */}
              <section className="space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center text-green-400"><Network size={20} /></div>
                   <h3 className="text-2xl font-bold text-main">02. Advanced API Testing</h3>
                </div>
                <div className="bg-input/40 rounded-2xl border border-border p-8 space-y-10">
                   <div className="grid md:grid-cols-2 gap-10">
                      <div className="space-y-4">
                        <h4 className="text-lg font-bold text-main">Variable Chaining</h4>
                        <p className="text-sm text-muted leading-relaxed">
                          DevGuard allows you to extract data from one response and use it in the next request. This is essential for authentication flows (e.g., Login {"->"} Get Token {"->"} Fetch Data).
                        </p>
                        <div className="flex flex-col gap-2">
                           <div className="flex items-center gap-3 text-xs text-muted bg-card p-2 rounded border border-border">
                              <span className="w-4 h-4 rounded bg-purple-600 text-white flex items-center justify-center font-bold">1</span>
                              <span>Send request to <code>/api/login</code></span>
                           </div>
                           <div className="flex items-center gap-3 text-xs text-muted bg-card p-2 rounded border border-border">
                              <span className="w-4 h-4 rounded bg-purple-600 text-white flex items-center justify-center font-bold">2</span>
                              <span>Extract <code>data.token</code> to <code>AUTH_TOKEN</code></span>
                           </div>
                           <div className="flex items-center gap-3 text-xs text-muted bg-card p-2 rounded border border-border">
                              <span className="w-4 h-4 rounded bg-purple-600 text-white flex items-center justify-center font-bold">3</span>
                              <span>Use <code>{'{{AUTH_TOKEN}}'}</code> in next request</span>
                           </div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-lg font-bold text-main">AI Test Generation</h4>
                        <p className="text-sm text-muted leading-relaxed">
                          Configure your endpoint and click <strong>"Generate Plan"</strong>. Gemini will analyze the structure and suggest boundary value tests, malicious payload attempts, and auth bypass checks.
                        </p>
                        <div className="p-4 bg-blue-600/5 rounded-xl border border-blue-500/20">
                           <div className="flex items-center gap-2 mb-2 text-blue-400">
                              <Activity size={14} />
                              <span className="text-xs font-bold uppercase tracking-wider">Analysis Metrics</span>
                           </div>
                           <div className="space-y-2">
                              <div className="h-1.5 w-full bg-blue-500/10 rounded-full overflow-hidden">
                                 <div className="h-full bg-blue-500 w-[85%]" />
                              </div>
                              <div className="flex justify-between text-[10px] text-muted font-mono">
                                 <span>Edge Case Coverage</span>
                                 <span>85%</span>
                              </div>
                           </div>
                        </div>
                      </div>
                   </div>
                </div>
              </section>

              {/* Security Scanner Guide */}
              <section className="space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-red-500/10 rounded-lg flex items-center justify-center text-red-400"><Shield size={20} /></div>
                   <h3 className="text-2xl font-bold text-main">03. Security Auditing & Auto-Fix</h3>
                </div>
                <div className="bg-input/40 rounded-2xl border border-border p-8">
                   <div className="grid md:grid-cols-3 gap-8">
                      <div className="space-y-3">
                         <div className="text-red-400 font-black text-xs uppercase tracking-widest">Step 01</div>
                         <h4 className="font-bold text-main">Deep Scan</h4>
                         <p className="text-xs text-muted leading-relaxed">Paste your code or configuration. Select the scan type (Source Code or Config) and trigger the audit.</p>
                         <div className="pt-2">
                            <p className="text-[10px] text-muted italic">Example: Paste a Dockerfile to check for root user execution or missing security headers.</p>
                         </div>
                      </div>
                      <div className="space-y-3">
                         <div className="text-red-400 font-black text-xs uppercase tracking-widest">Step 02</div>
                         <h4 className="font-bold text-main">Vulnerability Review</h4>
                         <p className="text-xs text-muted leading-relaxed">Review detected threats categorized by severity (Critical to Low). Each finding includes a CWE reference and remediation advice.</p>
                         <div className="pt-2">
                            <p className="text-[10px] text-muted italic">Example: Identify "CWE-89: SQL Injection" in a legacy PHP script.</p>
                         </div>
                      </div>
                      <div className="space-y-3">
                         <div className="text-red-400 font-black text-xs uppercase tracking-widest">Step 03</div>
                         <h4 className="font-bold text-main">AI Remediation</h4>
                         <p className="text-xs text-muted leading-relaxed">Click <strong>"Fix All Vulnerabilities"</strong>. The AI will generate a secure version of your code. Review the fix and apply it to the editor.</p>
                         <div className="pt-2">
                            <p className="text-[10px] text-muted italic">Example: Automatically switch from raw SQL queries to prepared statements.</p>
                         </div>
                      </div>
                   </div>
                </div>
              </section>
            </div>
          )}

          {/* USE CASES TAB */}
          {activeTab === 'USE_CASES' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-b border-border pb-8">
                <h2 className="text-4xl font-black text-main tracking-tight uppercase">Real-World Use Cases</h2>
                <p className="text-lg text-muted mt-2">Explore how DevGuard AI solves complex engineering challenges.</p>
              </div>

              <div className="grid gap-12">
                {/* Case 1 */}
                <div className="group relative bg-input/20 rounded-3xl border border-border p-10 hover:bg-input/30 transition-all duration-500">
                  <div className="absolute top-10 right-10 text-6xl font-black text-main/5 select-none">01</div>
                  <div className="flex flex-col md:flex-row gap-10">
                    <div className="md:w-1/3 space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400"><Terminal size={24}/></div>
                      <h3 className="text-2xl font-bold text-main">Legacy Code Modernization</h3>
                      <p className="text-sm text-muted leading-relaxed">Refactoring a 10-year-old monolithic function into clean, testable, and documented TypeScript.</p>
                    </div>
                    <div className="flex-1 space-y-6">
                      <div className="space-y-2">
                        <h4 className="text-xs font-black text-muted uppercase tracking-widest">The Scenario</h4>
                        <p className="text-sm text-main">A developer inherits a 400-line JavaScript function with no comments, nested callbacks, and several hidden bugs.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-card rounded-xl border border-border">
                          <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Action</p>
                          <p className="text-xs text-muted">Run "Analyze" to find logical flaws, then "Add Docs" to understand the flow.</p>
                        </div>
                        <div className="p-4 bg-card rounded-xl border border-border">
                          <p className="text-[10px] font-bold text-green-400 uppercase mb-1">Result</p>
                          <p className="text-xs text-muted">Code is broken into smaller functions, fully documented, and has 100% test coverage.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Case 2 */}
                <div className="group relative bg-input/20 rounded-3xl border border-border p-10 hover:bg-input/30 transition-all duration-500">
                  <div className="absolute top-10 right-10 text-6xl font-black text-main/5 select-none">02</div>
                  <div className="flex flex-col md:flex-row gap-10">
                    <div className="md:w-1/3 space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400"><Shield size={24}/></div>
                      <h3 className="text-2xl font-bold text-main">Infrastructure Hardening</h3>
                      <p className="text-sm text-muted leading-relaxed">Securing cloud configurations before they hit production to prevent data breaches.</p>
                    </div>
                    <div className="flex-1 space-y-6">
                      <div className="space-y-2">
                        <h4 className="text-xs font-black text-muted uppercase tracking-widest">The Scenario</h4>
                        <p className="text-sm text-main">A DevOps engineer is about to deploy a new Kubernetes cluster but isn't sure if the YAML manifests follow best practices.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-card rounded-xl border border-border">
                          <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Action</p>
                          <p className="text-xs text-muted">Paste K8s YAML into Security Scanner. AI detects privileged containers and missing resource limits.</p>
                        </div>
                        <div className="p-4 bg-card rounded-xl border border-border">
                          <p className="text-[10px] font-bold text-green-400 uppercase mb-1">Result</p>
                          <p className="text-xs text-muted">"Fix All" generates hardened YAML with proper SecurityContext and ResourceQuotas.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Case 3 */}
                <div className="group relative bg-input/20 rounded-3xl border border-border p-10 hover:bg-input/30 transition-all duration-500">
                  <div className="absolute top-10 right-10 text-6xl font-black text-main/5 select-none">03</div>
                  <div className="flex flex-col md:flex-row gap-10">
                    <div className="md:w-1/3 space-y-4">
                      <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400"><Network size={24}/></div>
                      <h3 className="text-2xl font-bold text-main">API Integration Testing</h3>
                      <p className="text-sm text-muted leading-relaxed">Rapidly prototyping and testing complex 3rd-party API integrations with variable chaining.</p>
                    </div>
                    <div className="flex-1 space-y-6">
                      <div className="space-y-2">
                        <h4 className="text-xs font-black text-muted uppercase tracking-widest">The Scenario</h4>
                        <p className="text-sm text-main">A frontend developer needs to test a multi-step OAuth flow where the access token from step 1 is required for step 2.</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-card rounded-xl border border-border">
                          <p className="text-[10px] font-bold text-blue-400 uppercase mb-1">Action</p>
                          <p className="text-xs text-muted">Use API Tester to chain the 'access_token' from the first response into the Authorization header of the second.</p>
                        </div>
                        <div className="p-4 bg-card rounded-xl border border-border">
                          <p className="text-[10px] font-bold text-green-400 uppercase mb-1">Result</p>
                          <p className="text-xs text-muted">Integration is verified in minutes without writing a single line of test code.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SRS TAB */}
          {activeTab === 'SRS' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-b border-border pb-8">
                <h2 className="text-4xl font-black text-main tracking-tight uppercase">SRS & Requirements</h2>
                <p className="text-lg text-muted mt-2">Detailed breakdown of functional and technical specifications.</p>
              </div>

              {/* Functional Requirements Table - Technical Dashboard Style */}
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-muted uppercase tracking-[0.3em]">01. Functional Matrix</h3>
                  <div className="flex gap-2">
                    <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-400 text-[10px] font-bold border border-red-500/20">P0: Critical</span>
                    <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 text-[10px] font-bold border border-orange-500/20">P1: High</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-border overflow-hidden shadow-2xl">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-sidebar text-muted uppercase text-[10px] font-black tracking-widest">
                      <tr>
                        <th className="p-5 border-b border-border w-24">ID</th>
                        <th className="p-5 border-b border-border">Requirement Description</th>
                        <th className="p-5 border-b border-border w-32 text-center">Priority</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border bg-card/50">
                      {[
                        { id: 'FR-01', desc: 'LLM-powered multi-language static code analysis.', p: 'P0', c: 'text-red-400 bg-red-500/10' },
                        { id: 'FR-02', desc: 'Intelligent "Auto Fix" with side-by-side diff visualization.', p: 'P0', c: 'text-red-400 bg-red-500/10' },
                        { id: 'FR-03', desc: 'Full REST client with variable chaining and environment support.', p: 'P0', c: 'text-red-400 bg-red-500/10' },
                        { id: 'FR-04', desc: 'CWE/OWASP vulnerability scanning for code and IaC.', p: 'P1', c: 'text-orange-400 bg-orange-500/10' },
                        { id: 'FR-05', desc: 'Global Command Palette for rapid navigation and action execution.', p: 'P2', c: 'text-blue-400 bg-blue-500/10' },
                      ].map((row) => (
                        <tr key={row.id} className="hover:bg-input/30 transition-colors group">
                          <td className="p-5 font-mono text-xs text-muted group-hover:text-main">{row.id}</td>
                          <td className="p-5 text-main font-medium">{row.desc}</td>
                          <td className="p-5 text-center">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-black border border-current/20 ${row.c}`}>
                              {row.p}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Non-Functional Grid */}
              <section className="grid md:grid-cols-3 gap-8">
                <div className="p-6 bg-input/20 rounded-2xl border border-border space-y-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400"><Activity size={16}/></div>
                  <h4 className="font-bold text-main">Performance</h4>
                  <p className="text-xs text-muted leading-relaxed">UI response latency {"<"} 100ms. AI analysis throughput optimized for snippets up to 500 lines.</p>
                </div>
                <div className="p-6 bg-input/20 rounded-2xl border border-border space-y-3">
                  <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400"><Lock size={16}/></div>
                  <h4 className="font-bold text-main">Privacy</h4>
                  <p className="text-xs text-muted leading-relaxed">Zero-knowledge persistence. All code and secrets remain within the local browser context.</p>
                </div>
                <div className="p-6 bg-input/20 rounded-2xl border border-border space-y-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400"><Database size={16}/></div>
                  <h4 className="font-bold text-main">Reliability</h4>
                  <p className="text-xs text-muted leading-relaxed">Graceful degradation during API outages with local cache recovery and retry logic.</p>
                </div>
              </section>

              {/* Technical Specifications - Detailed Explanation */}
              <section className="space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-muted uppercase tracking-[0.3em]">02. Technical Specifications</h3>
                  <div className="h-px flex-1 bg-border mx-8" />
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-main uppercase tracking-widest">AI Engine Orchestration</h4>
                    <p className="text-xs text-muted leading-relaxed">
                      DevGuard utilizes a hybrid LLM orchestration strategy. For complex reasoning tasks like logical bug detection, the system defaults to <strong>Gemini 3.1 Pro</strong>. For high-throughput tasks like documentation generation and unit test creation, it switches to <strong>Gemini 3.1 Flash</strong> to minimize latency.
                    </p>
                    <div className="p-4 bg-input/20 rounded-xl border border-border">
                      <p className="text-[10px] text-muted font-mono leading-relaxed">
                        // Orchestration Logic:<br/>
                        const model = complexity {'>'} 0.7 ? 'gemini-3.1-pro' : 'gemini-3.1-flash';<br/>
                        await ai.models.generateContent({'{'} model, contents {'}'});
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-main uppercase tracking-widest">Security Scanning Methodology</h4>
                    <p className="text-xs text-muted leading-relaxed">
                      Our security scanner implements a multi-layered analysis approach. It first performs a pattern-based scan for known anti-patterns (e.g., hardcoded secrets), followed by a semantic analysis to identify complex flow-based vulnerabilities like Cross-Site Scripting (XSS) and Insecure Direct Object References (IDOR).
                    </p>
                    <div className="flex gap-2">
                       <span className="px-2 py-1 rounded bg-red-500/10 text-red-400 text-[9px] font-bold border border-red-500/20 uppercase tracking-tighter">OWASP Top 10</span>
                       <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400 text-[9px] font-bold border border-blue-500/20 uppercase tracking-tighter">CWE Compliant</span>
                       <span className="px-2 py-1 rounded bg-green-500/10 text-green-400 text-[9px] font-bold border border-green-500/20 uppercase tracking-tighter">IaC Audit</span>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ARCHITECTURE TAB */}
          {activeTab === 'ARCHITECTURE' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-b border-border pb-8">
                <h2 className="text-4xl font-black text-main tracking-tight uppercase">System Architecture</h2>
                <p className="text-lg text-muted mt-2">Technical blueprint and data flow orchestration.</p>
              </div>

              {/* Diagram - Hardware Style */}
              <div className="bg-sidebar rounded-3xl border border-border p-12 flex justify-center shadow-2xl relative overflow-hidden group">
                 <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(147,51,234,0.05),transparent_70%)]" />
                 <svg viewBox="0 0 800 400" className="w-full max-w-4xl h-auto text-main font-mono relative z-10">
                    <defs>
                      <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="currentColor" opacity="0.4"/>
                      </marker>
                      <filter id="glow">
                        <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                        <feMerge>
                          <feMergeNode in="coloredBlur"/>
                          <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                      </filter>
                    </defs>

                    {/* Zones */}
                    <rect x="20" y="20" width="320" height="360" rx="20" fill="var(--bg-card)" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="8,8"/>
                    <text x="180" y="50" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold" letterSpacing="2">BROWSER_RUNTIME</text>

                    <rect x="460" y="20" width="320" height="360" rx="20" fill="var(--bg-card)" stroke="var(--border-color)" strokeWidth="1" strokeDasharray="8,8"/>
                    <text x="620" y="50" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold" letterSpacing="2">EXTERNAL_SERVICES</text>

                    {/* Components */}
                    <g transform="translate(80, 80)">
                       <rect width="200" height="60" rx="12" fill="var(--bg-input)" stroke="var(--border-color)" strokeWidth="2"/>
                       <text x="100" y="35" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold">REACT_UI_LAYER</text>
                    </g>
                    
                    <g transform="translate(80, 180)">
                       <rect width="200" height="60" rx="12" fill="var(--bg-input)" stroke="var(--border-color)" strokeWidth="2"/>
                       <text x="100" y="35" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold">SERVICE_ORCHESTRATOR</text>
                    </g>

                    <g transform="translate(80, 280)">
                       <rect width="200" height="60" rx="12" fill="var(--bg-input)" stroke="var(--border-color)" strokeWidth="2"/>
                       <text x="100" y="35" textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold">LOCAL_PERSISTENCE</text>
                    </g>

                    <g transform="translate(520, 80)">
                       <rect width="200" height="60" rx="12" fill="rgba(147,51,234,0.1)" stroke="#9333ea" strokeWidth="2" filter="url(#glow)"/>
                       <text x="100" y="35" textAnchor="middle" fill="#a855f7" fontSize="12" fontWeight="bold">GEMINI_AI_API</text>
                    </g>

                    <g transform="translate(520, 280)">
                       <rect width="200" height="60" rx="12" fill="rgba(59,130,246,0.1)" stroke="#3b82f6" strokeWidth="2" filter="url(#glow)"/>
                       <text x="100" y="35" textAnchor="middle" fill="#60a5fa" fontSize="12" fontWeight="bold">TARGET_ENDPOINTS</text>
                    </g>

                    {/* Connections */}
                    <path d="M 180 140 L 180 180" stroke="currentColor" strokeWidth="1" strokeDasharray="4,4" markerEnd="url(#arrowhead)"/>
                    <path d="M 180 240 L 180 280" stroke="currentColor" strokeWidth="1" strokeDasharray="4,4" markerEnd="url(#arrowhead)"/>
                    <path d="M 280 210 L 520 110" stroke="#9333ea" strokeWidth="1.5" strokeDasharray="8,4" markerEnd="url(#arrowhead)" opacity="0.6"/>
                    <path d="M 280 210 L 520 310" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="8,4" markerEnd="url(#arrowhead)" opacity="0.6"/>
                 </svg>
              </div>

              <div className="grid md:grid-cols-2 gap-12">
                 <div className="space-y-4">
                    <h3 className="text-xl font-bold text-main uppercase tracking-tight">Data Flow Orchestration</h3>
                    <p className="text-sm text-muted leading-relaxed">
                       The application follows a strictly unidirectional data flow. User inputs are captured by the React UI Layer, which dispatches requests to the Service Orchestrator. This layer manages API authentication, variable substitution, and asynchronous state management.
                    </p>
                 </div>
                 <div className="space-y-4">
                    <h3 className="text-xl font-bold text-main uppercase tracking-tight">Security Boundaries</h3>
                    <p className="text-sm text-muted leading-relaxed">
                       All sensitive operations (API calls, code analysis) are executed directly from the client. No intermediate server is used for data processing, ensuring that your source code and credentials never leave the secure browser sandbox except to reach the intended destination.
                    </p>
                 </div>
              </div>
            </div>
          )}

          {/* ROADMAP TAB */}
          {activeTab === 'FUTURE' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-b border-border pb-8">
                <h2 className="text-4xl font-black text-main tracking-tight uppercase">Roadmap</h2>
                <p className="text-lg text-muted mt-2">The future of DevGuard AI and upcoming feature releases.</p>
              </div>

              <div className="space-y-20">
                 {[
                   { phase: '01', title: 'Enterprise Integration', items: ['GitHub/GitLab OAuth support', 'Team-shared analysis profiles', 'CI/CD pipeline CLI tool'], status: 'Current' },
                   { phase: '02', title: 'Advanced Intelligence', items: ['Multi-file context analysis', 'Custom fine-tuned model support', 'Real-time pair programming mode'], status: 'Q3 2026' },
                   { phase: '03', title: 'Infrastructure Security', items: ['Live cloud resource scanning', 'Terraform drift detection', 'Automated compliance reporting'], status: 'Q4 2026' },
                 ].map((p) => (
                   <div key={p.phase} className="relative flex gap-12 group">
                      <div className="flex flex-col items-center">
                         <div className="text-8xl font-black text-input/50 font-serif leading-none group-hover:text-purple-600/20 transition-colors">{p.phase}</div>
                         <div className="h-full w-px bg-border mt-4" />
                      </div>
                      <div className="pt-4 space-y-6">
                         <div className="flex items-center gap-4">
                            <h3 className="text-3xl font-black text-main uppercase tracking-tight">{p.title}</h3>
                            <span className="px-3 py-1 rounded-full bg-purple-600/10 text-purple-400 text-[10px] font-black border border-purple-600/20">{p.status}</span>
                         </div>
                         <ul className="grid md:grid-cols-2 gap-4">
                            {p.items.map((item, i) => (
                               <li key={i} className="flex items-center gap-3 text-muted text-sm bg-input/20 p-4 rounded-xl border border-border">
                                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                  {item}
                               </li>
                            ))}
                         </ul>
                      </div>
                   </div>
                 ))}
              </div>
            </div>
          )}

          {/* FAQ TAB */}
          {activeTab === 'FAQ' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-b border-border pb-8">
                <h2 className="text-4xl font-black text-main tracking-tight uppercase">FAQ</h2>
                <p className="text-lg text-muted mt-2">Common questions about security, performance, and usage.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                 {[
                   { q: 'Is my code sent to your servers?', a: 'No. DevGuard is a local-first application. Your code is only sent to the Google Gemini API for analysis via secure HTTPS requests. We do not maintain any intermediate servers for data processing.' },
                   { q: 'How is data privacy handled?', a: 'All analysis occurs within the secure sandbox of your browser. We utilize "Zero-Knowledge" principles, meaning your source code, API keys, and testing data are stored exclusively in your browser\'s local storage and are never accessible to DevGuard developers.' },
                   { q: 'Can I use this for large projects?', a: 'Currently, DevGuard is optimized for snippet-level analysis (up to 500 lines). Multi-file context support and repository-wide scanning are on our roadmap for Q3 2026.' },
                   { q: 'Does the API Tester support CORS?', a: 'Direct browser requests are subject to CORS. For endpoints that do not support CORS, you may need to use a local proxy or browser extension. We are working on a built-in proxy solution for future releases.' },
                   { q: 'How accurate is the AI analysis?', a: 'The AI provides high-quality probabilistic analysis based on the Gemini 3.1 Pro model. While it catches many logical flaws and security vulnerabilities, it should be used as a companion tool alongside manual code review and automated CI/CD checks.' },
                   { q: 'Is there an offline mode?', a: 'While the UI and local storage work offline, the AI analysis features require an active internet connection to communicate with the Gemini API endpoints.' },
                 ].map((item, i) => (
                   <div key={i} className="p-8 bg-input/20 rounded-3xl border border-border hover:bg-input/30 transition-all duration-300">
                      <h4 className="text-lg font-bold text-main mb-4 flex gap-3">
                         <HelpCircle className="text-purple-500 shrink-0" />
                         {item.q}
                      </h4>
                      <p className="text-sm text-muted leading-relaxed pl-9">{item.a}</p>
                   </div>
                 ))}
              </div>
            </div>
          )}

          {/* FEEDBACK TAB */}
          {activeTab === 'FEEDBACK' && (
            <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className="border-b border-border pb-8">
                <h2 className="text-4xl font-black text-main tracking-tight uppercase">User Feedback</h2>
                <p className="text-lg text-muted mt-2">Help us shape the future of DevGuard AI. Your insights are invaluable.</p>
              </div>

              <div className="max-w-2xl">
                {feedbackSent ? (
                  <div className="bg-green-500/10 border border-green-500/20 rounded-3xl p-12 text-center space-y-6">
                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center text-green-400 mx-auto">
                      <CheckCircle2 size={40} />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-main">Thank You!</h3>
                      <p className="text-muted">Your feedback has been received. We review every submission to improve the platform.</p>
                    </div>
                    <button 
                      onClick={() => setFeedbackSent(false)}
                      className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors"
                    >
                      Send Another Response
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="space-y-8 bg-input/20 rounded-3xl border border-border p-10">
                    <div className="space-y-4">
                      <label className="text-xs font-black text-muted uppercase tracking-widest">How would you rate your experience?</label>
                      <div className="flex gap-4">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setFeedbackData({ ...feedbackData, rating: star })}
                            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                              feedbackData.rating >= star 
                                ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' 
                                : 'bg-card border border-border text-muted hover:border-muted'
                            }`}
                          >
                            <Star size={20} fill={feedbackData.rating >= star ? "currentColor" : "none"} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-xs font-black text-muted uppercase tracking-widest">Category</label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {['General', 'Bug Report', 'Feature Request', 'UI/UX', 'Performance', 'Security'].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setFeedbackData({ ...feedbackData, category: cat })}
                            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-300 ${
                              feedbackData.category === cat
                                ? 'bg-purple-600 text-white border-purple-600'
                                : 'bg-card border-border text-muted hover:border-muted'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <label className="text-xs font-black text-muted uppercase tracking-widest">Your Message</label>
                      <textarea
                        required
                        value={feedbackData.message}
                        onChange={(e) => setFeedbackData({ ...feedbackData, message: e.target.value })}
                        placeholder="Tell us what you think, suggest a feature, or report an issue..."
                        className="w-full h-40 bg-card border border-border rounded-2xl p-6 text-sm text-main focus:outline-none focus:ring-2 focus:ring-purple-600/50 transition-all resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 bg-purple-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-purple-700 transition-all shadow-xl shadow-purple-600/20 flex items-center justify-center gap-3 group"
                    >
                      Submit Feedback
                      <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </button>
                  </form>
                )}
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="p-6 bg-input/20 rounded-2xl border border-border space-y-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400"><Globe size={16}/></div>
                  <h4 className="font-bold text-main">Community</h4>
                  <p className="text-xs text-muted leading-relaxed">Join our Discord to discuss features with other developers.</p>
                </div>
                <div className="p-6 bg-input/20 rounded-2xl border border-border space-y-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400"><GitBranch size={16}/></div>
                  <h4 className="font-bold text-main">Open Source</h4>
                  <p className="text-xs text-muted leading-relaxed">Contribute to the core engine on GitHub.</p>
                </div>
                <div className="p-6 bg-input/20 rounded-2xl border border-border space-y-3">
                  <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center text-green-400"><Zap size={16}/></div>
                  <h4 className="font-bold text-main">Beta Access</h4>
                  <p className="text-xs text-muted leading-relaxed">Get early access to experimental Gemini 3.5 features.</p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Documentation;
