
import React, { useState, useEffect } from 'react';
// Added Player to imports to support type assertions
import { GameSession, Question, GameStatus, Player } from '../types';
import { INITIAL_QUESTIONS, createEmptySession } from '../constants';
import { syncService } from '../services/syncService';

const TrainerPage: React.FC = () => {
  const [session, setSession] = useState<GameSession | null>(null);
  const [editingQuestions, setEditingQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [pinInput, setPinInput] = useState('');
  const [hostKeyInput, setHostKeyInput] = useState('');
  const [error, setError] = useState('');

  // Auto-generate a PIN for new sessions
  useEffect(() => {
    if (!pinInput) {
      setPinInput(Math.floor(100000 + Math.random() * 900000).toString());
    }
  }, [pinInput]);

  useEffect(() => {
    if (session?.pin) {
      syncService.subscribe(session.pin, (newState) => {
        setSession(newState);
      });
    }
  }, [session?.pin]);

  const validateQuestions = () => {
    for (let q of editingQuestions) {
      if (!q.text.trim()) return false;
      if (q.options.some(o => !o.trim())) return false;
    }
    return true;
  };

  const handleCreateSession = () => {
    if (!validateQuestions()) {
      setError('All 10 questions and 4 options must be filled out.');
      return;
    }
    if (!hostKeyInput.trim()) {
      setError('Please set a Host Key to protect this session.');
      return;
    }

    const newSession = createEmptySession(pinInput, hostKeyInput);
    newSession.questions = editingQuestions;
    setSession(newSession);
    syncService.updateState(newSession);
    setError('');
  };

  const handleUpdateStatus = (status: GameStatus, indexOffset = 0) => {
    if (!session) return;
    const nextIndex = session.currentQuestionIndex + indexOffset;
    const timeLimit = session.questions[nextIndex]?.timeLimit || 20;

    const updated: GameSession = {
      ...session,
      status,
      currentQuestionIndex: nextIndex,
      questionEndsAt: status === 'question' ? Date.now() + timeLimit * 1000 : null,
      startedAt: session.startedAt || Date.now()
    };
    setSession(updated);
    syncService.updateState(updated);
  };

  const resetSession = () => {
    if (session) syncService.clearSession(session.pin);
    setSession(null);
  };

  if (!session) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-slide">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
          <h1 className="text-3xl font-black mb-6">Create New Quiz Session</h1>
          
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Game PIN</label>
              <input 
                type="text" 
                value={pinInput} 
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-xl font-bold focus:border-purple-wayfair outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Host Passcode</label>
              <input 
                type="password" 
                placeholder="Required for control"
                value={hostKeyInput} 
                onChange={(e) => setHostKeyInput(e.target.value)}
                className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-2xl text-xl font-bold focus:border-purple-wayfair outline-none"
              />
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold border-b-2 pb-2">Questions (Exactly 10)</h2>
            {editingQuestions.map((q, qIdx) => (
              <div key={q.id} className="p-6 bg-gray-50 rounded-2xl border border-gray-200 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="bg-purple-wayfair text-white w-8 h-8 flex items-center justify-center rounded-full font-bold">
                    {qIdx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-500 uppercase">Time (s):</span>
                    <input 
                      type="number" 
                      value={q.timeLimit} 
                      onChange={(e) => {
                        const newQs = [...editingQuestions];
                        newQs[qIdx].timeLimit = parseInt(e.target.value) || 20;
                        setEditingQuestions(newQs);
                      }}
                      className="w-16 p-1 border rounded text-center font-bold"
                    />
                  </div>
                </div>
                <input 
                  type="text" 
                  placeholder="Question text..." 
                  value={q.text}
                  onChange={(e) => {
                    const newQs = [...editingQuestions];
                    newQs[qIdx].text = e.target.value;
                    setEditingQuestions(newQs);
                  }}
                  className="w-full p-3 border-2 border-gray-100 rounded-xl focus:border-purple-wayfair outline-none"
                />
                <div className="grid grid-cols-2 gap-4">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input 
                        type="radio" 
                        name={`correct-${qIdx}`} 
                        checked={q.correctIndex === optIdx}
                        onChange={() => {
                          const newQs = [...editingQuestions];
                          newQs[qIdx].correctIndex = optIdx;
                          setEditingQuestions(newQs);
                        }}
                      />
                      <input 
                        type="text" 
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)}`} 
                        value={opt}
                        onChange={(e) => {
                          const newQs = [...editingQuestions];
                          newQs[qIdx].options[optIdx] = e.target.value;
                          setEditingQuestions(newQs);
                        }}
                        className="w-full p-2 text-sm border-2 border-gray-100 rounded-lg"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {error && <p className="mt-6 text-red-500 font-bold bg-red-50 p-4 rounded-xl text-center border border-red-200">{error}</p>}

          <button 
            onClick={handleCreateSession}
            className="w-full mt-12 bg-purple-wayfair text-white py-6 rounded-3xl font-black text-2xl shadow-xl hover:bg-purple-700 transition-all uppercase tracking-widest"
          >
            Launch Quiz
          </button>
        </div>
      </div>
    );
  }

  // Dashboard View
  // Fixed type inference for playersArray by casting to Player[]
  const playersArray = (Object.values(session.players) as Player[]).sort((a, b) => b.score - a.score);
  const currentQuestion = session.questions[session.currentQuestionIndex];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-slide">
      <div className="bg-white p-6 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-gray-500 font-bold uppercase text-xs tracking-widest">Session PIN</h2>
          <span className="text-4xl font-black text-purple-wayfair tracking-tighter">{session.pin}</span>
        </div>
        <div className="text-center">
          <h2 className="text-gray-500 font-bold uppercase text-xs tracking-widest">Status</h2>
          <span className={`text-xl font-bold uppercase ${session.status === 'lobby' ? 'text-blue-500' : 'text-green-500'}`}>
            {session.status}
          </span>
        </div>
        <div className="flex gap-2">
           <button onClick={resetSession} className="bg-red-50 text-red-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-100">
             End Session
           </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {session.status === 'lobby' && (
            <div className="bg-white p-8 rounded-3xl shadow-xl min-h-[400px] flex flex-col items-center justify-center border-t-8 border-blue-500">
              <i className="fas fa-users text-6xl text-blue-100 mb-6"></i>
              <h3 className="text-3xl font-black mb-2">Waiting for Players...</h3>
              <p className="text-gray-500 text-lg mb-8">{playersArray.length} joined</p>
              <button 
                onClick={() => handleUpdateStatus('question', 1)}
                className="bg-green-500 text-white px-12 py-4 rounded-2xl font-black text-xl hover:bg-green-600 shadow-lg"
              >
                START GAME
              </button>
            </div>
          )}

          {session.status === 'question' && currentQuestion && (
            <div className="bg-white p-8 rounded-3xl shadow-xl border-t-8 border-purple-wayfair space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-sm font-black text-purple-wayfair uppercase">Question {session.currentQuestionIndex + 1} of 10</span>
                <span className="bg-purple-100 text-purple-wayfair px-4 py-1 rounded-full text-sm font-bold">Live</span>
              </div>
              <h3 className="text-3xl font-bold">{currentQuestion.text}</h3>
              <div className="grid grid-cols-2 gap-4">
                {currentQuestion.options.map((opt, i) => {
                  // Fixed type inference by casting to Player[] to access answers property
                  const responses = (Object.values(session.players) as Player[]).filter(p => p.answers[session.currentQuestionIndex]?.choiceIndex === i).length;
                  return (
                    <div key={i} className="p-6 border-2 border-gray-100 rounded-3xl flex justify-between items-center">
                      <span className="font-bold">{opt}</span>
                      <span className="bg-gray-100 px-3 py-1 rounded-lg font-black">{responses}</span>
                    </div>
                  );
                })}
              </div>
              <button 
                onClick={() => handleUpdateStatus('reveal')}
                className="w-full bg-purple-wayfair text-white py-4 rounded-2xl font-bold hover:bg-purple-700"
              >
                End Question Now
              </button>
            </div>
          )}

          {session.status === 'reveal' && currentQuestion && (
            <div className="bg-white p-8 rounded-3xl shadow-xl border-t-8 border-green-500 space-y-6">
              <h3 className="text-3xl font-bold">Answer Revealed</h3>
              <div className="grid grid-cols-2 gap-4">
                {currentQuestion.options.map((opt, i) => (
                  <div key={i} className={`p-6 border-2 rounded-3xl flex justify-between items-center ${i === currentQuestion.correctIndex ? 'border-green-500 bg-green-50' : 'border-gray-100 grayscale opacity-50'}`}>
                    <span className="font-bold">{opt}</span>
                    {i === currentQuestion.correctIndex && <i className="fas fa-check-circle text-green-500"></i>}
                  </div>
                ))}
              </div>
              <button 
                onClick={() => {
                  if (session.currentQuestionIndex < 9) {
                    handleUpdateStatus('question', 1);
                  } else {
                    handleUpdateStatus('ended');
                  }
                }}
                className="w-full bg-blue-500 text-white py-4 rounded-2xl font-bold hover:bg-blue-600"
              >
                {session.currentQuestionIndex < 9 ? 'Next Question' : 'View Final Results'}
              </button>
            </div>
          )}

          {session.status === 'ended' && (
             <div className="bg-white p-8 rounded-3xl shadow-xl text-center space-y-6 border-t-8 border-yellow-400">
               <i className="fas fa-trophy text-7xl text-yellow-400"></i>
               <h3 className="text-4xl font-black">Final Leaderboard</h3>
               <div className="space-y-4 text-left max-w-md mx-auto">
                 {playersArray.slice(0, 5).map((p, idx) => (
                   <div key={p.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                     <span className="font-bold text-lg">{idx + 1}. {p.name}</span>
                     <span className="font-black text-purple-wayfair">{p.score} pts</span>
                   </div>
                 ))}
               </div>
               <button onClick={resetSession} className="text-gray-500 underline font-bold mt-8">Close Session</button>
             </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-xl h-fit sticky top-6">
           <h3 className="text-lg font-black mb-4 uppercase text-gray-400 tracking-widest">Players ({playersArray.length})</h3>
           <div className="space-y-3">
             {playersArray.length === 0 && <p className="text-sm text-gray-400 italic">No players joined yet...</p>}
             {playersArray.map((p, idx) => (
               <div key={p.id} className="flex justify-between items-center text-sm p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                 <span className="font-bold truncate max-w-[120px]">{p.name}</span>
                 <span className="font-black text-purple-wayfair">{p.score}</span>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default TrainerPage;
