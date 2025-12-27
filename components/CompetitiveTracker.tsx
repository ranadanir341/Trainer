
import React, { useState } from 'react';
import { CompetitiveLog, ValorantRank } from '../types';
import { Shield, Save, Plus, Minus, Info } from 'lucide-react';

interface CompetitiveTrackerProps {
  onAddLog: (log: CompetitiveLog) => void;
  currentRank: ValorantRank;
}

export const CompetitiveTracker: React.FC<CompetitiveTrackerProps> = ({ onAddLog, currentRank }) => {
  const [log, setLog] = useState<Partial<CompetitiveLog>>({
    date: new Date().toISOString().split('T')[0],
    rank: currentRank,
    matchesPlayed: 0,
    wins: 0,
    losses: 0,
    rrChange: 0,
    notes: ''
  });

  const handleSubmit = () => {
    if (!log.matchesPlayed || log.matchesPlayed === 0) {
      alert("Please add at least one match result.");
      return;
    }

    // Auto calculate RR: roughly 20 RR per win/loss
    const calculatedRR = ((log.wins || 0) - (log.losses || 0)) * 20;

    onAddLog({
      ...log as CompetitiveLog,
      id: Math.random().toString(36).substr(2, 9),
      rrChange: calculatedRR,
      rank: currentRank // Uses global rank from store
    });

    setLog({
      date: new Date().toISOString().split('T')[0],
      rank: currentRank,
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      rrChange: 0,
      notes: ''
    });
    alert('Daily competitive results logged!');
  };

  const calculatedRRDisplay = ((log.wins || 0) - (log.losses || 0)) * 20;

  return (
    <div className="p-4 space-y-6 pb-24">
      <header className="py-6 px-2">
        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">Match Tracker</h2>
        <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">Logging as <span className="text-red-500">{currentRank}</span></p>
      </header>

      <div className="bg-slate-900/50 p-8 rounded-3xl border border-slate-800 space-y-8 shadow-xl">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Wins</label>
            <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-2 rounded-2xl shadow-inner">
               <button 
                onClick={() => setLog(l => ({...l, wins: Math.max(0, (l.wins || 0) - 1), matchesPlayed: Math.max(0, (l.matchesPlayed || 0) - 1)}))}
                className="bg-slate-900 hover:bg-slate-800 p-3 rounded-xl transition-colors"
              >
                <Minus size={18} />
              </button>
              <span className="text-2xl font-black text-white">{log.wins}</span>
              <button 
                onClick={() => setLog(l => ({...l, wins: (l.wins || 0) + 1, matchesPlayed: (l.matchesPlayed || 0) + 1}))}
                className="bg-green-600/20 hover:bg-green-600/30 p-3 rounded-xl text-green-500 transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Losses</label>
             <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-2 rounded-2xl shadow-inner">
               <button 
                onClick={() => setLog(l => ({...l, losses: Math.max(0, (l.losses || 0) - 1), matchesPlayed: Math.max(0, (l.matchesPlayed || 0) - 1)}))}
                className="bg-slate-900 hover:bg-slate-800 p-3 rounded-xl transition-colors"
              >
                <Minus size={18} />
              </button>
              <span className="text-2xl font-black text-white">{log.losses}</span>
              <button 
                onClick={() => setLog(l => ({...l, losses: (l.losses || 0) + 1, matchesPlayed: (l.matchesPlayed || 0) + 1}))}
                className="bg-red-600/20 hover:bg-red-600/30 p-3 rounded-xl text-red-500 transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-slate-950/50 p-6 rounded-2xl border border-slate-800/50 flex items-center justify-between">
          <div className="space-y-1">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Est. RR Flux</h4>
            <div className={`text-3xl font-black italic ${calculatedRRDisplay >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {calculatedRRDisplay > 0 ? '+' : ''}{calculatedRRDisplay}
            </div>
          </div>
          <div className="text-right">
             <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">Total Matches</div>
             <div className="text-xl font-black text-slate-400">{log.matchesPlayed}</div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Daily Log Notes</label>
          <textarea 
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-sm focus:border-red-600/50 outline-none transition-all placeholder:text-slate-700 min-h-[120px] resize-none"
            placeholder="Focus on specific moments. Did you lose your mental? Was your warm-up effective?"
            value={log.notes}
            onChange={e => setLog({...log, notes: e.target.value})}
          />
        </div>

        <button 
          onClick={handleSubmit}
          className="w-full bg-red-600 hover:bg-red-700 py-5 rounded-2xl font-black italic tracking-[0.15em] text-lg flex items-center justify-center gap-3 shadow-lg shadow-red-600/20 transition-all active:scale-95"
        >
          <Save size={22} /> UPDATE PERFORMANCE
        </button>

        <div className="flex items-center gap-2 justify-center text-[10px] text-slate-600 font-bold uppercase tracking-wider">
          <Info size={12} /> RR is calculated at a standard ±20 per match.
        </div>
      </div>
    </div>
  );
};
