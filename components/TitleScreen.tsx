
import React from 'react';

interface TitleScreenProps {
  onSelectPlaylist: () => void;
  onSelectFiles: () => void;
}

const TitleScreen: React.FC<TitleScreenProps> = ({ onSelectPlaylist, onSelectFiles }) => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center justify-center p-4 text-center">
      <div className="w-24 h-24 bg-violet-500 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
        </svg>
      </div>
      <h1 className="text-4xl md:text-5xl font-bold text-slate-100 tracking-tight mb-2">
        Supabase Audio Player
      </h1>
      <p className="text-lg text-slate-400 mb-12 max-w-md">
        Your personal audio library, powered by the cloud.
      </p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-sm">
        <button
          onClick={onSelectPlaylist}
          className="bg-violet-500 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-opacity-75 transition-all duration-200 transform hover:scale-105"
        >
          音源
        </button>
        <button
          onClick={onSelectFiles}
          className="bg-slate-600 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75 transition-all duration-200 transform hover:scale-105"
        >
          ファイル
        </button>
      </div>
    </div>
  );
};

export default TitleScreen;
