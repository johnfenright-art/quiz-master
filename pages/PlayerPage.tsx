
import React, { useState, useEffect } from 'react';
import { GameSession, Player } from '../types';
import { syncService } from '../services/syncService';

const PlayerPage: React.FC = () => {
  const [pin, setPin] = useState('');
  const [name, setName] = useState('');
  const [session, setSession] = useState<GameSession | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [error, setError] = useState('');

  // Handle re-syncing player state from global session
  useEffect(() => {
    if (session && player) {
      const updatedPlayer = session.players[player.id];
      if (updatedPlayer) setPlayer(updatedPlayer);
    }
  }, [session]);

  const handleJoin = () => {
    if (!pin || !name) {
      setError('Please enter both PIN and Name.');
      return;
    }
    const targetSession = syncService.getLocalState(pin);
    if (!targetSession) {
      setError('Session not found. Double check the PIN.');
      return;
    }
    if (targetSession.status !== 'lobby') {
      setError('Game already in progress.');
      return;
    }

    const playerId = `p-${Math.random().toString(36).substr(2, 9)}`;
    const newPlayer: Player = {
      id: playerId,
      name: name,
      score: 0,
      totalTimeMs: 0,
      answers: {}
    };

    const updatedSession = { ...targetSession };
    updatedSession.players[playerId] = newPlayer;
    
    setPlayer(newPlayer);
    setSession(updatedSession);
    syncService.updateState(updatedSession);
    syncService.subscribe(pin, (s) => {
      setSession(s);
      // Reset selection when question changes
      if (s.status === 'reveal') {
        // keep selectedIdx for reveal screen
      } else if (s.status === 'question') {
        // If question index changed, reset selectedIdx locally
      }
    });
    setError('');
  };

  const submitAnswer = (idx: number) => {
    if (!session || !player || session.status !== 'question' || player.answers[session.currentQuestionIndex]) return;

    const currentQ = session.questions[session.currentQuestionIndex];
    const isCorrect = currentQ.correctIndex === idx;
    const answeredAt = Date.now();
    const timeSpent = (answeredAt - (session.questionEndsAt! - currentQ.timeLimit * 1000));
    const totalTime = currentQ.timeLimit * 1000;
    
    // Scoring: 1000 base. Subtract penalty up to 500 based on time.
    let points = 0;
    if (isCorrect) {
      const penalty = Math.min(500, (timeSpent / totalTime) * 500);
      points = Math.round(1000 - penalty);
    }

    const updatedSession = { ...session };
    updatedSession.players[player.id].answers[session.currentQuestionIndex] = {
      choiceIndex: idx,
      answeredAt,
      isCorrect,
      points
    };
    updatedSession.players[player.id].score += points;
    updatedSession.players[player.id].totalTimeMs += timeSpent;

    setSelectedIdx(idx);
    syncService.updateState(updatedSession);
  };

  // 1. Join Screen
  if (!player || !session) {
    return (
      <div className="max-w-md mx-auto mt-12 animate-slide">
        <div className="bg-white p-8 rounded-3xl shadow-xl border-t-8 border-green-500 text-center">
          <h1 className="text-3xl font-black mb-6 uppercase tracking-tight">Join Quiz</h1>
          <div className="space-y-4">
            <input 
              type="text" 
              placeholder="Game PIN" 
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-center text-2xl font-black outline-none focus:border-green-500"
            />
            <input 
              type="text" 
              placeholder="Nickname" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-center text-xl font-bold outline-none focus:border-green-500"
            />
            {error && <p className="text-red-500 font-bold text-sm">{error}</p>}
            <button 
              onClick={handleJoin}
              className="w-full bg-green-500 text-white py-5 rounded-2xl font-black text-xl hover:bg-green-600 transition-all shadow-lg uppercase tracking-widest"
            >
              Enter
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Waiting Room
  if (session.status === 'lobby') {
    return (
      <div className="max-w-md mx-auto mt-12 text-center animate-slide">
        <div className="bg-white p-12 rounded-3xl shadow-xl border-t-8 border-blue-500">
          <div className="mb-6 animate-bounce">
            <i className="fas fa-spinner fa-spin text-5xl text-blue-500"></i>
          </div>
          <h2 className="text-2xl font-black mb-2">You're In!</h2>
          <p className="text-gray-500">See your name on screen?</p>
          <div className="mt-8 bg-blue-50 p-4 rounded-2xl font-black text-blue-500 text-2xl">
            {player.name}
          </div>
        </div>
      </div>
    );
  }

  // 3. Question Screen
  const currentQ = session.questions[session.currentQuestionIndex];
  const playerAnswer = player.answers[session.currentQuestionIndex];

  if (session.status === 'question') {
    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-slide">
        <div className="bg-white p-6 rounded-3xl shadow-xl flex justify-between items-center border-b-8 border-purple-wayfair">
          <span className="font-black text-purple-wayfair uppercase tracking-widest">Question {session.currentQuestionIndex + 1}</span>
          <span className="font-bold bg-gray-100 px-4 py-1 rounded-full">{player.score} pts</span>
        </div>

        {playerAnswer ? (
          <div className="bg-white p-12 rounded-3xl shadow-xl text-center border-t-8 border-gray-200">
            <i className="fas fa-check-circle text-6xl text-blue-400 mb-6"></i>
            <h2 className="text-3xl font-black mb-2">Answer Received!</h2>
            <p className="text-gray-500 text-lg">Wait for others to finish...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {currentQ.options.map((opt, i) => (
               <button 
                 key={i}
                 onClick={() => submitAnswer(i)}
                 className={`p-10 text-white font-black text-2xl rounded-3xl shadow-xl hover:scale-[1.02] transition-transform flex items-center justify-center text-center
                   ${i === 0 ? 'bg-red-500' : i === 1 ? 'bg-blue-500' : i === 2 ? 'bg-yellow-500' : 'bg-green-500'}`}
               >
                 {opt}
               </button>
             ))}
          </div>
        )}
      </div>
    );
  }

  // 4. Reveal Screen
  if (session.status === 'reveal') {
    const isCorrect = playerAnswer?.isCorrect;
    return (
      <div className="max-w-md mx-auto mt-12 animate-slide">
        <div className={`p-12 rounded-3xl shadow-xl text-center border-b-8 ${isCorrect ? 'bg-green-500 border-green-700' : 'bg-red-500 border-red-700'} text-white`}>
          <i className={`fas ${isCorrect ? 'fa-check-circle' : 'fa-times-circle'} text-7xl mb-6`}></i>
          <h2 className="text-4xl font-black mb-2">{isCorrect ? 'CORRECT!' : 'WRONG'}</h2>
          <p className="text-xl font-bold opacity-80 mb-8">
            {isCorrect ? `+${playerAnswer.points} points!` : 'Don\'t give up!'}
          </p>
          <div className="bg-white/20 p-4 rounded-2xl">
            <p className="uppercase text-xs font-black tracking-widest">Your Current Score</p>
            <p className="text-3xl font-black">{player.score}</p>
          </div>
        </div>
      </div>
    );
  }

  // 5. Final Screen
  if (session.status === 'ended') {
    // Fixed type inference for sortedPlayers by explicitly casting Object.values to Player[]
    const sortedPlayers = (Object.values(session.players) as Player[]).sort((a, b) => b.score - a.score);
    const rank = sortedPlayers.findIndex(p => p.id === player.id) + 1;
    
    return (
      <div className="max-w-md mx-auto mt-12 animate-slide text-center space-y-6">
        <div className="bg-white p-12 rounded-3xl shadow-2xl border-t-8 border-yellow-400">
          <i className="fas fa-award text-7xl text-yellow-400 mb-4"></i>
          <h2 className="text-2xl font-black uppercase text-gray-500 tracking-widest">Final Rank</h2>
          <p className="text-7xl font-black text-purple-wayfair mb-4">#{rank}</p>
          <div className="bg-gray-50 p-6 rounded-2xl">
            <p className="text-xl font-bold text-gray-600">Total Score</p>
            <p className="text-4xl font-black text-purple-wayfair">{player.score}</p>
          </div>
        </div>
        <button 
          onClick={() => window.location.reload()}
          className="w-full bg-purple-wayfair text-white py-4 rounded-2xl font-black text-xl hover:bg-purple-700 shadow-lg"
        >
          Exit Game
        </button>
      </div>
    );
  }

  return null;
};

export default PlayerPage;
