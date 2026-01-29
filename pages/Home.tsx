
import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto text-center py-12">
      <h1 className="text-5xl md:text-6xl font-black text-gray-900 mb-6 tracking-tight">
        Make Learning <span className="text-purple-wayfair">Awesome</span>
      </h1>
      <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
        Run live interactive quizzes in seconds. No server required. 
        Works perfectly on GitHub Pages or locally.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-xl border-b-8 border-purple-wayfair hover:scale-[1.02] transition-transform flex flex-col items-center">
          <div className="w-20 h-20 bg-purple-100 text-purple-wayfair rounded-full flex items-center justify-center text-3xl mb-6">
            <i className="fas fa-chalkboard-teacher"></i>
          </div>
          <h2 className="text-2xl font-bold mb-4">I'm a Trainer</h2>
          <p className="text-gray-600 mb-8">Create your 10-question quiz, share the PIN, and lead the classroom.</p>
          <Link to="/trainer" className="w-full bg-purple-wayfair text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-purple-700 transition-all uppercase tracking-widest">
            Create Session
          </Link>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-xl border-b-8 border-green-500 hover:scale-[1.02] transition-transform flex flex-col items-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mb-6">
            <i className="fas fa-user-graduate"></i>
          </div>
          <h2 className="text-2xl font-bold mb-4">I'm a Learner</h2>
          <p className="text-gray-600 mb-8">Enter the Game PIN provided by your teacher and show what you know!</p>
          <Link to="/play" className="w-full bg-green-500 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-green-600 transition-all uppercase tracking-widest">
            Join Quiz
          </Link>
        </div>
      </div>

      <div className="mt-20 p-6 bg-purple-50 rounded-2xl border border-purple-200">
        <h3 className="font-bold text-purple-wayfair mb-2">How it works (No-Backend Sync)</h3>
        <p className="text-sm text-gray-600">
          This app uses <strong>localStorage</strong> and <strong>BroadcastChannel</strong> to sync state across browser tabs 
          on the same device by default. For multi-device use, simply provide your <strong>Firebase config</strong> in <code>constants.ts</code> 
          and deploy to GitHub Pages!
        </p>
      </div>
    </div>
  );
};

export default Home;
