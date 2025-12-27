
import React, { useState, useRef, useEffect } from 'react';
import { useStore } from './store/useStore';
import { Dashboard } from './components/Dashboard';
import { RoutineManager } from './components/RoutineManager';
import { TrainingSession } from './components/TrainingSession';
import { Insights } from './components/Insights';
import { CareerIntel } from './components/CareerIntel';
import { Home, Target, BrainCircuit, User, Loader2, BarChart3, Database, ClipboardPaste, Download, Upload, HardDrive, Globe, ShieldCheck } from 'lucide-react';
import { Routine, PlayerStats, AppState } from './types';
import { parseStatsFromText } from './services/geminiService';

const App: React.FC = () => {
  const { state, addRoutine, deleteRoutine, addTrainingLog, addCompetitiveLog, updateSettings, updateRank, addToExerciseLibrary, importState } = useStore();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeSession, setActiveSession] = useState<Routine | null>(null);
  
  const [isParsing, setIsParsing] = useState(false);
  const [parseMode, setParseMode] = useState<'Comp' | 'Swift'>('Comp');
  const [intelDump, setIntelDump] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleIntelInjection = async () => {
    if (!intelDump.trim()) return;
    setIsParsing(true);
    setStatusMsg(`DECRYPTING PROTOCOL...`);
    
    const result = await parseStatsFromText(intelDump, parseMode);
    
    if (result) {
      if (parseMode === 'Comp') {
        if (result.rank) updateRank(result.rank);
        updateSettings({ 
          ...state.settings, 
          compStats: result.stats, 
          riotId: result.riotId || state.settings.riotId,
          currentRR: result.currentRR !== undefined ? result.currentRR : state.settings.currentRR,
          lastSynced: new Date().toISOString() 
        });
      } else {
        updateSettings({ 
          ...state.settings, 
          swiftplayStats: result.stats,
          riotId: result.riotId || state.settings.riotId,
          lastSynced: new Date().toISOString() 
        });
      }
      setIntelDump('');
      setStatusMsg('PROTOCOL SYNCED.');
      setTimeout(() => {
        setStatusMsg('');
        setActiveTab('intel');
      }, 1200);
    } else {
      setStatusMsg('SYNC FAILURE.');
    }
    setIsParsing(false);
  };

  const exportData = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `valoaim_core_backup.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        importState(json);
        alert('CORE SYSTEM RESTORED');
      } catch (err) {
        alert('CORRUPTED DATA STREAM');
      }
    };
    reader.readAsText(file);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard state={state} onNavigate={setActiveTab} onQuickLog={addCompetitiveLog} />;
      case 'training':
        return <RoutineManager routines={state.routines} globalExercises={state.globalExercises} onAddRoutine={addRoutine} onDeleteRoutine={deleteRoutine} onStartSession={setActiveSession} onAddToLibrary={addToExerciseLibrary} currentRank={state.currentRank} />;
      case 'insights':
        return <Insights state={state} />;
      case 'intel':
        return (
          <div className="px-8 py-10 pb-32">
            <header className="mb-12">
              <h1 className="text-5xl font-black italic uppercase tracking-tighter text-white">Metrics</h1>
              <div className="flex gap-4 mt-6">
                <button 
                  onClick={() => setParseMode('Comp')}
                  className={`flex-1 py-4 text-[10px] font-black uppercase rounded-2xl border transition-all tracking-[0.2em] active:scale-95 ${parseMode === 'Comp' ? 'bg-red-600 border-red-500 text-white' : 'bg-slate-900 border-white/5 text-slate-700'}`}
                >
                  Comp
                </button>
                <button 
                  onClick={() => setParseMode('Swift')}
                  className={`flex-1 py-4 text-[10px] font-black uppercase rounded-2xl border transition-all tracking-[0.2em] active:scale-95 ${parseMode === 'Swift' ? 'bg-indigo-700 border-indigo-500 text-white' : 'bg-slate-900 border-white/5 text-slate-700'}`}
                >
                  Swift
                </button>
              </div>
            </header>

            {(parseMode === 'Comp' ? state.settings.compStats : state.settings.swiftplayStats) ? (
              <CareerIntel 
                stats={(parseMode === 'Comp' ? state.settings.compStats : state.settings.swiftplayStats) as PlayerStats} 
                rank={state.currentRank} 
                mode={parseMode}
                settings={state.settings}
              />
            ) : (
              <div className="p-16 text-center space-y-8 bg-slate-900/50 rounded-[3rem] border border-white/5">
                <Database size={56} className="text-slate-800 mx-auto" strokeWidth={1} />
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-700 font-black uppercase tracking-[0.3em]">No Active Matrix</p>
                </div>
                <button onClick={() => setActiveTab('profile')} className="w-full py-4 bg-slate-800 text-slate-500 font-black text-[10px] uppercase rounded-2xl active:scale-95">Access Sync Hub</button>
              </div>
            )}
          </div>
        );
      case 'profile':
        return (
          <div className="pb-32">
            <div className="h-64 bg-slate-900 border-b border-white/5 flex items-end px-10 pb-12 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                  <ShieldCheck size={200} />
               </div>
               <div className="flex items-center gap-8 relative z-10">
                  <div className="w-24 h-24 bg-slate-950 rounded-[2.5rem] border-2 border-red-600/10 flex items-center justify-center shadow-2xl">
                    <User size={40} className="text-red-500" strokeWidth={1} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-4xl font-black uppercase italic tracking-tighter leading-none">{state.settings.riotId || 'Agent'}</h2>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                      <span className="text-red-500 font-black text-[10px] uppercase tracking-widest">{state.currentRank}</span>
                    </div>
                  </div>
               </div>
            </div>

            <div className="px-8 mt-10 space-y-10">
              <div className="bg-slate-900 rounded-[2.5rem] p-8 border border-white/5 space-y-4 shadow-xl">
                <h3 className="text-[10px] font-black uppercase text-slate-700 tracking-[0.3em] ml-2">Rating Calibration</h3>
                <div className="flex gap-4">
                  <input 
                    type="number"
                    className="flex-1 bg-slate-950 border border-white/5 rounded-2xl px-6 py-6 text-2xl font-black text-white outline-none focus:border-red-600 transition-all"
                    placeholder="84"
                    value={state.settings.currentRR || ''}
                    onChange={e => updateSettings({...state.settings, currentRR: parseInt(e.target.value) || 0})}
                  />
                  <div className="bg-slate-950 px-6 flex items-center rounded-2xl border border-white/5 text-[10px] font-black text-slate-800 uppercase tracking-widest">RR Units</div>
                </div>
              </div>

              <div className="bg-slate-900 rounded-[3rem] p-10 border border-white/5 shadow-2xl space-y-8">
                <div className="flex justify-between items-center px-2">
                  <h3 className="text-[11px] font-black uppercase text-white tracking-[0.4em]">Tracker Sync</h3>
                  <div className="flex gap-3">
                    {['Comp', 'Swift'].map(m => (
                      <button 
                        key={m}
                        onClick={() => setParseMode(m as any)}
                        className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase border transition-all ${parseMode === m ? 'bg-white text-slate-900 border-white' : 'text-slate-800 border-white/5'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea 
                  className="w-full bg-slate-950 border border-white/5 rounded-[2rem] p-8 text-[11px] text-slate-700 font-mono min-h-[200px] outline-none focus:border-red-600 transition-colors leading-relaxed no-scrollbar"
                  placeholder={`PASTE RAW TRACKER.GG DATA...`}
                  value={intelDump}
                  onChange={e => setIntelDump(e.target.value)}
                />

                <button 
                  onClick={handleIntelInjection}
                  disabled={isParsing || !intelDump}
                  className="w-full py-7 bg-red-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.3em] shadow-[0_15px_40px_-10px_rgba(220,38,38,0.4)] flex items-center justify-center gap-3 active:scale-[0.97] transition-all disabled:opacity-20"
                >
                  {isParsing ? <Loader2 size={18} className="animate-spin" /> : <Globe size={18} />}
                  {isParsing ? "DECRYPTING..." : `EXECUTE DATA SYNC`}
                </button>
              </div>

              <div className="bg-slate-900/40 rounded-[2.5rem] p-8 border border-white/5 space-y-6">
                <div className="flex items-center gap-3 px-2">
                   <HardDrive size={16} className="text-slate-800" />
                   <h3 className="text-[10px] font-black uppercase text-slate-800 tracking-[0.3em]">Vault Management</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={exportData}
                    className="flex flex-col items-center gap-3 p-6 bg-slate-950 border border-white/5 rounded-3xl active:scale-95 transition-all group"
                  >
                    <Download size={20} className="text-indigo-500" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-700">Backup Core</span>
                  </button>
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex flex-col items-center gap-3 p-6 bg-slate-950 border border-white/5 rounded-3xl active:scale-95 transition-all group"
                  >
                    <Upload size={20} className="text-red-500" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-700">Restore Core</span>
                  </button>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={importData} />
              </div>
            </div>
          </div>
        );
      default:
        return <Dashboard state={state} onNavigate={setActiveTab} onQuickLog={addCompetitiveLog} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-950 text-white flex flex-col selection:bg-red-500/30 font-sans tracking-tight">
      <div className="flex-1 overflow-y-auto no-scrollbar">{renderContent()}</div>
      {activeSession && <TrainingSession routine={activeSession} onComplete={(log) => { addTrainingLog(log); setActiveSession(null); setActiveTab('dashboard'); }} onCancel={() => setActiveSession(null)} />}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-950/90 border-t border-white/5 px-8 py-8 z-40 flex justify-between backdrop-blur-2xl">
        {[
          { id: 'dashboard', icon: Home, label: 'HUB' },
          { id: 'intel', icon: BarChart3, label: 'DATA' },
          { id: 'training', icon: Target, label: 'DRILL' },
          { id: 'insights', icon: BrainCircuit, label: 'COACH' },
          { id: 'profile', icon: User, label: 'ID' }
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center gap-2 transition-all duration-300 active:scale-125 ${activeTab === tab.id ? 'text-red-500' : 'text-slate-800'}`}>
            <tab.icon size={22} strokeWidth={activeTab === tab.id ? 3 : 1.5} />
            <span className="text-[7px] font-black uppercase tracking-[0.2em]">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
