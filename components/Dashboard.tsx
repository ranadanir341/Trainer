
import React, { useState } from 'react';
import { AppState, CompetitiveLog, PlayerStats, TrainingLog } from '../types';
import { Target, Zap, ChevronRight, ShieldCheck, X, Clock, Award, User, Calendar } from 'lucide-react';

interface DashboardProps {
  state: AppState;
  onNavigate: (tab: string) => void;
  onQuickLog: (log: CompetitiveLog) => void;
}

const StatsCard: React.FC<{ title: string; stats: PlayerStats | undefined; type: 'comp' | 'swift' }> = ({ title, stats, type }) => {
  if (!stats) return (
    <div className="bg-slate-900 border border-white/5 rounded-[2rem] p-6 text-center opacity-50">
      <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{title}</h3>
      <p className="text-[8px] text-slate-700 font-black uppercase tracking-tighter">No Neural Link Found</p>
    </div>
  );

  return (
    <div className="bg-slate-900 border border-white/5 rounded-[2rem] p-6 relative overflow-hidden shadow-2xl active:scale-[0.98] transition-transform">
      <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
        {type === 'comp' ? <ShieldCheck size={80} /> : <Zap size={80} />}
      </div>
      
      <div className="flex items-center gap-2 mb-4">
        <div className={`w-1 h-1 rounded-full ${type === 'comp' ? 'bg-red-500' : 'bg-indigo-500'}`} />
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{title}</h3>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="text-center">
          <div className="text-xl font-black italic text-white tracking-tighter">{stats.kdRatio}</div>
          <div className="text-[8px] font-black text-slate-600 uppercase">K/D</div>
        </div>
        <div className="text-center">
          <div className={`text-xl font-black italic tracking-tighter ${type === 'comp' ? 'text-red-500' : 'text-indigo-500'}`}>{stats.headshotPercentage}%</div>
          <div className="text-[8px] font-black text-slate-600 uppercase">HS%</div>
        </div>
        <div className="text-center">
          <div className="text-xl font-black italic text-white tracking-tighter">{stats.winPercentage}%</div>
          <div className="text-[8px] font-black text-slate-600 uppercase">WIN</div>
        </div>
      </div>
    </div>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({ state, onNavigate }) => {
  const { trainingLogs, currentRank, settings } = state;
  const [showHistory, setShowHistory] = useState(false);
  
  const totalTrainingTime = trainingLogs.reduce((acc, log) => acc + log.timeSpent, 0);
  const minutesTrained = Math.floor(totalTrainingTime / 60);

  const calculateStreak = (logs: TrainingLog[]) => {
    if (logs.length === 0) return 0;
    const sortedDays = Array.from(new Set(logs.map(l => new Date(l.date).toDateString())))
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let streak = 0;
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (sortedDays[0] !== today && sortedDays[0] !== yesterday) return 0;

    for (let i = 0; i < sortedDays.length; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (sortedDays[0] === yesterday) d.setDate(d.getDate() - 1);
      
      if (sortedDays[i] === d.toDateString()) streak++;
      else break;
    }
    return streak;
  };

  const streak = calculateStreak(trainingLogs);
  const totalDays = Array.from(new Set(trainingLogs.map(l => new Date(l.date).toDateString()))).length;

  return (
    <div className="space-y-6 pb-28">
      <header className="px-8 py-14 bg-slate-900/40 border-b border-white/5">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-white leading-none">Trainer</h1>
            <div className="flex items-center gap-2 text-slate-600">
              <User size={10} />
              <span className="text-[10px] font-black uppercase tracking-widest">{settings.riotId || 'Agent 0'}</span>
            </div>
          </div>
          <div className="text-right">
             <div className="text-red-600 font-black text-2xl italic leading-none uppercase tracking-tighter">{currentRank}</div>
             <div className="text-slate-800 text-[8px] font-black uppercase tracking-widest mt-1">Combat Rating</div>
          </div>
        </div>
      </header>

      <div className="px-6 space-y-4">
        <StatsCard title="Competitive Data" stats={settings.compStats} type="comp" />
        <StatsCard title="Mechanical Data" stats={settings.swiftplayStats} type="swift" />

        <div className="bg-slate-900 border border-white/5 rounded-[2.5rem] p-8 shadow-2xl space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
              <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Training Matrix</h3>
            </div>
            {streak > 0 && (
              <span className="text-[9px] font-black text-orange-500 uppercase px-2 py-0.5 bg-orange-500/10 rounded border border-orange-500/20 italic">
                {streak} Day Streak
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1">
              <div className="text-3xl font-black italic text-white tracking-tighter leading-none">{trainingLogs.length}</div>
              <div className="text-[8px] font-black text-slate-700 uppercase tracking-tighter">Sessions</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-black italic text-orange-500 tracking-tighter leading-none">{minutesTrained}m</div>
              <div className="text-[8px] font-black text-slate-700 uppercase tracking-tighter">Volume</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl font-black italic text-indigo-500 tracking-tighter leading-none">{totalDays}</div>
              <div className="text-[8px] font-black text-slate-700 uppercase tracking-tighter">Consistency</div>
            </div>
          </div>

          <button 
            onClick={() => setShowHistory(true)}
            className="w-full py-4 bg-slate-950/50 rounded-2xl text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] border border-white/5 hover:text-white transition-all active:scale-[0.97]"
          >
            Access History Log
          </button>
        </div>
      </div>

      <div className="px-6 pt-2">
        <button 
          onClick={() => onNavigate('training')}
          className="w-full bg-red-600 py-10 rounded-[3rem] flex items-center justify-between px-10 shadow-[0_25px_60px_-15px_rgba(220,38,38,0.4)] active:scale-95 transition-all group overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none group-hover:rotate-12 transition-transform">
             <Target size={120} />
          </div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="text-left">
              <span className="block font-black uppercase italic tracking-tighter text-3xl leading-none">Execute Drills</span>
              <span className="text-[10px] font-black uppercase opacity-50 tracking-widest mt-2 block">Initiating Protocol...</span>
            </div>
          </div>
          <ChevronRight size={32} className="opacity-30 relative z-10" />
        </button>
      </div>

      {showHistory && (
        <div className="fixed inset-0 bg-slate-950/98 z-[100] p-8 animate-in fade-in slide-in-from-bottom-10 duration-400 backdrop-blur-xl flex flex-col">
          <header className="flex justify-between items-center mb-10">
            <h2 className="text-4xl font-black italic uppercase text-white tracking-tighter">Log</h2>
            <button onClick={() => setShowHistory(false)} className="bg-slate-900 p-4 rounded-full border border-white/10 active:scale-90 transition-transform">
              <X size={24} />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto space-y-6 no-scrollbar">
            {trainingLogs.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-800 space-y-4">
                <Calendar size={64} strokeWidth={1} />
                <p className="font-black uppercase text-[10px] tracking-[0.4em]">Zero Entries</p>
              </div>
            ) : (
              [...trainingLogs].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(log => (
                <div key={log.id} className="bg-slate-900/50 border border-white/5 p-6 rounded-[2rem] space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest">
                      {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-[10px] font-black text-slate-700">
                        <Clock size={12} /> {Math.floor(log.timeSpent / 60)}m
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-black text-orange-500">
                        <Award size={12} /> {log.sessionRating}/5
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-black text-white uppercase italic text-lg tracking-tighter">{log.routineName}</h4>
                    <p className="text-[9px] text-slate-700 font-black uppercase tracking-widest">
                      {log.exercisesCompleted.length} Modules Secure
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
