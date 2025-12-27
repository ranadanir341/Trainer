
import React, { useState, useRef } from 'react';
import { Routine, Exercise, AimFocus, ValorantRank } from '../types';
import { AIM_FOCUS_TYPES } from '../constants';
import { Plus, Trash2, Play, BrainCircuit, Sparkles, Loader2, Search, X, Image as ImageIcon, Upload, Film, Library, ChevronRight } from 'lucide-react';
import { generateAIRoutine } from '../services/geminiService';

interface RoutineManagerProps {
  routines: Routine[];
  globalExercises: Exercise[];
  onAddRoutine: (routine: Routine) => void;
  onDeleteRoutine: (id: string) => void;
  onStartSession: (routine: Routine) => void;
  onAddToLibrary: (exercise: Exercise) => void;
  currentRank: ValorantRank;
}

export const RoutineManager: React.FC<RoutineManagerProps> = ({ 
  routines, globalExercises, onAddRoutine, onDeleteRoutine, onStartSession, onAddToLibrary, currentRank
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newRoutine, setNewRoutine] = useState<Partial<Routine>>({
    name: '',
    description: '',
    exercises: []
  });

  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
    name: '',
    duration: 60,
    reps: 1,
    focusType: AimFocus.Flicking,
    mediaUrl: ''
  });

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;

    setLoadingAi(true);
    const routine = await generateAIRoutine(aiPrompt, currentRank);
    if (routine) {
      onAddRoutine(routine);
      // Also add AI generated exercises to library
      (routine.exercises || []).forEach(onAddToLibrary);
      setIsAiGenerating(false);
      setAiPrompt('');
    } else {
      alert("Failed to generate AI routine. Please try again.");
    }
    setLoadingAi(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewExercise(prev => ({ ...prev, mediaUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddExercise = () => {
    if (!newExercise.name) return;
    const exercise: Exercise = {
      ...newExercise as Exercise,
      id: Math.random().toString(36).substr(2, 9),
    };
    onAddToLibrary(exercise);
    setNewRoutine(prev => ({
      ...prev,
      exercises: [...(prev.exercises || []), exercise]
    }));
    setNewExercise({
      name: '',
      duration: 60,
      reps: 1,
      focusType: AimFocus.Flicking,
      mediaUrl: ''
    });
  };

  const handleSelectFromLibrary = (ex: Exercise) => {
    const newEx = { ...ex, id: Math.random().toString(36).substr(2, 9) };
    setNewRoutine(prev => ({
      ...prev,
      exercises: [...(prev.exercises || []), newEx]
    }));
    setShowLibrary(false);
  };

  const handleSaveRoutine = () => {
    if (!newRoutine.name || !newRoutine.exercises?.length) return;
    onAddRoutine({
      ...newRoutine as Routine,
      id: Math.random().toString(36).substr(2, 9),
    });
    setIsAdding(false);
    setNewRoutine({ name: '', description: '', exercises: [] });
  };

  return (
    <div className="p-4 pb-24 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Training Routines</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsAiGenerating(true)}
            className="bg-indigo-600 p-2 rounded-full hover:bg-indigo-700 flex items-center gap-2 px-4 shadow-lg shadow-indigo-600/20"
          >
            <BrainCircuit size={18} />
            <span className="text-sm font-bold">AI Coach</span>
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-red-600 p-2 rounded-full hover:bg-red-700"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      {isAiGenerating && (
        <div className="fixed inset-0 bg-slate-950/90 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 w-full max-w-sm rounded-3xl border border-indigo-500/30 overflow-hidden shadow-2xl shadow-indigo-500/20">
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles size={20} className="text-indigo-400" />
                  <h3 className="text-lg font-bold">AI Routine Creator</h3>
                </div>
                <button onClick={() => setIsAiGenerating(false)} className="text-slate-500 hover:text-white transition-colors"><X size={20} /></button>
              </div>
              <p className="text-slate-400 text-sm">Describe your goal. I'll search for the best drills.</p>
              
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 focus-within:border-indigo-500 transition-colors">
                <textarea 
                  className="w-full bg-transparent border-none outline-none text-white text-sm resize-none h-24"
                  placeholder="e.g. Help me with strafe-stopping and micro-adjustments..."
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                />
              </div>

              <button 
                onClick={handleAiGenerate}
                disabled={loadingAi || !aiPrompt.trim()}
                className={`w-full py-4 rounded-xl font-black italic tracking-widest flex items-center justify-center gap-2 transition-all ${
                  loadingAi ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {loadingAi ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
                {loadingAi ? 'COACH IS ANALYZING...' : 'GENERATE ROUTINE'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isAdding ? (
        <div className="bg-slate-800 p-6 rounded-2xl space-y-4 border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-300 overflow-y-auto max-h-[85vh]">
          <h3 className="text-xl font-bold">New Routine</h3>
          <input 
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white"
            placeholder="Routine Name (e.g. Daily Warmup)"
            value={newRoutine.name}
            onChange={e => setNewRoutine({...newRoutine, name: e.target.value})}
          />
          <textarea 
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white h-20 text-sm"
            placeholder="Description..."
            value={newRoutine.description}
            onChange={e => setNewRoutine({...newRoutine, description: e.target.value})}
          />

          <div className="border-t border-slate-700 pt-4 mt-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-bold text-slate-400 uppercase text-xs">Exercises</h4>
              <button 
                onClick={() => setShowLibrary(true)}
                className="text-xs font-bold text-indigo-400 flex items-center gap-1 hover:text-indigo-300 transition-colors"
              >
                <Library size={14} /> From Library
              </button>
            </div>
            
            <div className="space-y-4 bg-slate-900 p-4 rounded-xl border border-slate-700">
              <input 
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                placeholder="Exercise Name (e.g. 1w6ts)"
                value={newExercise.name}
                onChange={e => setNewExercise({...newExercise, name: e.target.value})}
              />
              
              <div className="space-y-2">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-24 bg-slate-800 border-2 border-dashed border-slate-700 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-red-500/50 transition-colors overflow-hidden relative"
                >
                  {newExercise.mediaUrl ? (
                    <img src={newExercise.mediaUrl} className="w-full h-full object-cover opacity-50" />
                  ) : (
                    <span className="text-[10px] font-medium text-slate-400">Add Instructional Media</span>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                 <select 
                    className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                    value={newExercise.focusType}
                    onChange={e => setNewExercise({...newExercise, focusType: e.target.value as AimFocus})}
                  >
                    {AIM_FOCUS_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Secs" className="w-1/2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" value={newExercise.duration} onChange={e => setNewExercise({...newExercise, duration: Number(e.target.value)})} />
                    <input type="number" placeholder="Reps" className="w-1/2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm" value={newExercise.reps} onChange={e => setNewExercise({...newExercise, reps: Number(e.target.value)})} />
                  </div>
              </div>
              <button 
                onClick={handleAddExercise}
                className="w-full bg-slate-700 hover:bg-slate-600 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Plus size={16} /> Add New Exercise
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-[10px] text-slate-500 uppercase font-bold ml-1">Routine Content</h4>
            <ul className="space-y-2">
              {(newRoutine.exercises || []).map((ex, idx) => (
                <li key={idx} className="bg-slate-900/50 p-3 rounded-lg flex justify-between items-center text-sm border border-slate-700">
                  <div className="flex items-center gap-2">
                    {ex.mediaUrl && <ImageIcon size={14} className="text-indigo-400" />}
                    <span className="font-medium">{ex.name}</span>
                  </div>
                  <button 
                    onClick={() => setNewRoutine(prev => ({ ...prev, exercises: (prev.exercises || []).filter((_, i) => i !== idx) }))}
                    className="text-slate-500 hover:text-red-500"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-4 pt-4">
            <button onClick={() => setIsAdding(false)} className="flex-1 py-3 text-slate-400 font-bold border border-slate-700 rounded-xl">Cancel</button>
            <button onClick={handleSaveRoutine} className="flex-1 py-3 bg-red-600 hover:bg-red-700 font-bold rounded-xl shadow-lg shadow-red-600/20">Save Routine</button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {(routines || []).map(routine => (
            <div key={routine.id} className="bg-slate-800 p-5 rounded-2xl border border-slate-700 relative overflow-hidden group">
              {routine.isPreset && <div className="absolute top-0 right-0 bg-blue-600 px-2 py-1 text-[10px] font-black uppercase rounded-bl-lg">PRESET</div>}
              {routine.id.startsWith('ai-') && <div className="absolute top-0 right-0 bg-indigo-600 px-2 py-1 text-[10px] font-black uppercase rounded-bl-lg">AI COACH</div>}
              
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-xl font-bold">{routine.name}</h3>
                  <p className="text-slate-400 text-sm line-clamp-1">{routine.description}</p>
                </div>
              </div>
              
              <div className="flex gap-2 flex-wrap mt-3">
                {Array.from(new Set((routine.exercises || []).map(e => e.focusType))).map(f => (
                  <span key={f} className="bg-slate-900 text-slate-400 text-[10px] font-bold uppercase px-2 py-1 rounded border border-slate-700">
                    {f}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex gap-3">
                <button 
                  onClick={() => onStartSession(routine)}
                  className="flex-1 bg-white text-slate-900 py-3 rounded-xl font-black flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"
                >
                  <Play size={20} fill="currentColor" /> START
                </button>
                {!routine.isPreset && (
                  <button 
                    onClick={() => onDeleteRoutine(routine.id)}
                    className="p-3 text-red-500 border border-red-500/30 rounded-xl hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Library Overlay */}
      {showLibrary && (
        <div className="fixed inset-0 bg-slate-950/90 z-[60] p-4 flex items-center justify-center">
          <div className="bg-slate-900 w-full max-w-sm rounded-3xl border border-slate-700 overflow-hidden flex flex-col max-h-[70vh]">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-bold flex items-center gap-2"><Library size={18} /> Exercise Library</h3>
              <button onClick={() => setShowLibrary(false)}><X size={20} /></button>
            </div>
            <div className="p-2 overflow-y-auto flex-1 space-y-2">
              {(globalExercises || []).length === 0 && (
                <p className="text-center text-slate-500 py-10 text-sm italic">Library is empty. Create some exercises first!</p>
              )}
              {(globalExercises || []).map((ex, idx) => (
                <div 
                  key={idx} 
                  onClick={() => handleSelectFromLibrary(ex)}
                  className="p-4 bg-slate-800 rounded-xl border border-slate-700 flex justify-between items-center group cursor-pointer active:scale-95 transition-all"
                >
                  <div>
                    <div className="font-bold text-sm">{ex.name}</div>
                    <div className="text-[10px] text-slate-500 uppercase">{ex.focusType}</div>
                  </div>
                  <ChevronRight size={18} className="text-slate-600 group-hover:text-white transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
