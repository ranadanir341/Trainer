
import React, { useState, useEffect } from 'react';
import { Routine, TrainingLog } from '../types';
import { ChevronLeft, ChevronRight, CheckCircle2, Timer, X, Info, Image as ImageIcon } from 'lucide-react';

interface TrainingSessionProps {
  routine: Routine;
  onComplete: (log: TrainingLog) => void;
  onCancel: () => void;
}

export const TrainingSession: React.FC<TrainingSessionProps> = ({ routine, onComplete, onCancel }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [startTime] = useState(Date.now());
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(3);
  const [showMedia, setShowMedia] = useState(false);

  const currentExercise = routine.exercises[currentIndex];

  useEffect(() => {
    if (currentExercise) {
      setTimeLeft(currentExercise.duration);
      setIsActive(false);
      // Auto-show media if it exists for a few seconds or by default
      if (currentExercise.mediaUrl) {
         setShowMedia(true);
      } else {
         setShowMedia(false);
      }
    }
  }, [currentIndex, currentExercise]);

  useEffect(() => {
    let interval: any;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(() => {});
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const handleNext = () => {
    if (!completedExercises.includes(currentExercise.id)) {
      setCompletedExercises([...completedExercises, currentExercise.id]);
    }
    if (currentIndex < routine.exercises.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      onComplete({
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        routineId: routine.id,
        routineName: routine.name,
        timeSpent,
        exercisesCompleted: [...completedExercises, currentExercise.id],
        notes,
        sessionRating: rating,
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950 z-50 flex flex-col">
      <header className="p-4 flex items-center justify-between bg-slate-900 border-b border-slate-800">
        <button onClick={onCancel} className="text-slate-400 p-1 hover:text-white transition-colors"><X size={24} /></button>
        <div className="text-center">
          <h2 className="font-bold text-sm uppercase tracking-widest">{routine.name}</h2>
          <div className="text-slate-500 text-[10px]">EXERCISE {currentIndex + 1} OF {routine.exercises.length}</div>
        </div>
        <div className="w-10">
          {currentExercise.mediaUrl && (
            <button 
              onClick={() => setShowMedia(!showMedia)} 
              className={`p-2 rounded-lg transition-all ${showMedia ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'text-slate-400 bg-slate-800'}`}
            >
              <ImageIcon size={20} />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col p-6 overflow-y-auto">
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6">
          <div className="bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border border-red-500/20">
            {currentExercise.focusType}
          </div>
          
          <h3 className="text-4xl font-black italic uppercase text-white tracking-tighter leading-none">
            {currentExercise.name}
          </h3>
          
          {showMedia && currentExercise.mediaUrl ? (
            <div className="w-full max-w-sm aspect-video bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden relative group animate-in zoom-in duration-300">
              <img 
                src={currentExercise.mediaUrl} 
                alt={currentExercise.name} 
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x225?text=Visual+Guide+Unavailable';
                }}
              />
              <button 
                onClick={() => setShowMedia(false)}
                className="absolute top-2 right-2 bg-slate-950/80 p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <p className="text-slate-400 max-w-xs text-sm leading-relaxed">
              {currentExercise.description}
            </p>
          )}

          <div className="relative flex items-center justify-center w-64 h-64">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-slate-800"
              />
              <circle
                cx="128"
                cy="128"
                r="120"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={754}
                strokeDashoffset={754 - (754 * timeLeft) / currentExercise.duration}
                className="text-red-500 transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <div className="text-6xl font-black italic tabular-nums leading-none">
                {timeLeft}
              </div>
              <div className="text-[10px] text-slate-500 font-bold uppercase mt-2 tracking-widest">Seconds</div>
            </div>
          </div>

          <div className="flex gap-4 items-center justify-center">
            <div className="text-slate-500 font-bold uppercase text-xs border border-slate-800 px-3 py-1 rounded-full">
              {currentExercise.reps} REPETITIONS
            </div>
            {currentExercise.mediaUrl && !showMedia && (
              <button 
                onClick={() => setShowMedia(true)}
                className="flex items-center gap-1.5 text-indigo-400 font-bold text-xs hover:text-indigo-300 transition-colors"
              >
                <ImageIcon size={14} /> VIEW GUIDE
              </button>
            )}
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <button 
            onClick={() => setIsActive(!isActive)}
            className={`w-full py-5 rounded-2xl font-black text-xl flex items-center justify-center gap-2 transition-all ${
              isActive ? 'bg-slate-800 text-white' : 'bg-red-600 text-white shadow-lg shadow-red-600/20 active:scale-[0.98]'
            }`}
          >
            {isActive ? 'PAUSE' : 'START TIMER'}
          </button>
          
          <button 
            onClick={handleNext}
            className="w-full py-4 text-slate-400 font-bold flex items-center justify-center gap-2 hover:text-white transition-colors"
          >
            {currentIndex === routine.exercises.length - 1 ? 'FINISH SESSION' : 'SKIP TO NEXT'} <ChevronRight size={20} />
          </button>
        </div>
      </main>

      {currentIndex === routine.exercises.length - 1 && timeLeft === 0 && (
        <div className="p-6 bg-slate-900 border-t border-slate-800 space-y-4 animate-in slide-in-from-bottom-full duration-500">
          <h4 className="text-sm font-bold text-slate-400 uppercase">Finalize Session</h4>
          <textarea 
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-red-500 outline-none"
            placeholder="How did your aim feel today? Any fatigue or improvement?"
            value={notes}
            onChange={e => setNotes(e.target.value)}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">SESSION FEELING</span>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(v => (
                <button 
                  key={v}
                  onClick={() => setRating(v)}
                  className={`w-8 h-8 rounded-full font-bold text-xs transition-all ${rating === v ? 'bg-red-600 text-white scale-110' : 'bg-slate-800 text-slate-500 hover:text-slate-300'}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
