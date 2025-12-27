
import React, { useState } from 'react';
import { AppState } from '../types';
import { getPerformanceInsights } from '../services/geminiService';
import { BrainCircuit, Loader2, Sparkles, AlertTriangle, RefreshCw, Trophy } from 'lucide-react';

interface InsightsProps {
  state: AppState;
}

export const Insights: React.FC<InsightsProps> = ({ state }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateInsights = async () => {
    setLoading(true);
    const result = await getPerformanceInsights(state);
    setInsight(result);
    setLoading(false);
  };

  const renderInsight = (text: string) => {
    // Basic markdown-like parsing for the AI response
    return text.split('\n').map((line, i) => {
      if (line.startsWith('###')) return <h3 key={i} className="text-xl font-bold mt-4 mb-2 text-red-500 uppercase italic">{line.replace('###', '')}</h3>;
      if (line.startsWith('##')) return <h2 key={i} className="text-2xl font-black mt-6 mb-3 text-white uppercase italic tracking-tighter">{line.replace('##', '')}</h2>;
      if (line.startsWith('-') || line.startsWith('*')) return <li key={i} className="ml-4 mb-1 text-slate-300">{line.substring(1).trim()}</li>;
      
      // Simple bold handling
      const boldParts = line.split(/\*\*(.*?)\*\*/g);
      if (boldParts.length > 1) {
        return (
          <p key={i} className="mb-3 text-slate-300 text-sm leading-relaxed">
            {boldParts.map((part, index) => index % 2 === 1 ? <strong key={index} className="text-white font-bold">{part}</strong> : part)}
          </p>
        );
      }

      return <p key={i} className="mb-3 text-slate-300 text-sm leading-relaxed">{line}</p>;
    });
  };

  const hasCompData = state.competitiveLogs.length > 0;

  return (
    <div className="p-4 pb-24 space-y-6">
      <header className="flex items-center gap-4">
        <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg shadow-indigo-600/20">
          <BrainCircuit size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Coach Analysis</h2>
          <p className="text-slate-400 text-sm">Strategic Performance Review</p>
        </div>
      </header>

      {!insight && !loading && (
        <div className="space-y-4">
          {!hasCompData && (
            <div className="bg-red-950/20 border border-red-500/30 p-4 rounded-2xl flex gap-3 animate-in fade-in slide-in-from-top-2">
              <Trophy className="text-red-500 shrink-0" size={20} />
              <div>
                <h4 className="text-xs font-black uppercase text-red-500 mb-1">Incomplete Data Set</h4>
                <p className="text-[11px] text-red-200/60 leading-tight">
                  You haven't logged any competitive matches yet. The Coach needs match data to correlate training with your actual rank progression.
                </p>
              </div>
            </div>
          )}

          <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 text-center space-y-6">
            <div className="mx-auto w-20 h-20 bg-indigo-900/30 flex items-center justify-center rounded-full">
              <Sparkles size={40} className="text-indigo-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold">Strategic Review Ready</h3>
              <p className="text-slate-400 text-sm px-4">
                I'll analyze your {state.trainingLogs.length} training sessions against your competitive results to optimize your path to Radiant.
              </p>
            </div>
            <button 
              onClick={generateInsights}
              className="w-full bg-indigo-600 hover:bg-indigo-700 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all active:scale-95"
            >
              Analyze My Performance
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="bg-slate-800 p-12 rounded-2xl border border-slate-700 flex flex-col items-center justify-center space-y-4">
          <div className="relative">
             <Loader2 size={56} className="text-indigo-500 animate-spin" />
             <BrainCircuit size={24} className="absolute inset-0 m-auto text-indigo-300" />
          </div>
          <div className="text-center">
            <p className="text-slate-200 font-black italic uppercase tracking-widest text-sm">Synthesizing Tactical Data</p>
            <p className="text-slate-500 text-xs mt-1">Correlating training volume with RR trends...</p>
          </div>
        </div>
      )}

      {insight && !loading && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-slate-800 p-6 rounded-2xl border border-indigo-500/30 prose prose-invert max-w-none shadow-xl shadow-indigo-900/10">
            {renderInsight(insight)}
          </div>
          
          <button 
            onClick={generateInsights}
            className="w-full bg-slate-800 border border-slate-700 py-4 rounded-xl text-slate-400 font-bold flex items-center justify-center gap-2 hover:text-white transition-colors"
          >
            <RefreshCw size={18} /> Refresh Analysis
          </button>

          <div className="bg-orange-950/20 border border-orange-500/30 p-4 rounded-xl flex gap-3">
            <AlertTriangle className="text-orange-500 shrink-0" size={20} />
            <p className="text-[10px] text-orange-200/70 uppercase font-bold tracking-tight">
              Tactical Disclaimer: Analysis is based on user-reported metrics. Consult specialists for physical strain concerns.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
