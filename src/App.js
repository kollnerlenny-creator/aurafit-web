import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Dumbbell, 
  Calendar as CalendarIcon, 
  Plus, 
  ChevronRight, 
  Play, 
  ChevronLeft, 
  Minus, 
  Zap, 
  Edit2,
  Check,
  X,
  Activity,
  Clock,
  LayoutDashboard,
  Timer,
  Camera,
  Save,
  Trash2,
  TrendingUp,
  Weight,
  User,
  Timer as TimerIcon
} from 'lucide-react';

// --- Hilfskomponenten ---

const GlassCard = ({ children, className = "", onClick, style }) => (
  <div 
    onClick={onClick}
    style={style}
    className={`bg-white/5 backdrop-blur-md border border-white/10 rounded-[28px] p-5 shadow-xl active:scale-[0.97] transition-all duration-200 ${className} ${onClick ? 'cursor-pointer' : ''}`}
  >
    {children}
  </div>
);

// --- Wischbares Element für den Verlauf & Pläne ---
const SwipeableItem = ({ item, onDelete, children, threshold = 120 }) => {
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX);
    setIsSwiping(true);
  };

  const handleTouchMove = (e) => {
    const diff = e.touches[0].clientX - startX;
    setCurrentX(diff);
  };

  const handleTouchEnd = () => {
    setIsSwiping(false);
    if (Math.abs(currentX) > threshold) {
      onDelete(item.id);
    }
    setCurrentX(0);
  };

  return (
    <div className="relative overflow-hidden rounded-[28px] mb-4">
      <div 
        className={`absolute inset-0 bg-red-600 flex items-center justify-between px-8 transition-opacity ${Math.abs(currentX) > 30 ? 'opacity-100' : 'opacity-0'}`}
      >
        <div className="flex items-center gap-2">
           <Trash2 size={24} className="text-white" />
           <span className="text-white font-black uppercase text-[10px]">Löschen</span>
        </div>
        <div className="flex items-center gap-2">
           <span className="text-white font-black uppercase text-[10px]">Löschen</span>
           <Trash2 size={24} className="text-white" />
        </div>
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ 
          transform: `translateX(${currentX}px)`,
          transition: isSwiping ? 'none' : 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
        }}
        className="relative z-10"
      >
        {children}
      </div>
    </div>
  );
};

const App = () => {
  const [activeTab, setActiveTab] = useState('home'); 
  const [viewDate, setViewDate] = useState(new Date());
  const [progressViewMode, setProgressViewMode] = useState('chart'); 
  const [calendarMode, setCalendarMode] = useState('calendar'); 
  const [selectedBar, setSelectedBar] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);

  const [userData, setUserData] = useState(() => {
    const saved = localStorage.getItem('aura_fit_v13');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Fehler beim Laden der Daten", e);
      }
    }
    return {
      name: "Athlet",
      image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&h=200&auto=format&fit=crop",
      workouts: [],
      history: [] 
    };
  });

  useEffect(() => {
    localStorage.setItem('aura_fit_v13', JSON.stringify(userData));
  }, [userData]);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState('');
  const fileInputRef = useRef(null);

  const [isEditingWorkout, setIsEditingWorkout] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState(null); 
  const [workoutToEditId, setWorkoutToEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editExercises, setEditExercises] = useState([]);

  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [activeSetIdx, setActiveSetIdx] = useState(0);
  const [trainingSessionData, setTrainingSessionData] = useState([]); 
  const [selectedStatExercise, setSelectedStatExercise] = useState(null);

  const handleProfileImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData(prev => ({ ...prev, image: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const startProfileEdit = () => {
    setTempName(userData.name);
    setIsEditingProfile(true);
  };

  const saveProfileEdit = () => {
    if (tempName.trim()) {
      setUserData(prev => ({ ...prev, name: tempName }));
    }
    setIsEditingProfile(false);
  };

  const startWorkout = (workout) => {
    if (!workout || !workout.exercises || workout.exercises.length === 0) return;
    const sessionData = workout.exercises.map(ex => 
      Array.from({ length: parseInt(ex.sets) || 1 }, () => ({
        reps: 0, 
        weight: '', 
        seconds: '',
        mode: ex.mode || 'weight',
        completed: false
      }))
    );
    setTrainingSessionData(sessionData);
    setCurrentExerciseIdx(0);
    setActiveSetIdx(0);
    setActiveWorkout(workout);
  };

  const finishWorkout = () => {
    const completedWorkout = { 
      id: Date.now(), 
      name: activeWorkout.name, 
      date: new Date().toISOString(), 
      exercises: activeWorkout.exercises.map((ex, idx) => ({ 
        name: ex.name, 
        sets: trainingSessionData[idx] 
      })) 
    };
    
    setUserData(prev => ({ 
      ...prev, 
      history: [...prev.history, completedWorkout] 
    }));
    
    setActiveWorkout(null);
    setActiveTab('calendar');
    setCalendarMode('list');
  };

  const deleteHistoryItem = (id) => {
      setUserData(prev => ({
        ...prev,
        history: prev.history.filter(item => item.id !== id)
      }));
  };

  const deleteWorkout = (id) => {
    setUserData(prev => ({
      ...prev,
      workouts: prev.workouts.filter(w => w.id !== id)
    }));
  };

  const changeMonth = (delta) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1);
    setViewDate(newDate);
    setSelectedBar(null);
  };

  const openWorkoutEditor = (workout = null) => {
    if (workout) {
      setWorkoutToEditId(workout.id);
      setEditName(workout.name);
      setEditExercises(workout.exercises.map(ex => ({ ...ex, id: ex.id || Math.random(), mode: ex.mode || 'weight' })));
    } else {
      setWorkoutToEditId(null);
      setEditName('');
      setEditExercises([{ id: Date.now(), name: '', sets: 3, mode: 'weight' }]);
    }
    setIsEditingWorkout(true);
  };

  const saveWorkout = () => {
    if (!editName.trim()) return;
    const cleanExercises = editExercises.filter(ex => ex.name.trim() !== '');
    if (cleanExercises.length === 0) return;

    const workoutData = {
      id: workoutToEditId || Date.now(),
      name: editName,
      exercises: cleanExercises
    };
    setUserData(prev => ({
      ...prev,
      workouts: workoutToEditId 
        ? prev.workouts.map(w => w.id === workoutToEditId ? workoutData : w)
        : [...prev.workouts, workoutData]
    }));
    setIsEditingWorkout(false);
  };

  const activityStats = useMemo(() => {
    const currentYear = viewDate.getFullYear();
    const currentMonth = viewDate.getMonth();
    
    const numWeeks = 4; 
    const counts = new Array(numWeeks).fill(0);
    
    userData.history.forEach(item => {
        const d = new Date(item.date);
        if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
            const day = d.getDate();
            const weekIdx = Math.min(Math.floor((day - 1) / 7.5), 3);
            counts[weekIdx]++;
        }
    });
    
    const maxVal = Math.max(...counts, 1);
    return counts.map((c, i) => ({ 
        name: i === 0 ? '1-7' : i === 1 ? '8-15' : i === 2 ? '16-23' : '24+', 
        count: c, 
        height: (c / maxVal) * 100 
    }));
  }, [userData.history, viewDate]);

  const exerciseStats = useMemo(() => {
    if (!selectedStatExercise) return [];
    return userData.history
      .filter(h => h.exercises?.some(e => e.name === selectedStatExercise))
      .map(h => {
        const exList = h.exercises.filter(e => e.name === selectedStatExercise);
        let maxVal = 0;
        let mode = 'weight';
        exList.forEach(ex => {
          if (ex.sets) {
            ex.sets.forEach(s => {
                if (s.mode === 'seconds') { mode = 'seconds'; const val = parseFloat(s.seconds || 0); if (val > maxVal) maxVal = val; }
                else if (s.mode === 'bw') { mode = 'bw'; if (s.reps > maxVal) maxVal = s.reps; }
                else { mode = 'weight'; const val = parseFloat(s.weight || 0); if (val > maxVal) maxVal = val; }
            });
          }
        });
        return { date: new Date(h.date), value: maxVal, mode };
      })
      .sort((a, b) => a.date - b.date);
  }, [userData.history, selectedStatExercise]);

  const doneToday = useMemo(() => {
    const today = new Date().toDateString();
    return userData.history.some(h => new Date(h.date).toDateString() === today);
  }, [userData.history]);

  return (
    <div className="fixed inset-0 bg-[#0c0f0c] text-white font-sans select-none overflow-hidden flex flex-col" onClick={() => { setSelectedBar(null); setSelectedPoint(null); }}>
      
      {!activeWorkout && (
        <header className="px-6 pt-12 pb-2 flex items-center justify-between z-10 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-4xl font-black italic uppercase tracking-tighter">Aura<span className="text-lime-400">Fit</span></span>
          </div>
          <div className="w-12 h-12 rounded-2xl border border-white/10 overflow-hidden cursor-pointer active:scale-90 transition-transform" onClick={() => setActiveTab('profile')}>
            <img src={userData.image} className="w-full h-full object-cover" alt="Profil" />
          </div>
        </header>
      )}

      <div className="flex-1 overflow-y-auto px-5 pb-32 flex flex-col min-h-0">
        <div className="max-w-md mx-auto w-full flex-1 flex flex-col min-h-0">
          
          {activeWorkout ? (
            /* --- TRAINING SESSION --- */
            <div className="animate-in slide-in-from-bottom-10 space-y-6 pt-8 flex-1 flex flex-col" onClick={(e) => e.stopPropagation()}>
               <div className="flex items-center justify-between mb-2">
                <button onClick={() => setActiveWorkout(null)} className="p-4 bg-white/5 rounded-2xl active:bg-white/10"><ChevronLeft size={28} /></button>
                <div className="px-4 py-2 bg-lime-400/10 border border-lime-400/20 rounded-full max-w-[50%]">
                  <span className="text-lime-400 text-[10px] font-black uppercase tracking-widest truncate block">{activeWorkout.name}</span>
                </div>
                <div className="w-12 h-12 bg-lime-400 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(163,230,53,0.3)]"><Zap size={22} fill="black" stroke="black" /></div>
              </div>

              <div className="text-center py-2">
                <h3 className="text-3xl font-black uppercase italic leading-tight tracking-tighter mb-1 truncate px-2">{activeWorkout.exercises[currentExerciseIdx]?.name}</h3>
                <p className="text-white/30 text-[10px] font-black uppercase tracking-[0.2em]">Übung {currentExerciseIdx + 1} / {activeWorkout.exercises.length}</p>
              </div>

              <div className="space-y-4 flex-1 overflow-y-auto pb-6 px-1">
                {trainingSessionData[currentExerciseIdx]?.map((set, sIdx) => {
                    const isActive = sIdx === activeSetIdx;
                    return (
                      <GlassCard 
                          key={sIdx} 
                          onClick={() => setActiveSetIdx(sIdx)} 
                          className={`border-l-4 transition-all duration-300 p-4 ${isActive ? 'border-l-lime-400 bg-white/10 scale-[1.02]' : 'border-l-transparent opacity-40'}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`text-2xl font-black italic shrink-0 w-8 ${isActive ? 'text-lime-400' : 'text-white/20'}`}>#{sIdx + 1}</span>
                          
                          <div className="flex flex-col items-center flex-1 min-w-[90px]">
                              <span className="text-[8px] font-bold uppercase text-white/40 mb-2">Reps</span>
                              <div className="flex items-center gap-2">
                                <button onClick={(e) => { e.stopPropagation(); const d = [...trainingSessionData]; d[currentExerciseIdx][sIdx].reps = Math.max(0, set.reps - 1); setTrainingSessionData(d); }} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center active:bg-white/20"><Minus size={16}/></button>
                                <span className="font-black italic text-xl w-6 text-center">{set.reps}</span>
                                <button onClick={(e) => { e.stopPropagation(); const d = [...trainingSessionData]; d[currentExerciseIdx][sIdx].reps = set.reps + 1; setTrainingSessionData(d); }} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center active:bg-white/20"><Plus size={16}/></button>
                              </div>
                          </div>

                          <div className="flex flex-col items-center flex-1">
                              <span className="text-[8px] font-bold uppercase text-white/40 mb-2 truncate w-full text-center">
                                {set.mode === 'bw' ? 'Bodyweight' : set.mode === 'seconds' ? 'Sekunden' : 'kg'}
                              </span>
                              {set.mode === 'bw' ? (
                                <div className="h-10 px-4 flex items-center bg-white/10 rounded-xl text-lime-400 text-[12px] font-black italic uppercase">BW</div>
                              ) : set.mode === 'seconds' ? (
                                <div className="flex items-center gap-2">
                                   <input type="number" placeholder="0" value={set.seconds} onClick={(e) => e.stopPropagation()} onChange={(e) => { const d = [...trainingSessionData]; d[currentExerciseIdx][sIdx].seconds = e.target.value; setTrainingSessionData(d); }} className="w-14 h-10 bg-white/10 rounded-xl text-center font-black italic text-md outline-none focus:border-lime-400" />
                                </div>
                              ) : (
                                <input type="number" placeholder="0" value={set.weight} onClick={(e) => e.stopPropagation()} onChange={(e) => { const d = [...trainingSessionData]; d[currentExerciseIdx][sIdx].weight = e.target.value; setTrainingSessionData(d); }} className="w-16 h-10 bg-white/10 rounded-xl text-center font-black italic text-md outline-none focus:border-lime-400" />
                              )}
                          </div>

                          <button onClick={(e) => { 
                              e.stopPropagation(); 
                              const d = [...trainingSessionData]; 
                              const isNewlyCompleted = !set.completed;
                              d[currentExerciseIdx][sIdx].completed = isNewlyCompleted; 
                              setTrainingSessionData(d); 
                              if (isNewlyCompleted && sIdx < d[currentExerciseIdx].length - 1) setActiveSetIdx(sIdx + 1);
                            }} 
                            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shrink-0 active:scale-90 ${set.completed ? 'bg-lime-400 text-black shadow-lg shadow-lime-500/30' : 'bg-white/5 text-white/10'}`}>
                            <Check size={32} strokeWidth={4} />
                          </button>
                        </div>
                      </GlassCard>
                    );
                })}
              </div>
              <button 
                onClick={() => { if (currentExerciseIdx < activeWorkout.exercises.length - 1) { setCurrentExerciseIdx(currentExerciseIdx + 1); setActiveSetIdx(0); } else { finishWorkout(); } }} 
                className="w-full py-6 bg-lime-400 text-black font-black rounded-[32px] text-2xl uppercase italic shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-transform shrink-0 mb-10"
              >
                {currentExerciseIdx === activeWorkout.exercises.length - 1 ? 'Abschließen' : 'Weiter'} <ChevronRight size={24} />
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col space-y-6 animate-in fade-in py-4 min-h-0" key={activeTab}>
              
              {/* --- DASHBOARD --- */}
              {activeTab === 'home' && (
                <div className="flex-1 flex flex-col">
                  <header className="mt-2 shrink-0">
                    <p className="text-white/40 text-sm font-black uppercase tracking-widest mb-1">Willkommen zurück,</p>
                    <h1 className="text-5xl font-black italic uppercase tracking-tighter truncate leading-tight">{userData.name}</h1>
                  </header>

                  <div className="grid grid-cols-2 gap-4 mt-8 shrink-0">
                    <GlassCard className="bg-white/5">
                      <Clock size={28} className={doneToday ? 'text-lime-400 mb-4' : 'text-white/20 mb-4'} />
                      <span className="text-[10px] font-black uppercase block text-white/40">Status</span>
                      <span className={`text-2xl font-black italic uppercase ${doneToday ? 'text-lime-400' : 'text-white/60'}`}>
                        {doneToday ? 'Erledigt' : 'Offen'}
                      </span>
                    </GlassCard>
                    <GlassCard>
                      <Zap size={28} className="text-lime-400 mb-4" />
                      <span className="text-[10px] font-black uppercase text-white/40 block">Training</span>
                      <span className="text-2xl font-black italic uppercase">{userData.history.filter(h => new Date(h.date) > new Date(Date.now() - 7 * 86400000)).length}x / Wo</span>
                    </GlassCard>
                  </div>

                  <div className="flex-1 min-h-0 mt-10 flex flex-col">
                    <h3 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] px-1 mb-4 shrink-0">Letzte Aktivität</h3>
                    <div className="flex-1 overflow-y-auto">
                        {userData.history.length > 0 ? (
                        <GlassCard onClick={() => { setActiveTab('calendar'); setCalendarMode('list'); }}>
                            <div className="flex items-center gap-5">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-lime-400"><Activity size={24}/></div>
                            <div className="flex-1 overflow-hidden">
                                <h4 className="font-black italic uppercase text-lg leading-none truncate">{userData.history[userData.history.length-1].name}</h4>
                                <p className="text-[10px] font-bold text-white/30 uppercase mt-2">{new Date(userData.history[userData.history.length-1].date).toLocaleDateString()}</p>
                            </div>
                            <ChevronRight size={24} className="text-white/10" />
                            </div>
                        </GlassCard>
                        ) : <div className="text-center py-12 bg-white/5 rounded-3xl border border-dashed border-white/10 text-[10px] font-black text-white/20 uppercase italic">Keine Daten aufgezeichnet</div>}
                    </div>
                  </div>

                  <button onClick={() => setActiveTab('workouts')} className="w-full py-7 bg-lime-400 text-black font-black rounded-[35px] text-2xl uppercase italic shadow-[0_15px_35px_rgba(163,230,53,0.4)] flex items-center justify-center gap-3 active:scale-95 transition-all mt-6 shrink-0 mb-10">Training Starten <Play size={28} fill="black" /></button>
                </div>
              )}

              {/* --- VERLAUF --- */}
              {activeTab === 'calendar' && (
                <div className="flex-1 flex flex-col space-y-6 min-h-0">
                  <div className="flex bg-white/5 rounded-full p-1 border border-white/10 shrink-0">
                      <button onClick={() => setCalendarMode('calendar')} className={`flex-1 py-4 rounded-full text-[12px] font-black uppercase ${calendarMode === 'calendar' ? 'bg-lime-400 text-black shadow-lg shadow-lime-400/10' : 'text-white/40'}`}>Kalender</button>
                      <button onClick={() => setCalendarMode('list')} className={`flex-1 py-4 rounded-full text-[12px] font-black uppercase ${calendarMode === 'list' ? 'bg-lime-400 text-black shadow-lg shadow-lime-400/10' : 'text-white/40'}`}>Verlauf</button>
                  </div>

                  <div className="flex items-center justify-between px-2 shrink-0">
                    <button onClick={() => changeMonth(-1)} className="p-5 bg-white/5 rounded-full active:bg-white/10"><ChevronLeft size={28} /></button>
                    <span className="text-lg font-black uppercase italic text-lime-400">{viewDate.toLocaleString('de-DE', { month: 'long', year: 'numeric' })}</span>
                    <button onClick={() => changeMonth(1)} className="p-5 bg-white/5 rounded-full active:bg-white/10"><ChevronRight size={28} /></button>
                  </div>
                  
                  {calendarMode === 'calendar' ? (
                     <div className="grid grid-cols-7 gap-3 animate-in fade-in flex-1 content-start">
                        {['MO','DI','MI','DO','FR','SA','SO'].map(d => <div key={d} className="text-center text-[10px] font-black text-white/20 pb-2">{d}</div>)}
                        {Array.from({ length: (new Date(viewDate.getFullYear(), viewDate.getMonth(), 1).getDay() || 7) - 1 }).map((_, i) => <div key={`empty-${i}`} />)}
                        {Array.from({ length: new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate() }, (_, i) => i + 1).map(day => {
                            const hasLog = userData.history.some(h => {
                              const d = new Date(h.date);
                              return d.getDate() === day && d.getMonth() === viewDate.getMonth() && d.getFullYear() === viewDate.getFullYear();
                            });
                            return <div key={day} className={`aspect-square rounded-2xl flex items-center justify-center font-black italic text-md relative transition-all ${hasLog ? 'bg-lime-400 text-black shadow-lg shadow-lime-400/30 scale-105' : 'bg-white/5 text-white/20'}`}>
                              {day}
                              {hasLog && <div className="absolute top-2 right-2 w-2 h-2 bg-black rounded-full" />}
                            </div>;
                        })}
                     </div>
                  ) : (
                    <div className="flex-1 space-y-2 pb-24 overflow-y-auto px-1">
                      <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-4 ml-2 italic">Wischen zum Löschen</p>
                      {[...userData.history].reverse()
                        .filter(h => new Date(h.date).getMonth() === viewDate.getMonth() && new Date(h.date).getFullYear() === viewDate.getFullYear())
                        .map(h => (
                          <SwipeableItem 
                            key={h.id} 
                            item={h} 
                            onDelete={deleteHistoryItem} 
                          >
                             <GlassCard className="p-6 border-l-4 border-l-lime-400 !mb-0">
                                <div className="flex justify-between items-center gap-3">
                                    <div className="flex-1 overflow-hidden">
                                        <h4 className="font-black italic uppercase text-xl leading-none truncate pr-2">{h.name}</h4>
                                        <p className="text-[11px] text-white/30 uppercase mt-3">
                                        {new Date(h.date).toLocaleDateString('de-DE')} – {new Date(h.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                                        </p>
                                    </div>
                                    <div className="w-12 h-12 rounded-2xl bg-lime-400/10 flex items-center justify-center text-lime-400 shrink-0">
                                    <Check size={24} />
                                    </div>
                                </div>
                             </GlassCard>
                          </SwipeableItem>
                      ))}
                      
                      {(userData.history.filter(h => new Date(h.date).getMonth() === viewDate.getMonth() && new Date(h.date).getFullYear() === viewDate.getFullYear()).length === 0) && (
                        <div className="text-center py-20 text-white/10 font-black uppercase text-sm italic flex-1 flex flex-col items-center justify-center space-y-6">
                           <CalendarIcon size={64} strokeWidth={1} />
                           <span>Keine Einträge</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* --- STATS --- */}
              {activeTab === 'stats' && (
                <div className="flex-1 flex flex-col space-y-6">
                   <h2 className="text-3xl font-black italic uppercase text-lime-400">Analysen</h2>
                   <div className="flex bg-white/5 rounded-full p-1 border border-white/10 shrink-0">
                      <button onClick={() => setProgressViewMode('chart')} className={`flex-1 py-4 rounded-full text-[12px] font-black uppercase ${progressViewMode === 'chart' ? 'bg-lime-400 text-black shadow-lg shadow-lime-400/10' : 'text-white/40'}`}>Fortschritt</button>
                      <button onClick={() => setProgressViewMode('dist')} className={`flex-1 py-4 rounded-full text-[12px] font-black uppercase ${progressViewMode === 'dist' ? 'bg-lime-400 text-black shadow-lg shadow-lime-400/10' : 'text-white/40'}`}>Frequenz</button>
                   </div>

                   <GlassCard className="flex-1 flex flex-col mb-10 overflow-visible">
                     {progressViewMode === 'chart' ? (
                        <>
                          <div className="flex items-center gap-4 mb-6 shrink-0">
                             <div className="w-12 h-12 bg-lime-400/10 rounded-2xl flex items-center justify-center text-lime-400"><TrendingUp size={24}/></div>
                             <select onChange={(e) => { setSelectedStatExercise(e.target.value); setSelectedPoint(null); }} value={selectedStatExercise || ''} className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-4 text-white font-bold appearance-none outline-none focus:border-lime-400 text-sm">
                                <option value="">Übung wählen...</option>
                                {Array.from(new Set(userData.history.flatMap(h => h.exercises.map(e => e.name)))).map(ex => <option key={ex} value={ex} className="text-black">{ex}</option>)}
                             </select>
                          </div>

                          {selectedStatExercise && exerciseStats.length > 0 ? (
                             <div className="flex-1 flex flex-col">
                                <div className="flex-1 relative pb-6 px-2 min-h-[220px]">
                                   {selectedPoint !== null && (
                                     <div className="absolute top-0 left-0 right-0 flex justify-center animate-in fade-in slide-in-from-top-2 z-20">
                                        <div className="bg-lime-400 text-black px-5 py-3 rounded-2xl shadow-xl">
                                          <span className="text-[10px] font-black uppercase block opacity-60">{exerciseStats[selectedPoint].date.toLocaleDateString()}</span>
                                          <span className="text-xl font-black italic">{exerciseStats[selectedPoint].value} {exerciseStats[selectedPoint].mode === 'seconds' ? 'Sek' : exerciseStats[selectedPoint].mode === 'bw' ? 'Reps' : 'kg'}</span>
                                        </div>
                                     </div>
                                   )}
                                   <svg viewBox="0 0 100 60" className="w-full h-full overflow-visible mt-14">
                                     <path d={`M ${exerciseStats.map((s, i) => `${(i / (exerciseStats.length - 1 || 1)) * 100},${60 - (s.value / Math.max(...exerciseStats.map(st => st.value), 1)) * 45}`).join(' L ')}`} fill="none" stroke="#a3e635" strokeWidth="4" strokeLinejoin="round" />
                                     {exerciseStats.map((s, i) => (
                                       <circle 
                                         key={i} 
                                         onClick={(e) => { e.stopPropagation(); setSelectedPoint(i); }}
                                         cx={(i / (exerciseStats.length - 1 || 1)) * 100} 
                                         cy={60 - (s.value / Math.max(...exerciseStats.map(st => st.value), 1)) * 45} 
                                         r={selectedPoint === i ? "5" : "3.5"} 
                                         fill={selectedPoint === i ? "white" : "#a3e635"} 
                                         stroke={selectedPoint === i ? "#a3e635" : "white"} 
                                         strokeWidth="2" 
                                         className="cursor-pointer transition-all"
                                       />
                                     ))}
                                   </svg>
                                </div>
                             </div>
                          ) : <div className="flex-1 flex flex-col items-center justify-center text-white/10 font-black text-sm py-16 uppercase italic space-y-4">
                                <Activity size={64} strokeWidth={1} />
                                <span>Übung auswählen</span>
                             </div>}
                        </>
                     ) : (
                        <div className="flex-1 flex flex-col">
                          <div className="flex items-center justify-between mb-8 shrink-0">
                             <button onClick={() => changeMonth(-1)} className="p-5 bg-white/5 rounded-full active:bg-white/10"><ChevronLeft size={28} /></button>
                             <div className="text-center">
                                <span className="text-lg font-black uppercase text-lime-400">{viewDate.toLocaleString('de-DE', { month: 'long' })}</span>
                             </div>
                             <button onClick={() => changeMonth(1)} className="p-5 bg-white/5 rounded-full active:bg-white/10"><ChevronRight size={28} /></button>
                          </div>
                          
                          <div className="flex items-end justify-between h-56 gap-4 mb-4 flex-1 pt-8 relative overflow-visible">
                            {activityStats.map((stat, i) => (
                              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full relative" onClick={(e) => { e.stopPropagation(); setSelectedBar(i); }}>
                                {selectedBar === i && (
                                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-lime-400 text-black px-3 py-1 rounded-lg font-black text-sm animate-in fade-in zoom-in slide-in-from-bottom-2 z-30">
                                    {stat.count}x
                                  </div>
                                )}
                                
                                <div 
                                    className={`w-full max-w-[40px] rounded-t-xl transition-all duration-300 ${selectedBar === i ? 'bg-lime-400' : stat.count > 0 ? 'bg-white/20' : 'bg-white/5'}`} 
                                    style={{ height: `${Math.max(stat.height, 5)}%` }}
                                ></div>
                                <span className={`text-[10px] font-black mt-4 uppercase transition-colors ${selectedBar === i ? 'text-lime-400' : 'text-white/20'}`}>{stat.name}</span>
                              </div>
                            ))}
                          </div>
                          <p className="text-[9px] font-bold text-white/10 uppercase text-center mt-4">Tage des Monats</p>
                        </div>
                     )}
                   </GlassCard>
                </div>
              )}

              {/* --- WORKOUTS --- */}
              {activeTab === 'workouts' && (
                <div className="flex-1 flex flex-col space-y-6 min-h-0">
                  <header className="flex justify-between items-center shrink-0">
                    <h1 className="text-4xl font-black italic uppercase tracking-tighter">Pläne</h1>
                    <button onClick={() => openWorkoutEditor()} className="w-14 h-14 bg-lime-400 text-black rounded-full flex items-center justify-center shadow-[0_10px_25px_rgba(163,230,53,0.4)]"><Plus size={32} /></button>
                  </header>
                  <div className="flex-1 space-y-1 pb-24 overflow-y-auto px-1">
                    <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em] mb-4 ml-2 italic">Wischen zum Löschen</p>
                    {userData.workouts.map(w => (
                      <SwipeableItem 
                        key={w.id} 
                        item={w} 
                        onDelete={deleteWorkout}
                      >
                        <GlassCard onClick={() => startWorkout(w)} className="p-6 !mb-0">
                            <div className="flex justify-between items-center">
                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 rounded-2xl bg-lime-500/10 flex items-center justify-center text-lime-400"><Dumbbell size={28} /></div>
                                <div>
                                <span className="font-black text-xl italic uppercase block leading-tight">{w.name}</span>
                                <span className="text-[10px] font-bold text-white/30 uppercase mt-1">{w.exercises.length} Übungen</span>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button onClick={(e) => { e.stopPropagation(); openWorkoutEditor(w); }} className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-white/20 active:bg-white/10 transition-colors"><Edit2 size={20} /></button>
                                <div className="w-12 h-12 bg-lime-400 text-black rounded-2xl flex items-center justify-center"><Play size={20} fill="currentColor" /></div>
                            </div>
                            </div>
                        </GlassCard>
                      </SwipeableItem>
                    ))}
                    {userData.workouts.length === 0 && (
                      <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-[40px] flex flex-col items-center gap-4">
                        <Dumbbell size={48} className="text-white/10" />
                        <span className="text-[10px] font-black uppercase text-white/20 italic">Noch keine Pläne erstellt</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* --- PROFIL --- */}
              {activeTab === 'profile' && (
                <div className="flex-1 flex flex-col items-center pt-8 space-y-10">
                   <div className="relative cursor-pointer" onClick={() => isEditingProfile && fileInputRef.current?.click()}>
                      <div className={`w-44 h-44 rounded-[50px] border-4 p-1.5 rotate-3 overflow-hidden shadow-2xl bg-[#1a1f1a] ${isEditingProfile ? 'border-lime-400' : 'border-white/10'}`}>
                          <img src={userData.image} className="w-full h-full object-cover rounded-[42px]" alt="Profil" />
                      </div>
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProfileImageUpload} />
                   </div>

                   <div className="w-full px-8 text-center">
                     {isEditingProfile ? (
                       <input type="text" value={tempName} onChange={(e) => setTempName(e.target.value)} className="w-full bg-white/5 border border-lime-400/50 rounded-3xl p-4 text-center text-3xl font-black italic uppercase outline-none" autoFocus />
                     ) : (
                       <h2 className="text-4xl font-black italic uppercase tracking-tighter truncate leading-tight">{userData.name}</h2>
                     )}
                   </div>

                   <div className="flex gap-4">
                     {isEditingProfile ? (
                        <>
                          <button onClick={saveProfileEdit} className="px-10 py-4 bg-lime-400 text-black rounded-full font-black uppercase text-sm">Speichern</button>
                          <button onClick={() => setIsEditingProfile(false)} className="px-10 py-4 bg-white/10 text-white rounded-full font-black uppercase text-sm">Abbrechen</button>
                        </>
                     ) : (
                        <button onClick={startProfileEdit} className="px-10 py-4 bg-white/5 text-white/50 border border-white/10 rounded-full font-black uppercase text-sm">Profil bearbeiten</button>
                     )}
                   </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>

      {/* --- WORKOUT EDITOR --- */}
      {isEditingWorkout && (
        <div className="fixed inset-0 z-[100] bg-[#0c0f0c] p-6 flex flex-col animate-in slide-in-from-bottom-full overflow-hidden">
           <div className="flex justify-between items-center mb-8 pt-4">
              <h2 className="text-3xl font-black italic uppercase text-lime-400">Editor</h2>
              <button onClick={() => setIsEditingWorkout(false)} className="p-5 bg-white/5 rounded-full active:bg-white/10 transition-colors"><X size={32}/></button>
           </div>
           
           <div className="flex-1 overflow-y-auto space-y-6 pb-40">
              <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Name des Plans" className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-2xl font-black italic uppercase outline-none focus:border-lime-400" />
              
              {editExercises.map((ex, idx) => (
                <div key={ex.id} className="bg-white/5 rounded-[35px] p-6 border border-white/5 space-y-4">
                   <div className="flex gap-3">
                      <input type="text" placeholder="Übung Name" value={ex.name} onChange={(e) => { const d = [...editExercises]; d[idx].name = e.target.value; setEditExercises(d); }} className="flex-1 bg-white/10 border-none rounded-2xl p-4 font-bold outline-none" />
                      <button onClick={() => setEditExercises(editExercises.filter(i => i.id !== ex.id))} className="w-12 h-12 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center active:bg-red-500/20"><Trash2 size={20}/></button>
                   </div>
                   
                   {/* Modus Auswahl */}
                   <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10">
                      {[
                        { id: 'weight', icon: Weight, label: 'kg' },
                        { id: 'bw', icon: User, label: 'BW' },
                        { id: 'seconds', icon: TimerIcon, label: 'Sek' }
                      ].map(m => (
                        <button 
                          key={m.id} 
                          onClick={() => { const d = [...editExercises]; d[idx].mode = m.id; setEditExercises(d); }}
                          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all ${ex.mode === m.id ? 'bg-lime-400 text-black' : 'text-white/30'}`}
                        >
                          <m.icon size={16} />
                          <span className="text-[10px] font-black uppercase">{m.label}</span>
                        </button>
                      ))}
                   </div>

                   <div className="flex items-center justify-between px-2">
                      <span className="text-[10px] font-black uppercase text-white/30">Sätze</span>
                      <div className="flex items-center gap-4">
                        <button onClick={() => { const d = [...editExercises]; d[idx].sets = Math.max(1, ex.sets - 1); setEditExercises(d); }} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center"><Minus size={16}/></button>
                        <span className="font-black italic text-xl">{ex.sets}</span>
                        <button onClick={() => { const d = [...editExercises]; d[idx].sets = ex.sets + 1; setEditExercises(d); }} className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center"><Plus size={16}/></button>
                      </div>
                   </div>
                </div>
              ))}
              
              <button onClick={() => setEditExercises([...editExercises, { id: Date.now(), name: '', sets: 3, mode: 'weight' }])} className="w-full py-6 border-2 border-dashed border-white/10 rounded-[35px] text-[11px] font-black text-white/30 uppercase">+ Übung hinzufügen</button>
           </div>
           <div className="absolute bottom-12 left-6 right-6">
              <button onClick={saveWorkout} className="w-full py-7 bg-lime-400 text-black font-black rounded-[35px] text-2xl uppercase italic shadow-2xl active:scale-95 transition-transform">Speichern</button>
           </div>
        </div>
      )}

      {/* --- NAVIGATION --- */}
      {!activeWorkout && (
        <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[94%] max-w-sm z-50">
          <div className="bg-[#1a1f1a]/98 backdrop-blur-3xl border border-white/10 rounded-[48px] p-2 flex justify-between items-center shadow-2xl">
            {[
              { id: 'home', icon: LayoutDashboard },
              { id: 'workouts', icon: Dumbbell },
              { id: 'calendar', icon: CalendarIcon },
              { id: 'stats', icon: Activity }
            ].map((item) => (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className={`flex items-center justify-center transition-all duration-300 relative ${activeTab === item.id ? 'flex-1 px-6' : 'w-16'}`} style={{ height: '70px' }}>
                  <div className={`absolute inset-0 bg-lime-400 rounded-[38px] transition-all duration-500 ${activeTab === item.id ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} />
                  <item.icon size={28} className={`relative z-10 ${activeTab === item.id ? 'text-black' : 'text-white/30'}`} />
                  {activeTab === item.id && <span className="relative z-10 text-black font-black text-[12px] uppercase ml-3 italic">{item.id}</span>}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
};

export default App;