
import React from 'react';
import { PlayerStats, ValorantRank, UserSettings } from '../types';
import { Target, Users, Zap, Award, BarChart3, Activity, ShieldCheck, Crosshair, ChevronRight } from 'lucide-react';

interface CareerIntelProps {
  stats: PlayerStats;
  rank: ValorantRank;
  mode: 'Comp' | 'Swift';
  settings: UserSettings;
}

export const CareerIntel: React.FC<CareerIntelProps> = ({ stats, rank, mode, settings }) => {
  const topAgents = stats.topAgents || [];
  const currentRR = settings.currentRR || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* PERFORMANCE CARD */}
      <div className="bg-slate-900 rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl">
        <div className={`p-10 ${mode === 'Comp' ? 'bg-red-600' : 'bg-indigo-700'} relative`}>
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            {mode === 'Comp' ? <ShieldCheck size={120} /> : <Activity size={120} />}
          </div>
          
          <div className="space-y-6 relative z-10">
            <div>
              <h3 className="text-[10px] font-black uppercase text-white/50 tracking-[0.3em] mb-2">
                {mode === 'Comp' ? 'Combat Protocol' : 'Mechanical Integrity'}
              </h3>
              {mode === 'Comp' ? (
                <div className="text-5xl font-black italic uppercase text-white tracking-tighter leading-none">{rank}</div>
              ) : (
                <div className="text-3xl font-black italic uppercase text-white tracking-tighter leading-none">Swift Matrix</div>
              )}
            </div>
            
            {mode === 'Comp' && (
              <div className="space-y-3 pt-4">
                <div className="flex justify-between items-center text-[10px] font-black text-white uppercase tracking-widest">
                  <span>Rating Stream</span>
                  <span>{currentRR} / 100 RR</span>
                </div>
                <div className="w-full h-3 bg-black/30 rounded-full overflow-hidden p-0.5 border border-white/10">
                  <div 
                    className="h-full bg-white rounded-full transition-all duration-1500 ease-out shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
                    style={{ width: `${Math.min(100, currentRR)}%` }} 
                  />
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="p-10 grid grid-cols-2 gap-10">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 opacity-40">
              <Activity size={12} />
              <span className="text-[9px] font-black uppercase tracking-widest">Efficiency</span>
            </div>
            <div className="text-4xl font-black italic text-white tracking-tighter">{stats.kdRatio} <span className="text-xs text-slate-700 uppercase not-italic">K/D</span></div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 opacity-40">
              <Crosshair size={12} className="text-red-500" />
              <span className="text-[9px] font-black uppercase tracking-widest">Precision</span>
            </div>
            <div className="text-4xl font-black italic text-red-500 tracking-tighter">{stats.headshotPercentage}<span className="text-xl">%</span></div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 opacity-40">
              <ShieldCheck size={12} className="text-green-500" />
              <span className="text-[9px] font-black uppercase tracking-widest">Conversion</span>
            </div>
            <div className="text-4xl font-black italic text-green-500 tracking-tighter">{stats.winPercentage}<span className="text-xl">%</span></div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 opacity-40">
              <BarChart3 size={12} />
              <span className="text-[9px] font-black uppercase tracking-widest">Impact</span>
            </div>
            <div className="text-4xl font-black italic text-white tracking-tighter">{stats.avgDamagePerRound} <span className="text-xs text-slate-700 uppercase not-italic">ADR</span></div>
          </div>
        </div>
      </div>

      {/* TOP AGENTS */}
      <section className="space-y-6">
        <div className="flex items-center gap-3 px-4">
          <div className="w-1 h-3 bg-red-600 rounded-full" />
          <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Top Agents</h3>
        </div>
        <div className="space-y-4">
          {topAgents.length > 0 ? topAgents.map((agent, i) => (
            <div key={i} className="bg-slate-900/50 border border-white/5 p-6 rounded-[2rem] flex items-center justify-between group hover:bg-slate-900 transition-all cursor-default">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-slate-950 rounded-2xl flex items-center justify-center font-black text-red-600 border border-white/5 italic text-lg shadow-inner group-hover:border-red-600/30 transition-colors">
                  {agent.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-black text-white uppercase italic text-lg tracking-tighter leading-tight">{agent.name}</h4>
                  <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest">{agent.matches} Deployments</p>
                </div>
              </div>
              <div className="text-right space-y-0.5">
                <div className="text-lg font-black text-white italic leading-none">{agent.winRate}% <span className="text-[10px] text-slate-700 not-italic font-black">WR</span></div>
                <div className="text-[10px] font-black text-slate-600 uppercase italic">{agent.kd} K/D</div>
              </div>
            </div>
          )) : (
            <div className="p-16 text-center bg-slate-900 rounded-[2rem] border border-dashed border-white/5 opacity-30">
              <p className="text-[10px] font-black uppercase tracking-[0.3em]">No Agent Pool Data</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
