import React, { useState } from 'react';
import { scanForSecurity, fixSecurityVulnerabilities } from '../services/gemini';
import { SecurityScanResult, Severity } from '../types';
import { Shield, ShieldAlert, Lock, Check, Bug, Download, Printer, AlertOctagon, Wand2, Copy } from 'lucide-react';

const SecurityScanner: React.FC = () => {
  const [content, setContent] = useState('');
  const [scanType, setScanType] = useState<'CODE' | 'CONFIG'>('CODE');
  const [result, setResult] = useState<SecurityScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fixedContent, setFixedContent] = useState<string | null>(null);

  const handleScan = async () => {
    setLoading(true);
    setResult(null);
    setError(null);
    setFixedContent(null);
    try {
      const data = await scanForSecurity(content, scanType);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFixAll = async () => {
    if (!result || !result.vulnerabilities.length) return;
    setFixing(true);
    setError(null);
    try {
      const fixed = await fixSecurityVulnerabilities(content, result.vulnerabilities, scanType);
      setFixedContent(fixed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fix failed');
    } finally {
      setFixing(false);
    }
  };

  const handleApplyFix = () => {
    if (fixedContent) {
      setContent(fixedContent);
      setFixedContent(null);
      setResult(null); // Reset result as content changed
    }
  };

  const handleCopyFixed = () => {
    if (fixedContent) {
      navigator.clipboard.writeText(fixedContent);
    }
  };

  const handleExportJson = () => {
    if (!result) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "security_scan_report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  const getSeverityBg = (s: Severity) => {
    switch (s) {
      case Severity.CRITICAL: return 'bg-red-500/10 border-red-500/30';
      case Severity.HIGH: return 'bg-orange-500/10 border-orange-500/30';
      case Severity.MEDIUM: return 'bg-yellow-500/10 border-yellow-500/30';
      default: return 'bg-blue-500/10 border-blue-500/30';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-400';
    if (score >= 70) return 'text-yellow-400';
    return 'text-red-500';
  };

  return (
    <div className="flex flex-1 min-h-0 gap-6 w-full h-full">
      <div className="flex-1 min-w-0 flex flex-col gap-4 min-h-0 print:hidden">
        <div className="bg-card p-4 rounded-xl border border-border flex-1 flex flex-col min-h-0">
          <div className="flex justify-between items-center mb-4">
             <div className="flex items-center gap-2 text-main font-semibold">
               <Shield size={20} className="text-purple-500" aria-hidden="true"/> Security Audit Input
             </div>
             <div className="flex bg-input rounded-lg p-1 border border-border" role="radiogroup" aria-label="Scan Type">
               <button 
                onClick={() => setScanType('CODE')}
                role="radio"
                aria-checked={scanType === 'CODE'}
                className={`px-3 py-1 text-xs rounded-md transition-all ${scanType === 'CODE' ? 'bg-purple-600 text-white shadow-lg' : 'text-muted hover:text-main'}`}
               >
                 Source Code
               </button>
               <button 
                onClick={() => setScanType('CONFIG')}
                role="radio"
                aria-checked={scanType === 'CONFIG'}
                className={`px-3 py-1 text-xs rounded-md transition-all ${scanType === 'CONFIG' ? 'bg-purple-600 text-white shadow-lg' : 'text-muted hover:text-main'}`}
               >
                 Config File
               </button>
             </div>
          </div>
          
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={scanType === 'CODE' ? "Paste code to scan for SQLi, XSS, etc..." : "Paste JSON/YAML/Docker config..."}
            aria-label="Content to scan"
            className="flex-1 w-full bg-input text-main p-4 font-mono text-sm resize-none rounded-lg border border-border focus:outline-none focus:border-purple-500/50 overflow-y-auto"
          />
          
          <button
            onClick={handleScan}
            disabled={loading || !content}
            aria-label="Run Vulnerability Scan"
            className="mt-4 w-full bg-red-600 hover:bg-red-500 text-white py-3 rounded-lg font-bold flex justify-center items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
             {loading ? 'Scanning Deeply...' : (
               <>
                 <ShieldAlert size={18} aria-hidden="true" /> Run Vulnerability Scan
               </>
             )}
          </button>
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-4 min-h-0 overflow-hidden print:w-full print:overflow-visible">
        {error && (
            <div className="p-4 bg-red-900/10 border border-red-800/50 text-red-200 rounded-lg text-sm flex items-start gap-3" role="alert">
              <AlertOctagon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <div className="whitespace-pre-wrap">{error}</div>
            </div>
        )}

        {result ? (
          <div className="flex-1 overflow-auto space-y-4 pr-2" role="region" aria-label="Scan Results">
            {/* Actions */}
            <div className="flex justify-between items-center print:hidden">
               <div className="flex gap-2">
                 {result.vulnerabilities.length > 0 && (
                   <button 
                    onClick={handleFixAll} 
                    disabled={fixing}
                    className="flex items-center gap-1.5 text-xs bg-purple-600 hover:bg-purple-500 text-white px-4 py-1.5 rounded-lg font-bold transition-all shadow-lg shadow-purple-600/20 disabled:opacity-50"
                   >
                      <Wand2 size={14}/> {fixing ? 'Fixing...' : 'Fix All Vulnerabilities'}
                   </button>
                 )}
               </div>
               <div className="flex gap-2">
                  <button onClick={handleExportJson} className="flex items-center gap-1 text-xs bg-input hover:bg-card border border-border text-main px-3 py-1.5 rounded transition-colors">
                      <Download size={14}/> Export JSON
                  </button>
                  <button onClick={handlePrint} className="flex items-center gap-1 text-xs bg-input hover:bg-card border border-border text-main px-3 py-1.5 rounded transition-colors">
                      <Printer size={14}/> Print Report
                  </button>
               </div>
            </div>

            {/* Fixed Content Preview */}
            {fixedContent && (
              <div className="bg-purple-900/10 border border-purple-500/30 rounded-xl p-4 space-y-3 animate-in fade-in slide-in-from-top-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-purple-400 flex items-center gap-2">
                    <Check size={16}/> AI-Generated Security Fix
                  </h4>
                  <div className="flex gap-2">
                    <button onClick={handleCopyFixed} className="p-1.5 hover:bg-purple-500/20 rounded text-purple-400 transition-colors" title="Copy Fixed Code">
                      <Copy size={14}/>
                    </button>
                    <button onClick={handleApplyFix} className="text-[10px] font-black uppercase tracking-widest bg-purple-600 text-white px-3 py-1 rounded hover:bg-purple-500 transition-colors">
                      Apply to Editor
                    </button>
                  </div>
                </div>
                <pre className="text-[10px] font-mono bg-black/40 p-3 rounded border border-purple-500/20 max-h-48 overflow-auto text-main whitespace-pre-wrap">
                  {fixedContent}
                </pre>
              </div>
            )}

            {/* Summary Card */}
            <div className="bg-card p-6 rounded-xl border border-border flex items-center justify-between relative overflow-hidden print:border-black">
               <div className="absolute top-0 right-0 p-32 bg-purple-600/10 blur-3xl rounded-full pointer-events-none print:hidden" aria-hidden="true" />
               <div>
                 <h3 className="text-muted text-sm font-medium uppercase tracking-wider print:text-black">Security Score</h3>
                 <div className={`text-4xl font-black mt-2 ${getScoreColor(result.securityScore)}`}>
                   {result.securityScore}/100
                 </div>
               </div>
               <div className="text-right">
                  <div className="text-muted text-sm print:text-black">Vulnerabilities Found</div>
                  <div className="text-2xl font-bold text-main mt-1 print:text-black">{result.vulnerabilities.length}</div>
               </div>
            </div>

            {/* List */}
            {result.vulnerabilities.map((vuln, idx) => (
              <div key={idx} className={`rounded-xl border p-5 ${getSeverityBg(vuln.severity)} break-inside-avoid print:border-gray-300`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-main text-lg print:text-black">{vuln.name}</span>
                    {vuln.cwe && <span className="text-xs bg-card/50 px-2 py-1 rounded text-muted font-mono print:border print:border-gray-300">{vuln.cwe}</span>}
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                    vuln.severity === Severity.CRITICAL ? 'bg-red-500 text-white' : 
                    vuln.severity === Severity.HIGH ? 'bg-orange-500 text-white' :
                    'bg-blue-500 text-white'
                  } print:text-black print:bg-gray-200`}>
                    {vuln.severity}
                  </span>
                </div>
                
                <p className="text-main text-sm mb-4 leading-relaxed print:text-black">{vuln.description}</p>
                
                <div className="bg-card/50 p-3 rounded-lg border border-border print:bg-transparent print:border-gray-300">
                   <div className="flex items-center gap-2 text-green-400 text-xs font-bold uppercase mb-1 print:text-black">
                     <Check size={12} aria-hidden="true"/> Remediation
                   </div>
                   <p className="text-muted text-sm print:text-black">{vuln.remediation}</p>
                </div>
              </div>
            ))}
            
            {result.vulnerabilities.length === 0 && (
               <div className="h-full flex flex-col items-center justify-center text-muted bg-card/50 rounded-xl border border-border border-dashed p-8">
                 <Lock size={48} className="mb-4 text-green-500 opacity-50" aria-hidden="true"/>
                 <p>No vulnerabilities detected.</p>
               </div>
            )}
          </div>
        ) : (
          !loading && !error && (
            <div className="h-full bg-card rounded-xl border border-border flex flex-col items-center justify-center text-muted print:hidden">
                <Bug size={64} className="mb-4 opacity-20" aria-hidden="true"/>
                <p className="max-w-xs text-center">Enter code or configuration files to detect potential security threats using Gemini AI.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default SecurityScanner;