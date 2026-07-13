import React, { useState, useEffect } from 'react';
import { HttpMethod, ApiRequestHeader, ApiTestResult, ApiHistoryItem, AuthConfig, AuthType, SavedApiRequest, EnvironmentVariable } from '../types';
import { generateApiTestPlan } from '../services/gemini';
import { Play, Plus, Trash2, Code2, Clock, Database, Braces, History, RotateCcw, FileText, Table, Save, FolderOpen, Key, Link2, Search, Filter, X, Download, ArrowRight, Copy, AlertCircle, Wand2, Split, Network } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const HISTORY_KEY = 'devguard_api_history';
const SAVED_KEY = 'devguard_api_saved';
const VARS_KEY = 'devguard_api_vars';

// Simple JSON Syntax Highlighter Component
const JsonView: React.FC<{ data: any }> = ({ data }) => {
  const formatJson = (obj: any, indent = 0): React.ReactElement[] => {
    if (obj === null) return [<span key="null" className="text-red-400">null</span>];
    if (typeof obj === 'boolean') return [<span key="bool" className="text-yellow-400">{obj.toString()}</span>];
    if (typeof obj === 'number') return [<span key="num" className="text-blue-400">{obj}</span>];
    if (typeof obj === 'string') return [<span key="str" className="text-green-400">"{obj}"</span>];
    
    if (Array.isArray(obj)) {
      if (obj.length === 0) return [<span key="empty-arr" className="text-muted">[]</span>];
      return [
        <span key="open-arr" className="text-muted">[</span>,
        <div key="arr-content" className="pl-4 border-l border-border/30 ml-1">
          {obj.map((item, i) => (
            <div key={i}>
              {formatJson(item, indent + 2)}
              {i < obj.length - 1 && <span className="text-muted">,</span>}
            </div>
          ))}
        </div>,
        <span key="close-arr" className="text-muted">]</span>
      ];
    }

    if (typeof obj === 'object') {
      const keys = Object.keys(obj);
      if (keys.length === 0) return [<span key="empty-obj" className="text-muted">{"{}"}</span>];
      return [
        <span key="open-obj" className="text-muted">{"{"}</span>,
        <div key="obj-content" className="pl-4 border-l border-border/30 ml-1">
          {keys.map((key, i) => (
            <div key={key}>
              <span className="text-purple-400">"{key}"</span>
              <span className="text-muted">: </span>
              {formatJson(obj[key], indent + 2)}
              {i < keys.length - 1 && <span className="text-muted">,</span>}
            </div>
          ))}
        </div>,
        <span key="close-obj" className="text-muted">{"}"}</span>
      ];
    }
    return [<span>{String(obj)}</span>];
  };

  return <div className="font-mono text-xs whitespace-pre-wrap text-main select-text">{formatJson(data)}</div>;
};

const ApiTester: React.FC = () => {
  // State
  const [method, setMethod] = useState<HttpMethod>(HttpMethod.GET);
  const [url, setUrl] = useState<string>('https://jsonplaceholder.typicode.com/posts/1');
  const [headers, setHeaders] = useState<ApiRequestHeader[]>([{ key: 'Content-Type', value: 'application/json' }]);
  const [body, setBody] = useState<string>('');
  const [auth, setAuth] = useState<AuthConfig>({ type: AuthType.NONE });
  
  const [activeTab, setActiveTab] = useState<'PARAMS' | 'AUTH' | 'HEADERS' | 'BODY' | 'VARS'>('HEADERS');
  
  const [response, setResponse] = useState<ApiTestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiTestPlan, setAiTestPlan] = useState<string>('');
  const [generatingPlan, setGeneratingPlan] = useState(false);
  
  const [history, setHistory] = useState<ApiHistoryItem[]>([]);
  const [savedRequests, setSavedRequests] = useState<SavedApiRequest[]>([]);
  const [variables, setVariables] = useState<EnvironmentVariable[]>([]);
  
  const [showHistory, setShowHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [historyFilterMethod, setHistoryFilterMethod] = useState<string>('ALL');
  
  const [showSaved, setShowSaved] = useState(false);
  const [responseView, setResponseView] = useState<'JSON' | 'RAW' | 'HEADERS'>('JSON');

  // Chaining
  const [chainPath, setChainPath] = useState('');
  const [chainVarName, setChainVarName] = useState('');

  // UI Error
  const [uiError, setUiError] = useState<string | null>(null);

  // Initialization
  useEffect(() => {
    const savedHist = localStorage.getItem(HISTORY_KEY);
    if (savedHist) setHistory(JSON.parse(savedHist));
    
    const savedReqs = localStorage.getItem(SAVED_KEY);
    if (savedReqs) setSavedRequests(JSON.parse(savedReqs));

    const savedVars = localStorage.getItem(VARS_KEY);
    if (savedVars) setVariables(JSON.parse(savedVars));
  }, []);

  useEffect(() => {
    const handleGlobalSend = () => {
      if (!loading) {
        handleSend();
      }
    };
    window.addEventListener('devguard:send_api_request', handleGlobalSend);
    return () => window.removeEventListener('devguard:send_api_request', handleGlobalSend);
  }, [loading, url, method, headers, body, auth, variables]);

  // Persistence Helpers
  const saveHistory = (newHistory: ApiHistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  };

  const saveSavedRequests = (newSaved: SavedApiRequest[]) => {
    setSavedRequests(newSaved);
    localStorage.setItem(SAVED_KEY, JSON.stringify(newSaved));
  };

  const saveVariables = (newVars: EnvironmentVariable[]) => {
    setVariables(newVars);
    localStorage.setItem(VARS_KEY, JSON.stringify(newVars));
  };

  // Variable Substitution
  const substituteVariables = (str: string): string => {
    if (!str) return '';
    let result = str;
    variables.forEach(v => {
      const regex = new RegExp(`{{${v.key}}}`, 'g');
      result = result.replace(regex, v.value);
    });
    return result;
  };

  // Validation
  const validateRequest = (): boolean => {
    setUiError(null);
    if (!url.trim()) {
      setUiError("URL is required");
      return false;
    }
    
    if (auth.type === AuthType.BASIC && (!auth.username || !auth.password)) {
      setUiError("Basic Auth requires username and password");
      return false;
    }
    if (auth.type === AuthType.BEARER && !auth.token) {
      setUiError("Bearer Token is required");
      return false;
    }
    if (auth.type === AuthType.API_KEY && (!auth.apiKeyKey || !auth.apiKeyValue)) {
      setUiError("API Key requires key and value");
      return false;
    }

    return true;
  };

  // Sending Request
  const handleSend = async () => {
    if (!validateRequest()) return;

    setLoading(true);
    setResponse(null);
    const startTime = performance.now();
    try {
      const finalUrl = substituteVariables(url);
      const finalBody = substituteVariables(body);
      const headerObj: Record<string, string> = {};
      
      // Standard Headers
      headers.forEach(h => { if(h.key) headerObj[substituteVariables(h.key)] = substituteVariables(h.value); });
      
      // Auth Headers
      if (auth.type === AuthType.BASIC && auth.username && auth.password) {
        const creds = btoa(`${substituteVariables(auth.username)}:${substituteVariables(auth.password)}`);
        headerObj['Authorization'] = `Basic ${creds}`;
      } else if (auth.type === AuthType.BEARER && auth.token) {
        headerObj['Authorization'] = `Bearer ${substituteVariables(auth.token)}`;
      } else if (auth.type === AuthType.API_KEY && auth.apiKeyLocation === 'HEADER' && auth.apiKeyKey && auth.apiKeyValue) {
        headerObj[substituteVariables(auth.apiKeyKey)] = substituteVariables(auth.apiKeyValue);
      }

      // Query Params for API Key
      let fetchUrl = finalUrl;
      if (auth.type === AuthType.API_KEY && auth.apiKeyLocation === 'QUERY' && auth.apiKeyKey && auth.apiKeyValue) {
        const separator = fetchUrl.includes('?') ? '&' : '?';
        fetchUrl += `${separator}${substituteVariables(auth.apiKeyKey)}=${substituteVariables(auth.apiKeyValue)}`;
      }

      const options: RequestInit = {
        method,
        headers: headerObj,
      };

      if (method !== HttpMethod.GET && finalBody) {
        options.body = finalBody;
      }

      const res = await fetch(fetchUrl, options);
      
      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
          data = await res.json().catch(() => ({ error: 'Could not parse JSON' }));
      } else {
          data = await res.text();
      }
      
      const endTime = performance.now();

      const resHeaders: Record<string, string> = {};
      res.headers.forEach((v, k) => resHeaders[k] = v);

      const status = res.status;
      
      setResponse({
        status: status,
        statusText: res.statusText,
        headers: resHeaders,
        body: data,
        duration: Math.round(endTime - startTime),
        size: typeof data === 'string' ? data.length : JSON.stringify(data).length
      });

      // History
      const newItem: ApiHistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        method,
        url,
        headers,
        body,
        status,
        auth
      };
      saveHistory([newItem, ...history].slice(0, 50));

    } catch (err) {
      setUiError('Request failed. Check console for CORS or network issues. Ensure the API allows requests from localhost.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Variable Extraction Logic
  const handleExtractVariable = () => {
    if (!response || !response.body || !chainPath || !chainVarName) return;
    try {
      const parts = chainPath.split('.');
      let current: any = response.body;
      for (const part of parts) {
        if (current && typeof current === 'object' && part in current) {
          current = current[part];
        } else {
          setUiError(`Path '${chainPath}' not found in response`);
          return;
        }
      }
      
      const valString = typeof current === 'object' ? JSON.stringify(current) : String(current);
      
      const newVars = [...variables.filter(v => v.key !== chainVarName), { key: chainVarName, value: valString }];
      saveVariables(newVars);
      setActiveTab('VARS');
      setChainPath('');
      setChainVarName('');
      setUiError(null);
    } catch(e) {
      setUiError('Error extracting variable');
    }
  };

  // Actions
  const handleSaveRequest = () => {
    const name = prompt("Enter a name for this request:");
    if (!name) return;
    const newReq: SavedApiRequest = {
      id: Date.now().toString(),
      name,
      method,
      url,
      headers,
      body,
      auth
    };
    saveSavedRequests([...savedRequests, newReq]);
    setShowSaved(true);
  };

  const handleExportSaved = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(savedRequests, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `devguard_requests_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const copyResponseToClipboard = () => {
     if (response && response.body) {
        const text = typeof response.body === 'string' ? response.body : JSON.stringify(response.body, null, 2);
        navigator.clipboard.writeText(text);
     }
  };

  const loadRequest = (req: SavedApiRequest | ApiHistoryItem) => {
    setMethod(req.method);
    setUrl(req.url);
    setHeaders(req.headers || []);
    setBody(req.body || '');
    if ((req as any).auth) setAuth((req as any).auth);
    else setAuth({ type: AuthType.NONE });
    
    setShowHistory(false);
    setShowSaved(false);
    setUiError(null);
  };

  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    try {
      const plan = await generateApiTestPlan(method, url, body);
      setAiTestPlan(plan);
    } catch (error) {
      console.error(error);
    } finally {
      setGeneratingPlan(false);
    }
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'text-green-400';
    if (status >= 300 && status < 400) return 'text-yellow-400';
    return 'text-red-400';
  };

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.url.toLowerCase().includes(historySearch.toLowerCase());
    const matchesMethod = historyFilterMethod === 'ALL' || item.method === historyFilterMethod;
    return matchesSearch && matchesMethod;
  });

  return (
    <div className="flex flex-col flex-1 min-h-0 space-y-4 relative w-full h-full">
      {/* Top Bar - Request Builder */}
      <div className="bg-card p-4 rounded-xl border border-border space-y-4 shadow-sm shrink-0">
        {uiError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-200 text-sm px-4 py-2 rounded flex items-center gap-2 animate-in slide-in-from-top-2">
            <AlertCircle size={16}/> {uiError}
            <button onClick={() => setUiError(null)} className="ml-auto hover:text-white"><X size={14}/></button>
          </div>
        )}

        <div className="flex gap-2">
          {/* History/Saved Toggle */}
          <div className="flex bg-input rounded border border-border p-0.5">
            <button onClick={() => {setShowHistory(!showHistory); setShowSaved(false);}} className={`px-2 py-1 rounded ${showHistory ? 'bg-card text-main shadow-sm' : 'text-muted hover:text-main'}`} title="History" aria-label="Toggle History"><History size={16}/></button>
            <button onClick={() => {setShowSaved(!showSaved); setShowHistory(false);}} className={`px-2 py-1 rounded ${showSaved ? 'bg-card text-main shadow-sm' : 'text-muted hover:text-main'}`} title="Saved Requests" aria-label="Toggle Saved Collections"><FolderOpen size={16}/></button>
          </div>

          <select value={method} onChange={(e) => setMethod(e.target.value as HttpMethod)} className="bg-input text-main font-bold text-sm rounded px-3 border border-border focus:border-purple-500 focus:outline-none" aria-label="HTTP Method">
            {Object.values(HttpMethod).map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enter Request URL (use {{var}} for variables)" className="flex-1 bg-input text-main px-4 py-2 text-sm rounded border border-border focus:border-purple-500 focus:outline-none font-mono" aria-label="Request URL" />
          <button onClick={handleSaveRequest} className="bg-input hover:bg-card text-main px-3 rounded font-medium text-sm transition-colors border border-border" title="Save Request" aria-label="Save Request"><Save size={16}/></button>
          <button onClick={handleSend} disabled={loading} className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded font-medium text-sm transition-colors flex items-center gap-2" aria-label="Send Request">
            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Play size={16} aria-hidden="true" />} Send
          </button>
        </div>

        {/* Configuration Tabs */}
        <div>
          <div className="flex border-b border-border mb-2 gap-4" role="tablist">
             {['HEADERS', 'AUTH', 'BODY', 'VARS'].map(tab => (
               <button 
                key={tab} 
                onClick={() => setActiveTab(tab as any)}
                role="tab"
                aria-selected={activeTab === tab}
                className={`pb-2 text-xs font-bold transition-colors ${activeTab === tab ? 'text-purple-400 border-b-2 border-purple-400' : 'text-muted hover:text-main'}`}
               >
                 {tab === 'VARS' ? 'ENV VARS' : tab}
               </button>
             ))}
          </div>

          <div className="h-48 bg-input border border-border rounded p-2 overflow-hidden flex flex-col shrink-0">
            {activeTab === 'HEADERS' && (
               <div className="flex-1 overflow-auto space-y-2">
                  <div className="flex justify-between items-center text-xs uppercase text-muted font-bold mb-2">
                    <span>Key-Value Pairs</span>
                    <button onClick={() => setHeaders([...headers, { key: '', value: '' }])} className="text-purple-400 flex items-center gap-1"><Plus size={12}/> Add</button>
                  </div>
                  {headers.map((h, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input placeholder="Key" value={h.key} onChange={(e) => {const n=[...headers]; n[idx].key=e.target.value; setHeaders(n)}} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border focus:outline-none focus:border-purple-500"/>
                      <input placeholder="Value" value={h.value} onChange={(e) => {const n=[...headers]; n[idx].value=e.target.value; setHeaders(n)}} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border focus:outline-none focus:border-purple-500"/>
                      <button onClick={() => setHeaders(headers.filter((_, i) => i !== idx))} className="text-muted hover:text-red-400"><Trash2 size={14} /></button>
                    </div>
                  ))}
               </div>
            )}

            {activeTab === 'BODY' && (
               <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="{ ... }" className="flex-1 w-full bg-input text-main p-2 font-mono text-xs resize-none focus:outline-none overflow-y-auto" aria-label="Request Body"/>
            )}

            {activeTab === 'AUTH' && (
              <div className="p-2 space-y-4">
                 <div className="flex items-center gap-4">
                   <label className="text-sm text-muted">Type:</label>
                   <select value={auth.type} onChange={(e) => setAuth({...auth, type: e.target.value as AuthType})} className="bg-card text-main text-xs rounded px-2 py-1 border border-border">
                     {Object.values(AuthType).map(t => <option key={t} value={t}>{t}</option>)}
                   </select>
                 </div>
                 {auth.type === AuthType.BASIC && (
                   <div className="flex gap-2">
                     <input placeholder="Username" value={auth.username||''} onChange={e => setAuth({...auth, username: e.target.value})} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border"/>
                     <input placeholder="Password" type="password" value={auth.password||''} onChange={e => setAuth({...auth, password: e.target.value})} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border"/>
                   </div>
                 )}
                 {auth.type === AuthType.BEARER && (
                   <input placeholder="Token" value={auth.token||''} onChange={e => setAuth({...auth, token: e.target.value})} className="w-full bg-card text-xs text-main px-2 py-1 rounded border border-border"/>
                 )}
                 {auth.type === AuthType.API_KEY && (
                   <div className="flex gap-2 items-center">
                     <input placeholder="Key" value={auth.apiKeyKey||''} onChange={e => setAuth({...auth, apiKeyKey: e.target.value})} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border"/>
                     <input placeholder="Value" value={auth.apiKeyValue||''} onChange={e => setAuth({...auth, apiKeyValue: e.target.value})} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border"/>
                     <select value={auth.apiKeyLocation||'HEADER'} onChange={e => setAuth({...auth, apiKeyLocation: e.target.value as any})} className="bg-card text-main text-xs rounded px-2 py-1 border border-border">
                        <option value="HEADER">Header</option>
                        <option value="QUERY">Query Params</option>
                     </select>
                   </div>
                 )}
              </div>
            )}

            {activeTab === 'VARS' && (
               <div className="flex-1 overflow-auto space-y-2">
                 <div className="flex justify-between items-center text-xs uppercase text-muted font-bold mb-2">
                    <span>Variables (Use {'{{key}}'} in URL/Body/Headers)</span>
                    <button onClick={() => saveVariables([...variables, { key: '', value: '' }])} className="text-purple-400 flex items-center gap-1"><Plus size={12}/> Add</button>
                  </div>
                  {variables.length === 0 && <div className="text-xs text-muted text-center py-4">No environment variables defined. Add one to use dynamic values.</div>}
                  {variables.map((v, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input placeholder="Variable Name" value={v.key} onChange={(e) => {const n=[...variables]; n[idx].key=e.target.value; saveVariables(n)}} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border focus:outline-none focus:border-purple-500"/>
                      <input placeholder="Value" value={v.value} onChange={(e) => {const n=[...variables]; n[idx].value=e.target.value; saveVariables(n)}} className="flex-1 bg-card text-xs text-main px-2 py-1 rounded border border-border focus:outline-none focus:border-purple-500"/>
                      <button onClick={() => saveVariables(variables.filter((_, i) => i !== idx))} className="text-muted hover:text-red-400"><Trash2 size={14} /></button>
                    </div>
                  ))}
               </div>
            )}
          </div>
        </div>
      </div>

      {/* Response Section */}
      <div className="flex-1 bg-card rounded-xl border border-border shadow-sm flex flex-col min-h-0 overflow-hidden">
        {response ? (
          <>
            <div className="p-3 border-b border-border flex justify-between items-center bg-input/20">
              <div className="flex items-center gap-4">
                <span className={`font-bold text-sm ${getStatusColor(response.status)}`}>{response.status} {response.statusText}</span>
                <span className="text-xs text-muted flex items-center gap-1"><Clock size={12}/> {response.duration}ms</span>
                <span className="text-xs text-muted flex items-center gap-1"><Database size={12}/> {response.size}B</span>
              </div>
              <div className="flex bg-input rounded border border-border p-0.5">
                <button onClick={() => setResponseView('JSON')} className={`px-3 py-1 text-xs font-medium rounded ${responseView === 'JSON' ? 'bg-card text-main shadow-sm' : 'text-muted hover:text-main'}`}>JSON</button>
                <button onClick={() => setResponseView('RAW')} className={`px-3 py-1 text-xs font-medium rounded ${responseView === 'RAW' ? 'bg-card text-main shadow-sm' : 'text-muted hover:text-main'}`}>Raw</button>
                <button onClick={() => setResponseView('HEADERS')} className={`px-3 py-1 text-xs font-medium rounded ${responseView === 'HEADERS' ? 'bg-card text-main shadow-sm' : 'text-muted hover:text-main'}`}>Headers</button>
              </div>
              <div className="flex gap-2">
                 <button onClick={copyResponseToClipboard} className="text-muted hover:text-main" title="Copy Body"><Copy size={16}/></button>
              </div>
            </div>

            <div className="flex-1 flex min-h-0 overflow-hidden">
               <div className="flex-1 min-w-0 overflow-auto p-4 bg-input/50 relative">
                  {responseView === 'JSON' && (
                     typeof response.body === 'object' ? <JsonView data={response.body}/> : <div className="text-sm font-mono text-muted">{String(response.body)}</div>
                  )}
                  {responseView === 'RAW' && (
                     <pre className="text-xs font-mono text-main whitespace-pre-wrap">{typeof response.body === 'string' ? response.body : JSON.stringify(response.body, null, 2)}</pre>
                  )}
                  {responseView === 'HEADERS' && (
                     <div className="space-y-1">
                        {Object.entries(response.headers).map(([k, v]) => (
                           <div key={k} className="grid grid-cols-3 text-xs gap-2 border-b border-border/50 py-1">
                              <span className="font-bold text-muted col-span-1">{k}</span>
                              <span className="text-main col-span-2 break-all">{v}</span>
                           </div>
                        ))}
                     </div>
                  )}
               </div>
               
               {/* Right Sidebar for Tools */}
               <div className="w-72 shrink-0 border-l border-border bg-card p-4 overflow-y-auto space-y-6">
                  {/* Extract Variable */}
                  <div>
                    <h4 className="text-xs font-bold text-main mb-2 flex items-center gap-2"><Link2 size={12}/> Chain Variable</h4>
                    <p className="text-[10px] text-muted mb-2">Extract value from JSON response to environment variable.</p>
                    <div className="space-y-2">
                       <input value={chainPath} onChange={e => setChainPath(e.target.value)} placeholder="Path (e.g. data.token)" className="w-full bg-input text-xs p-1.5 rounded border border-border"/>
                       <input value={chainVarName} onChange={e => setChainVarName(e.target.value)} placeholder="Var Name (e.g. AUTH_TOKEN)" className="w-full bg-input text-xs p-1.5 rounded border border-border"/>
                       <button onClick={handleExtractVariable} disabled={!chainPath || !chainVarName} className="w-full bg-purple-600/10 text-purple-400 hover:bg-purple-600/20 py-1.5 rounded text-xs font-medium border border-purple-600/20 disabled:opacity-50">Extract & Save</button>
                    </div>
                  </div>

                  {/* AI Test Plan */}
                  <div className="border-t border-border pt-4">
                     <h4 className="text-xs font-bold text-main mb-2 flex items-center gap-2"><Wand2 size={12}/> AI Test Generation</h4>
                     {!aiTestPlan ? (
                       <div className="text-center">
                         <p className="text-[10px] text-muted mb-2">Generate comprehensive test cases for this endpoint using Gemini.</p>
                         <button onClick={handleGeneratePlan} disabled={generatingPlan} className="w-full bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 py-1.5 rounded text-xs font-medium border border-blue-600/20 flex items-center justify-center gap-2">
                            {generatingPlan ? 'Generating...' : 'Generate Test Plan'}
                         </button>
                       </div>
                     ) : (
                       <div className="text-xs text-muted">
                          <div className="flex justify-between items-center mb-2">
                             <span className="font-bold">Suggested Tests</span>
                             <button onClick={() => setAiTestPlan('')} className="text-muted hover:text-main"><X size={12}/></button>
                          </div>
                          <div className="prose prose-invert prose-xs max-h-64 overflow-y-auto bg-input p-2 rounded border border-border">
                             <ReactMarkdown>{aiTestPlan}</ReactMarkdown>
                          </div>
                       </div>
                     )}
                  </div>
               </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted">
             <div className="w-16 h-16 rounded-full bg-input flex items-center justify-center mb-4">
                <Network size={32} className="opacity-20"/>
             </div>
             <p className="text-sm">Send a request to see the response here.</p>
          </div>
        )}
      </div>

      {/* Overlays for History/Saved */}
      {showHistory && (
        <div className="absolute top-14 left-4 z-50 w-96 bg-card border border-border rounded-xl shadow-2xl flex flex-col max-h-[500px]">
           <div className="p-3 border-b border-border flex justify-between items-center bg-card/50 rounded-t-xl">
             <span className="font-bold text-muted text-xs uppercase flex items-center gap-2"><History size={14}/> Request History</span>
             <button onClick={() => setShowHistory(false)} aria-label="Close History"><X size={14}/></button>
           </div>
           <div className="p-2 border-b border-border flex gap-2">
             <div className="relative flex-1">
                <Search size={12} className="absolute left-2 top-2 text-muted"/>
                <input value={historySearch} onChange={e => setHistorySearch(e.target.value)} placeholder="Search URL..." className="w-full bg-input pl-6 pr-2 py-1 text-xs rounded border border-border focus:outline-none text-main"/>
             </div>
             <select value={historyFilterMethod} onChange={e => setHistoryFilterMethod(e.target.value)} className="bg-input text-main text-xs rounded border border-border px-1">
               <option value="ALL">All</option>
               <option value="GET">GET</option>
               <option value="POST">POST</option>
               <option value="PUT">PUT</option>
               <option value="DELETE">DELETE</option>
             </select>
           </div>
           <div className="overflow-y-auto flex-1 p-2 space-y-1">
              {filteredHistory.length === 0 && <div className="text-center text-muted text-xs py-4">No history found</div>}
              {filteredHistory.map(item => (
                <button key={item.id} onClick={() => loadRequest(item)} className="w-full text-left p-2 hover:bg-input rounded border border-transparent hover:border-border group transition-colors">
                   <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-bold px-1.5 rounded bg-input border border-border ${item.method==='GET'?'text-blue-400':item.method==='POST'?'text-green-400':'text-red-400'}`}>{item.method}</span>
                      <span className={`text-[10px] ${item.status && getStatusColor(item.status)}`}>{item.status}</span>
                   </div>
                   <div className="text-xs text-muted truncate font-mono">{item.url}</div>
                   <div className="text-[10px] text-muted mt-1 opacity-70">{new Date(item.timestamp).toLocaleTimeString()}</div>
                </button>
              ))}
           </div>
        </div>
      )}

      {showSaved && (
        <div className="absolute top-14 left-16 z-50 w-80 bg-card border border-border rounded-xl shadow-2xl flex flex-col max-h-[500px]">
           <div className="p-3 border-b border-border flex justify-between items-center bg-card/50 rounded-t-xl">
             <span className="font-bold text-muted text-xs uppercase flex items-center gap-2"><FolderOpen size={14}/> Saved Collections</span>
             <button onClick={() => setShowSaved(false)} aria-label="Close Saved Requests"><X size={14}/></button>
           </div>
           <div className="p-2 bg-card border-b border-border">
             <button onClick={handleExportSaved} className="w-full flex items-center justify-center gap-2 text-xs bg-input hover:bg-card text-main py-1.5 rounded border border-border transition-colors">
               <Download size={12}/> Export JSON
             </button>
           </div>
           <div className="overflow-y-auto flex-1 p-2 space-y-1">
              {savedRequests.length === 0 && <div className="text-center text-muted text-xs py-4">No saved requests</div>}
              {savedRequests.map(item => (
                <div key={item.id} className="flex items-center gap-1 group">
                  <button onClick={() => loadRequest(item)} className="flex-1 text-left p-2 hover:bg-input rounded border border-transparent hover:border-border transition-colors">
                    <div className="font-bold text-xs text-main mb-1">{item.name}</div>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted font-mono">{item.method}</span>
                        <span className="text-[10px] text-muted truncate max-w-[150px]">{item.url}</span>
                    </div>
                  </button>
                  <button onClick={() => saveSavedRequests(savedRequests.filter(r => r.id !== item.id))} className="p-2 text-muted hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={14}/>
                  </button>
                </div>
              ))}
           </div>
        </div>
      )}
    </div>
  );
};

export default ApiTester;