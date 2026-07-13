import React, { useState, useEffect, useRef } from 'react';
import { analyzeCode, generateUnitTests, generateDocstrings, fixCodeIssues } from '../services/gemini';
import { AnalysisResult, Severity } from '../types';
import { Play, FileText, CheckCircle, AlertTriangle, AlertOctagon, Info, FileCode, Wand2, AlignLeft, Upload, Sparkles, X, Check, ArrowRightLeft, Languages, Save, ChevronDown, GitBranch, GitCommit, UploadCloud, Layout, Columns, Eye, EyeOff, FileDiff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import prettier from 'prettier';
import parserBabel from 'prettier/plugins/babel';
import parserEstree from 'prettier/plugins/estree';
import ReactDiffViewer from 'react-diff-viewer-continued';

const STORAGE_KEY = 'devguard_code';
const LANGUAGES = ['Auto', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'HTML', 'CSS', 'SQL', 'Shell', 'JSON', 'YAML'];

const detectLanguage = (code: string): string => {
  const c = code.trim();
  if (c.includes('import React') || c.includes('export default') || c.includes('className=')) return 'TypeScript/React';
  if (c.includes('def ') && c.includes(':')) return 'Python';
  if (c.includes('public class') && (c.includes('public static void') || c.includes('System.out'))) return 'Java';
  if (c.includes('#include') && c.includes('std::')) return 'C++';
  if (c.includes('package main') && c.includes('func ')) return 'Go';
  if (c.includes('<!DOCTYPE html>') || c.includes('</div>')) return 'HTML';
  if (c.includes('{') && c.includes('margin:') && c.includes('color:')) return 'CSS';
  if (c.includes('function') || c.includes('const ') || c.includes('let ') || c.includes('=>')) return 'JavaScript';
  return 'Unknown';
};

const CodeAnalyzer: React.FC = () => {
  const [code, setCode] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('Auto');
  const [detectedLanguage, setDetectedLanguage] = useState<string>('Unknown');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [generatedTests, setGeneratedTests] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [docLoading, setDocLoading] = useState(false);
  const [fixLoading, setFixLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Auto Fix Diff State
  const [fixedCode, setFixedCode] = useState<string | null>(null);
  const [showDiff, setShowDiff] = useState(false);
  const [diffMode, setDiffMode] = useState<'split' | 'unified'>('split');
  const [hideUnchanged, setHideUnchanged] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // Git State
  const [gitView, setGitView] = useState(false);
  const [gitStaged, setGitStaged] = useState(false);
  const [commitMsg, setCommitMsg] = useState('');
  const [gitHistory, setGitHistory] = useState<{msg: string, sha: string}[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active Language Logic
  const activeLanguage = selectedLanguage === 'Auto' ? detectedLanguage : selectedLanguage;

  useEffect(() => {
    const savedCode = localStorage.getItem(STORAGE_KEY);
    if (savedCode) {
      setCode(savedCode);
    } else {
      setCode('// Paste your code here...\nfunction calculateTotal(items) {\n  let total = 0;\n  for(let i=0; i<items.length; i++) {\n    total += items[i].price;\n  }\n  return total;\n}');
    }
  }, []);

  useEffect(() => {
    const handleGlobalAnalyze = () => {
      if (code && !loading) {
        handleAnalyze();
      }
    };
    window.addEventListener('devguard:analyze_code', handleGlobalAnalyze);
    return () => window.removeEventListener('devguard:analyze_code', handleGlobalAnalyze);
  }, [code, loading]);

  // Language Detection
  useEffect(() => {
    setDetectedLanguage(detectLanguage(code));
  }, [code]);

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      localStorage.setItem(STORAGE_KEY, code);
      setLastSaved(new Date());
    }, 30000);
    return () => clearInterval(interval);
  }, [code]);

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    localStorage.setItem(STORAGE_KEY, newCode);
    if (gitStaged) setGitStaged(false); // Unstage on change
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setFixedCode(null);
    setShowDiff(false);
    try {
      const data = await analyzeCode(code, activeLanguage);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateTests = async () => {
    setTestLoading(true);
    try {
      const tests = await generateUnitTests(code, activeLanguage);
      setGeneratedTests(tests);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Test gen failed');
    } finally {
      setTestLoading(false);
    }
  };

  const handleGenerateDocs = async () => {
    setDocLoading(true);
    setError(null);
    try {
      const documentedCode = await generateDocstrings(code, activeLanguage);
      if (!documentedCode || documentedCode === code) {
        throw new Error("No documentation generated or code unchanged.");
      }
      handleCodeChange(documentedCode);
    } catch (err) {
      console.error("Docs generation error:", err);
      setError('Failed to generate documentation. Try again.');
    } finally {
      setDocLoading(false);
    }
  };

  const handleFormatCode = async () => {
    try {
      const formatted = await prettier.format(code, {
        parser: 'babel',
        plugins: [parserBabel, parserEstree],
      });
      handleCodeChange(formatted);
    } catch (err) {
      setError('Formatting failed: Invalid syntax (supports JS/TS)');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        handleCodeChange(content);
      };
      reader.readAsText(file);
    }
  };

  const handleAutoFix = async () => {
    if (!result || !result.issues.length) return;
    
    setFixLoading(true);
    try {
      const fixed = await fixCodeIssues(code, result.issues, activeLanguage);
      if (!fixed) throw new Error("Could not generate fixed code");
      setFixedCode(fixed);
      setShowDiff(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fix failed');
    } finally {
      setFixLoading(false);
    }
  };

  const applyFix = async () => {
    if (fixedCode) {
      const newCode = fixedCode;
      
      handleCodeChange(newCode);
      setShowDiff(false);
      setFixedCode(null);
      
      // Reset state for re-analysis
      setResult(null);
      setError(null);
      setLoading(true);
      
      try {
        const langToUse = selectedLanguage === 'Auto' ? detectLanguage(newCode) : selectedLanguage;
        const data = await analyzeCode(newCode, langToUse);
        setResult(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Re-analysis failed');
      } finally {
        setLoading(false);
      }
    }
  };

  // Git Actions
  const handleStage = () => setGitStaged(true);
  const handleCommit = () => {
    if (!commitMsg) return alert("Enter a commit message");
    const sha = Math.random().toString(36).substring(7);
    setGitHistory(prev => [{msg: commitMsg, sha}, ...prev]);
    setGitStaged(false);
    setCommitMsg('');
    alert(`Committed locally: ${sha}`);
  };
  const handlePush = () => {
     alert("Pushing to remote repository... (Simulated)\nConfigure GitHub Token in Project Settings for live integration.");
  };

  const getSeverityColor = (severity: Severity) => {
    switch (severity) {
      case Severity.CRITICAL: return 'text-red-500 border-red-500/20 bg-red-500/10';
      case Severity.HIGH: return 'text-orange-500 border-orange-500/20 bg-orange-500/10';
      case Severity.MEDIUM: return 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10';
      case Severity.LOW: return 'text-blue-500 border-blue-500/20 bg-blue-500/10';
      default: return 'text-muted';
    }
  };

  const getSeverityIcon = (severity: Severity) => {
    switch (severity) {
      case Severity.CRITICAL: return <AlertOctagon size={16} />;
      case Severity.HIGH: return <AlertTriangle size={16} />;
      case Severity.MEDIUM: return <AlertTriangle size={16} />;
      default: return <Info size={16} />;
    }
  };

  // Button Styles
  const btnBase = "flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 border focus:outline-none focus:ring-2 focus:ring-purple-500";
  const btnSecondary = `${btnBase} bg-card text-muted border-border hover:bg-input hover:text-main`;
  const btnPrimary = `${btnBase} bg-purple-600 text-white border-purple-500 hover:bg-purple-500 shadow-lg shadow-purple-900/20`;
  const btnAi = `${btnBase} bg-blue-900/20 text-blue-400 border-blue-500/30 hover:bg-blue-900/40`;
  const btnSuccess = `${btnBase} bg-green-600 text-white border-green-500 hover:bg-green-500 shadow-lg shadow-green-900/20`;

  return (
    <div className="flex gap-4 w-full h-full min-h-0">
      {/* Input Section */}
      <div className="flex-1 min-w-0 flex flex-col bg-card rounded-xl overflow-hidden border border-border relative shadow-xl">
        {/* Header Bar */}
        <div className="px-4 py-3 bg-card/80 backdrop-blur-sm border-b border-border flex justify-between items-center z-10">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-main flex items-center gap-2">
              {showDiff ? <FileDiff size={18} className="text-purple-400"/> : <FileText size={18} className="text-purple-400" aria-hidden="true" />}
              {showDiff ? 'Review Proposed Fixes' : 'Source Code Editor'}
            </span>
            {!showDiff && (
              <>
                 <div className="relative group">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none text-muted">
                      <Languages size={12} aria-hidden="true" />
                    </div>
                    <select 
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      aria-label="Select Programming Language"
                      className="bg-input hover:bg-card text-muted text-[10px] pl-7 pr-6 py-1 rounded border border-border focus:outline-none focus:border-purple-500 appearance-none font-medium cursor-pointer transition-colors uppercase tracking-wide"
                    >
                      {LANGUAGES.map(lang => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-muted">
                      <ChevronDown size={10} aria-hidden="true" />
                    </div>
                 </div>
                 {selectedLanguage === 'Auto' && (
                    <span className="text-[10px] text-muted italic">Detected: {detectedLanguage}</span>
                 )}
              </>
            )}
            {lastSaved && !showDiff && (
               <span className="text-[10px] text-muted flex items-center gap-1 ml-2">
                 <Save size={10} aria-hidden="true" /> Saved {lastSaved.toLocaleTimeString()}
               </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {!showDiff ? (
              <>
                <button onClick={() => setGitView(!gitView)} className={`${btnSecondary} ${gitView ? 'bg-input text-main' : ''}`} title="Git Operations">
                   <GitBranch size={14}/> Git
                </button>
                <div className="w-px h-4 bg-border mx-1"></div>
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !code}
                  className={btnPrimary}
                  aria-label="Analyze Code"
                >
                  {loading ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Play size={14} aria-hidden="true" />} 
                  {loading ? 'Analyzing...' : 'Analyze Code'}
                </button>
              </>
            ) : (
              <>
                 <button onClick={() => setShowDiff(false)} className={btnSecondary} aria-label="Cancel Fix Review">
                   <X size={14} aria-hidden="true" /> Cancel
                 </button>
                 <button onClick={applyFix} className={btnSuccess} aria-label="Apply Fixes">
                   <Check size={14} aria-hidden="true" /> Apply Fixes
                 </button>
              </>
            )}
          </div>
        </div>

        {/* Toolbar - Only show in Editor Mode */}
        {!showDiff && !gitView && (
          <div className="px-4 py-2 bg-input/50 border-b border-border flex items-center gap-4 overflow-x-auto">
            <div className="flex items-center gap-2 pr-4 border-r border-border">
               <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" aria-hidden="true" />
               <button onClick={() => fileInputRef.current?.click()} className={btnSecondary} title="Import File" aria-label="Import File">
                 <Upload size={14} aria-hidden="true" /> Import
               </button>
               <button onClick={handleFormatCode} disabled={!code} className={btnSecondary} title="Format Code" aria-label="Format Code">
                 <AlignLeft size={14} aria-hidden="true" /> Format
               </button>
            </div>
            
            <div className="flex items-center gap-2">
               <button onClick={handleGenerateDocs} disabled={docLoading || !code} className={btnAi} title="Add simple documentation" aria-label="Add simple documentation">
                  <FileCode size={14} aria-hidden="true" /> {docLoading ? '...' : 'Add Docs'}
               </button>
               <button onClick={handleGenerateDocs} disabled={docLoading || !code} className={btnAi} title="Generate comprehensive docstrings" aria-label="Generate comprehensive docstrings">
                  <FileText size={14} aria-hidden="true" /> Generate Docstrings
               </button>
               <button onClick={handleGenerateTests} disabled={testLoading || !code} className={btnAi} title="Generate Unit Tests" aria-label="Generate Unit Tests">
                  <Wand2 size={14} aria-hidden="true" /> {testLoading ? 'Generating...' : 'Gen Tests'}
               </button>
            </div>
          </div>
        )}

        {/* Git View Panel */}
        {gitView && !showDiff && (
          <div className="px-4 py-3 bg-input border-b border-border">
             <div className="flex items-center justify-between mb-2">
               <span className="text-xs font-bold uppercase text-muted">Git Operations (Local/Simulated)</span>
               <button onClick={handlePush} className="text-xs flex items-center gap-1 text-blue-400 hover:text-blue-300"><UploadCloud size={12}/> Push to Remote</button>
             </div>
             <div className="flex gap-2">
                <button onClick={handleStage} disabled={gitStaged} className={`flex-1 py-1.5 text-xs rounded border ${gitStaged ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-card text-muted border-border hover:text-main'}`}>
                   {gitStaged ? 'Changes Staged' : 'Stage Changes'}
                </button>
                <div className="flex-[2] flex gap-2">
                   <input 
                      value={commitMsg}
                      onChange={e => setCommitMsg(e.target.value)}
                      placeholder="Commit message..."
                      className="flex-1 bg-card border border-border rounded px-2 text-xs text-main"
                      disabled={!gitStaged}
                   />
                   <button onClick={handleCommit} disabled={!gitStaged || !commitMsg} className="px-3 bg-purple-600 text-white rounded text-xs font-bold disabled:opacity-50">
                      Commit
                   </button>
                </div>
             </div>
             {gitHistory.length > 0 && (
                <div className="mt-2 pt-2 border-t border-border max-h-20 overflow-y-auto">
                   {gitHistory.map((h, i) => (
                      <div key={i} className="text-[10px] text-muted flex gap-2 font-mono">
                         <span className="text-purple-400">{h.sha}</span>
                         <span>{h.msg}</span>
                      </div>
                   ))}
                </div>
             )}
          </div>
        )}
        
        {/* Editor Area */}
        <div className="flex-1 relative flex flex-col min-h-0">
          {showDiff ? (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Diff Controls */}
              <div className="px-4 py-2 bg-card border-b border-border flex justify-between items-center shrink-0">
                <div className="flex items-center gap-4 text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/30 border border-red-500/50"></span>
                    <span className="text-muted">Original (Removed)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/30 border border-green-500/50"></span>
                    <span className="text-muted">Fixed (Added)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex bg-input rounded-lg p-0.5 border border-border">
                    <button 
                      onClick={() => setDiffMode('split')}
                      className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${diffMode === 'split' ? 'bg-card text-main shadow-sm text-purple-400' : 'text-muted hover:text-main'}`}
                      title="Side-by-side view"
                    >
                      <Columns size={12}/> Split
                    </button>
                    <button 
                      onClick={() => setDiffMode('unified')}
                      className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${diffMode === 'unified' ? 'bg-card text-main shadow-sm text-purple-400' : 'text-muted hover:text-main'}`}
                      title="Inline view"
                    >
                      <Layout size={12}/> Unified
                    </button>
                  </div>
                  
                  <div className="w-px h-4 bg-border mx-1"></div>

                  <button 
                    onClick={() => setHideUnchanged(!hideUnchanged)}
                    className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border border-transparent transition-all ${hideUnchanged ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' : 'text-muted hover:text-main hover:bg-input'}`}
                    title={hideUnchanged ? "Show all lines" : "Show changes only"}
                  >
                    {hideUnchanged ? <EyeOff size={12}/> : <Eye size={12}/>} 
                    {hideUnchanged ? 'Focus Changes' : 'All Lines'}
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-input custom-diff-container min-h-0">
                {fixedCode ? (
                  // @ts-ignore
                  <ReactDiffViewer
                    oldValue={code}
                    newValue={fixedCode}
                    splitView={diffMode === 'split'}
                    useDarkTheme={true} 
                    showDiffOnly={hideUnchanged}
                    leftTitle="Current Code"
                    rightTitle="Proposed Fix"
                    styles={{
                      variables: {
                        dark: {
                          diffViewerBackground: 'var(--bg-input)',
                          diffViewerTitleBackground: 'var(--bg-card)',
                          diffViewerTitleColor: 'var(--text-main)',
                          diffViewerColor: 'var(--text-main)',
                          addedBackground: 'rgba(34, 197, 94, 0.1)',
                          addedColor: 'var(--text-main)',
                          removedBackground: 'rgba(239, 68, 68, 0.1)',
                          removedColor: 'var(--text-main)',
                          wordAddedBackground: 'rgba(34, 197, 94, 0.4)',
                          wordRemovedBackground: 'rgba(239, 68, 68, 0.4)',
                          gutterBackground: 'var(--bg-sidebar)',
                          gutterColor: 'var(--text-muted)',
                        }
                      },
                      line: {
                         fontFamily: '"JetBrains Mono", monospace',
                         fontSize: '13px',
                         lineHeight: '1.6',
                      },
                      codeFold: {
                         fontFamily: '"Inter", sans-serif',
                         fontSize: '12px',
                         backgroundColor: 'var(--bg-card)',
                         color: 'var(--text-muted)',
                         borderBottom: '1px solid var(--border-color)',
                      },
                      titleBlock: {
                         fontFamily: '"Inter", sans-serif',
                         fontSize: '12px',
                         fontWeight: 600,
                         borderBottom: '1px solid var(--border-color)',
                         padding: '12px'
                      },
                      gutter: {
                         minWidth: '40px',
                         padding: '0 8px',
                         textAlign: 'right',
                         borderRight: '1px solid var(--border-color)',
                         userSelect: 'none',
                      },
                      marker: {
                         width: '20px',
                         padding: '0 8px',
                         userSelect: 'none',
                      }
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-red-400 p-8 text-center">
                    <AlertTriangle size={48} className="mb-4 opacity-50" />
                    <h3 className="text-lg font-bold mb-2">Diff Generation Failed</h3>
                    <p className="text-sm text-muted mb-6">The fixed code could not be loaded or is invalid.</p>
                    <button onClick={() => setShowDiff(false)} className={btnSecondary}>Return to Editor</button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              className="flex-1 w-full bg-input text-main p-6 font-mono text-sm resize-none focus:outline-none leading-relaxed overflow-y-auto"
              placeholder={`// Paste your ${activeLanguage} code here...`}
              spellCheck={false}
              aria-label="Code Editor"
            />
          )}
        </div>

        {generatedTests && !showDiff && (
          <div className="h-1/3 border-t border-border flex flex-col bg-input">
             <div className="px-4 py-2 bg-card text-xs font-semibold text-green-400 border-b border-border flex justify-between items-center">
               <span>Generated Unit Tests</span>
               <button onClick={() => setGeneratedTests('')} className="text-muted hover:text-main" aria-label="Close Tests"><X size={12}/></button>
             </div>
             <div className="flex-1 p-4 font-mono text-sm text-muted overflow-auto whitespace-pre-wrap">
               {generatedTests}
             </div>
          </div>
        )}
      </div>

      {/* Output Section */}
      <div className="w-[420px] shrink-0 bg-card rounded-xl border border-border flex flex-col min-h-0 overflow-hidden shadow-xl h-full">
        <div className="p-4 border-b border-border bg-card/80 backdrop-blur-sm flex justify-between items-center">
          <h2 className="text-sm font-bold text-main flex items-center gap-2"><Sparkles size={16} className="text-yellow-500" aria-hidden="true" /> AI Analysis</h2>
          {result && result.issues.length > 0 && !showDiff && (
             <button 
              onClick={handleAutoFix}
              disabled={fixLoading}
              className="flex items-center gap-1.5 text-xs bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded font-bold shadow-lg shadow-green-900/20 transition-all disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500"
              aria-label="Auto Fix Issues"
             >
               <Wand2 size={12} aria-hidden="true" /> {fixLoading ? 'Fixing...' : 'Auto Fix'}
             </button>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
          {error && (
            <div className="p-4 bg-red-900/10 border border-red-800/50 text-red-200 rounded-lg text-sm flex items-start gap-3" role="alert">
              <AlertOctagon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div className="whitespace-pre-wrap">{error}</div>
            </div>
          )}

          {!result && !loading && !error && (
            <div className="flex flex-col items-center justify-center h-64 text-muted">
              <div className="w-16 h-16 bg-input rounded-full flex items-center justify-center mb-4">
                 <CheckCircle size={32} className="opacity-20" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium">Ready to analyze</p>
              <p className="text-xs mt-1">Select an action from the toolbar</p>
            </div>
          )}

          {loading && (
             <div className="flex flex-col items-center justify-center h-64 text-purple-400" role="status">
              <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-4"/>
              <p className="text-sm animate-pulse">Gemini is analyzing logic...</p>
            </div>
          )}

          {result && (
            <>
              {/* Score Card */}
              <div className="p-5 bg-gradient-to-br from-card to-input rounded-xl border border-border flex items-center justify-between relative overflow-hidden">
                <div className="relative z-10">
                  <span className="text-muted text-xs font-bold uppercase tracking-wider">Quality Score</span>
                  <div className={`text-3xl font-black mt-1 ${
                    result.qualityScore >= 80 ? 'text-green-400' :
                    result.qualityScore >= 60 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {result.qualityScore}
                  </div>
                </div>
                <div className="relative z-10 text-right">
                   <div className="text-xs text-muted">Issues Found</div>
                   <div className="text-xl font-bold text-main">{result.issues.length}</div>
                </div>
              </div>

              {/* Summary */}
              <div className="p-4 bg-input/50 rounded-xl border border-border text-sm text-main leading-relaxed">
                 <h3 className="text-muted text-[10px] uppercase font-bold mb-2 flex items-center gap-1"><Info size={10} aria-hidden="true"/> Executive Summary</h3>
                 <div className="prose prose-invert prose-sm max-w-none text-muted">
                   <ReactMarkdown>{result.summary}</ReactMarkdown>
                 </div>
              </div>

              {/* Issues List */}
              <div className="space-y-3">
                <h3 className="text-muted text-[10px] uppercase font-bold pl-1">Detailed Findings</h3>
                {result.issues.map((issue, idx) => (
                  <div key={idx} className="group bg-input rounded-lg border border-border p-3 hover:border-purple-500/30 transition-all duration-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold border ${getSeverityColor(issue.severity)}`}>
                        {getSeverityIcon(issue.severity)}
                        {issue.severity}
                      </span>
                      {issue.line && <span className="text-[10px] text-muted font-mono bg-card px-1.5 py-0.5 rounded">Ln {issue.line}</span>}
                    </div>
                    <h4 className="text-main font-medium text-sm mb-1 group-hover:text-purple-300 transition-colors">{issue.title}</h4>
                    <p className="text-muted text-xs mb-3 leading-relaxed">{issue.description}</p>
                    <div className="text-xs bg-card p-2.5 rounded text-main font-mono border-l-2 border-purple-500/50 flex gap-2">
                      <span className="shrink-0" aria-hidden="true">💡</span>
                      <span>{issue.suggestion}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CodeAnalyzer;