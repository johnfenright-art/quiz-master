
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import TrainerPage from './pages/TrainerPage';
import PlayerPage from './pages/PlayerPage';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        {/* Navigation Bar */}
        <nav className="bg-purple-wayfair text-white shadow-lg p-4">
          <div className="container mx-auto flex justify-between items-center">
            <Link to="/" className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <i className="fas fa-bolt"></i>
              <span>QuizMaster <span className="font-light">Live</span></span>
            </Link>
            <div className="space-x-4 flex items-center">
              <Link to="/trainer" className="hover:text-purple-200 transition-colors">Trainer</Link>
              <Link to="/play" className="bg-white text-purple-wayfair px-4 py-1 rounded-full font-bold hover:bg-purple-100 transition-colors">Join Game</Link>
            </div>
          </div>
        </nav>

        {/* Content Area */}
        <main className="flex-grow container mx-auto p-4 md:p-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/trainer" element={<TrainerPage />} />
            <Route path="/play" element={<PlayerPage />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-100 p-8 border-t border-gray-200 mt-auto">
          <div className="container mx-auto text-center text-gray-600">
            <p className="font-medium">QuizMaster Live &copy; 2024</p>
            <p className="text-sm mt-1">Lightweight Kahoot-style quiz for classroom engagement.</p>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
};

export default App;
