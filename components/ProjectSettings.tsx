import React, { useState, useEffect } from 'react';
import { ProjectConfig, Severity } from '../types';
import { Save, GitBranch, Settings, ShieldAlert, Code2, AlertTriangle, Check } from 'lucide-react';

const SETTINGS_KEY = 'devguard_project_settings';

const DEFAULT_CONFIG: ProjectConfig = {
  git: {
    enabled: false,
    provider: 'github',
    username: '',
    token: '',
    repoUrl: '',
    branch: 'main'
  },
  analysis: {
    customRules: '',
    excludedFiles: 'node_modules,dist,.git'
  },
  security: {
    severityThreshold: Severity.LOW,
    ignoreCWEs: []
  },
  externalApis: []
};

const ProjectSettings: React.FC = () => {
  const [config, setConfig] = useState<ProjectConfig>(DEFAULT_CONFIG);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedConfig = localStorage.getItem(SETTINGS_KEY);
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error('Failed to parse saved config', e);
      }
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(config));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleChange = (section: keyof ProjectConfig, key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  const handleAddApiKey = () => {
    setConfig(prev => ({
      ...prev,
      externalApis: [...prev.externalApis, { name: '', key: '' }]
    }));
  };

  const handleRemoveApiKey = (index: number) => {
    setConfig(prev => ({
      ...prev,
      externalApis: prev.externalApis.filter((_, i) => i !== index)
    }));
  };

  const handleApiKeyChange = (index: number, field: 'name' | 'key', value: string) => {
    setConfig(prev => {
      const newApis = [...prev.externalApis];
      newApis[index] = { ...newApis[index], [field]: value };
      return { ...prev, externalApis: newApis };
    });
  };

  return (
    <div className="flex-1 min-h-0 bg-card rounded-xl border border-border flex flex-col overflow-hidden animate-in fade-in duration-300 w-full h-full">
       <div className="p-6 border-b border-border flex justify-between items-center bg-input/20">
         <div>
            <h2 className="text-2xl font-bold text-main flex items-center gap-2">
              <Settings className="text-purple-500"/> Project Settings
            </h2>
            <p className="text-muted text-sm mt-1">Configure global preferences, Git integration, and scanning rules.</p>
         </div>
         <button 
           onClick={handleSave}
           className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-lg shadow-purple-900/20"
         >
           {saved ? <Check size={18}/> : <Save size={18}/>}
           {saved ? 'Saved!' : 'Save Configuration'}
         </button>
       </div>

       <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Git Integration */}
          <section className="bg-input rounded-xl border border-border p-6">
             <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
               <div className="p-2 bg-blue-500/10 rounded-lg"><GitBranch className="text-blue-400"/></div>
               <div>
                 <h3 className="font-bold text-lg text-main">Git Integration</h3>
                 <p className="text-xs text-muted">Connect your repository to stage, commit, and push changes directly.</p>
               </div>
               <div className="ml-auto flex items-center gap-2">
                  <label className="text-sm font-bold text-main">Enable</label>
                  <input 
                    type="checkbox" 
                    checked={config.git.enabled} 
                    onChange={e => handleChange('git', 'enabled', e.target.checked)}
                    className="w-5 h-5 accent-purple-600 rounded cursor-pointer"
                  />
               </div>
             </div>

             {config.git.enabled ? (
               <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-4">
                    <div>
                       <label className="block text-xs font-bold text-muted uppercase mb-1">Provider</label>
                       <select 
                         value={config.git.provider} 
                         onChange={e => handleChange('git', 'provider', e.target.value)}
                         className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                       >
                         <option value="github">GitHub</option>
                         <option value="gitlab">GitLab</option>
                         <option value="bitbucket">Bitbucket</option>
                       </select>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-muted uppercase mb-1">Repository URL (Owner/Repo)</label>
                       <input 
                         value={config.git.repoUrl} 
                         onChange={e => handleChange('git', 'repoUrl', e.target.value)}
                         placeholder="e.g., google/gemini-sdk"
                         className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                       />
                    </div>
                 </div>
                 <div className="space-y-4">
                    <div>
                       <label className="block text-xs font-bold text-muted uppercase mb-1">Username</label>
                       <input 
                         value={config.git.username} 
                         onChange={e => handleChange('git', 'username', e.target.value)}
                         className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                       />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-muted uppercase mb-1">Personal Access Token (PAT)</label>
                       <input 
                         type="password"
                         value={config.git.token} 
                         onChange={e => handleChange('git', 'token', e.target.value)}
                         placeholder="ghp_xxxxxxxxxxxx"
                         className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                       />
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-muted uppercase mb-1">Branch</label>
                       <input 
                         value={config.git.branch} 
                         onChange={e => handleChange('git', 'branch', e.target.value)}
                         className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                       />
                    </div>
                 </div>
               </div>
             ) : (
                <div className="text-center p-8 bg-card/50 rounded-lg border border-border border-dashed text-muted">
                   Integration disabled. Toggle the switch above to configure Git.
                </div>
             )}
          </section>

          {/* Analysis Rules */}
          <section className="bg-input rounded-xl border border-border p-6">
             <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
               <div className="p-2 bg-green-500/10 rounded-lg"><Code2 className="text-green-400"/></div>
               <div>
                 <h3 className="font-bold text-lg text-main">Analysis Rules</h3>
                 <p className="text-xs text-muted">Customize how Gemini analyzes your code.</p>
               </div>
             </div>
             
             <div className="space-y-4">
                <div>
                   <label className="block text-xs font-bold text-muted uppercase mb-1">Custom System Prompt / Rules</label>
                   <p className="text-xs text-muted mb-2">Instructions appended to the AI prompt (e.g., "Prefer functional programming", "Enforce camelCase").</p>
                   <textarea 
                     value={config.analysis.customRules} 
                     onChange={e => handleChange('analysis', 'customRules', e.target.value)}
                     className="w-full bg-card border border-border rounded p-3 text-main text-sm font-mono h-24 focus:outline-none focus:border-green-500"
                     placeholder="e.g. Always check for null pointer exceptions. Prefer const over let."
                   />
                </div>
                <div>
                   <label className="block text-xs font-bold text-muted uppercase mb-1">Excluded Files/Patterns</label>
                   <input 
                     value={config.analysis.excludedFiles} 
                     onChange={e => handleChange('analysis', 'excludedFiles', e.target.value)}
                     className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                   />
                </div>
             </div>
          </section>

          {/* Security Profiles */}
          <section className="bg-input rounded-xl border border-border p-6">
             <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
               <div className="p-2 bg-red-500/10 rounded-lg"><ShieldAlert className="text-red-400"/></div>
               <div>
                 <h3 className="font-bold text-lg text-main">Security Profiles</h3>
                 <p className="text-xs text-muted">Set thresholds for security vulnerabilities.</p>
               </div>
             </div>

             <div className="grid md:grid-cols-2 gap-6">
                <div>
                   <label className="block text-xs font-bold text-muted uppercase mb-1">Minimum Severity Threshold</label>
                   <select 
                     value={config.security.severityThreshold} 
                     onChange={e => handleChange('security', 'severityThreshold', e.target.value)}
                     className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                   >
                     {Object.values(Severity).map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                   <p className="text-xs text-muted mt-2">Issues below this severity will be hidden from reports.</p>
                </div>
                
                <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg flex gap-3">
                   <AlertTriangle className="text-orange-500 shrink-0"/>
                   <div>
                      <h4 className="text-sm font-bold text-orange-400">Disclaimer</h4>
                      <p className="text-xs text-orange-300/70 mt-1">
                        DevGuard AI provides suggestions based on probabilistic models. Always perform manual code reviews for critical security paths.
                      </p>
                   </div>
                </div>
             </div>
          </section>

          {/* External API Keys */}
          <section className="bg-input rounded-xl border border-border p-6">
             <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
               <div className="p-2 bg-purple-500/10 rounded-lg"><Settings className="text-purple-400"/></div>
               <div className="flex-1">
                 <h3 className="font-bold text-lg text-main">External API Keys</h3>
                 <p className="text-xs text-muted">Manage credentials for third-party services used in your project.</p>
               </div>
               <button 
                 onClick={handleAddApiKey}
                 className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 px-3 py-1.5 rounded border border-purple-500/30 transition-colors"
               >
                 + Add Key
               </button>
             </div>

             <div className="space-y-3">
               {config.externalApis.length === 0 ? (
                 <div className="text-center py-6 text-muted text-sm border border-dashed border-border rounded-lg">
                   No external API keys configured.
                 </div>
               ) : (
                 config.externalApis.map((api, index) => (
                   <div key={index} className="flex gap-3 items-start animate-in slide-in-from-top-2 duration-200">
                     <div className="flex-1">
                       <input 
                         value={api.name} 
                         onChange={e => handleApiKeyChange(index, 'name', e.target.value)}
                         placeholder="Service Name (e.g. OpenAI, AWS)"
                         className="w-full bg-card border border-border rounded p-2 text-main text-sm mb-2"
                       />
                     </div>
                     <div className="flex-[2]">
                       <input 
                         type="password"
                         value={api.key} 
                         onChange={e => handleApiKeyChange(index, 'key', e.target.value)}
                         placeholder="API Key / Secret"
                         className="w-full bg-card border border-border rounded p-2 text-main text-sm"
                       />
                     </div>
                     <button 
                       onClick={() => handleRemoveApiKey(index)}
                       className="p-2 text-muted hover:text-red-400 transition-colors"
                       title="Remove Key"
                     >
                       <AlertTriangle size={18} />
                     </button>
                   </div>
                 ))
               )}
             </div>
          </section>

       </div>
    </div>
  );
};

export default ProjectSettings;
