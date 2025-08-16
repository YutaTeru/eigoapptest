
import React, { useState, useEffect, useRef } from 'react';
import { getAudioFiles } from './services/supabase';
import type { AudioFile } from './types';
import Header from './components/Header';
import AudioList from './components/AudioList';
import Player from './components/Player';
import { RefreshIcon } from './components/icons/RefreshIcon';
import TitleScreen from './components/TitleScreen';
import FileViewer from './components/FileViewer';
import { BackArrowIcon } from './components/icons/BackArrowIcon';

const App: React.FC = () => {
  const [view, setView] = useState<'title' | 'playlist' | 'files'>('title');
  const [audioFiles, setAudioFiles] = useState<AudioFile[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [loopStart, setLoopStart] = useState<number | null>(null);
  const [loopEnd, setLoopEnd] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);

  const fetchAudioFiles = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const files = await getAudioFiles();
      setAudioFiles(files);
    } catch (err) {
      setError('Failed to load audio files. Please check your Supabase configuration and bucket policies.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (view === 'playlist') {
        fetchAudioFiles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio && currentTrackIndex !== null) {
      audio.src = audioFiles[currentTrackIndex].publicURL;
      if (isPlaying) {
        audio.load();
        audio.play().catch(e => {
          console.error("Error auto-playing new track:", e);
          setIsPlaying(false);
        });
      }
    }
  }, [currentTrackIndex, audioFiles]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying && audio.src) {
      audio.play().catch(e => console.error("Error playing audio:", e));
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  const handlePlayPause = () => {
    if (currentTrackIndex === null && audioFiles.length > 0) {
      setCurrentTrackIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(prev => !prev);
    }
  };
  
  const handleTrackSelect = (index: number) => {
    setLoopStart(null);
    setLoopEnd(null);
    if (index === currentTrackIndex) {
      handlePlayPause();
    } else {
      setCurrentTrackIndex(index);
      setIsPlaying(true);
    }
  };
  
  const onLoadedMetadata = () => {
    if (audioRef.current) {
        setDuration(audioRef.current.duration);
    }
  };

  const onTimeUpdate = () => {
     if (audioRef.current) {
        const newTime = audioRef.current.currentTime;
        if (isPlaying && loopStart !== null && loopEnd !== null && newTime >= loopEnd) {
            audioRef.current.currentTime = loopStart;
            setCurrentTime(loopStart);
        } else {
            setCurrentTime(newTime);
        }
     }
  };

  const onTrackEnded = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (loopStart !== null && loopEnd !== null) return;

    if (currentTrackIndex !== null && currentTrackIndex < audioFiles.length - 1) {
      setCurrentTrackIndex(currentTrackIndex + 1);
    } else {
      setIsPlaying(false);
      audio.currentTime = 0;
      setCurrentTime(0);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
        audioRef.current.currentTime = Number(e.target.value);
        setCurrentTime(Number(e.target.value));
    }
  };
  
  const handleSeek = (seconds: number) => {
    if (audioRef.current) {
        const newTime = audioRef.current.currentTime + seconds;
        audioRef.current.currentTime = Math.max(0, Math.min(duration, newTime));
        setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleSetLoopStart = () => {
    if (!audioRef.current) return;
    const newStart = audioRef.current.currentTime;
    setLoopStart(newStart);
    if (loopEnd !== null && newStart >= loopEnd) {
      setLoopEnd(null);
    }
  };

  const handleSetLoopEnd = () => {
    if (!audioRef.current) return;
    const newEnd = audioRef.current.currentTime;
    if (loopStart !== null && newEnd > loopStart) {
      setLoopEnd(newEnd);
    }
  };

  const handleClearLoop = () => {
      setLoopStart(null);
      setLoopEnd(null);
  };

  const currentTrack = currentTrackIndex !== null ? audioFiles[currentTrackIndex] : null;
  const showInitialLoader = isLoading && audioFiles.length === 0;

  if (view === 'title') {
    return <TitleScreen onSelectPlaylist={() => setView('playlist')} onSelectFiles={() => setView('files')} />;
  }

  if (view === 'files') {
    return <FileViewer onBackToTitle={() => setView('title')} />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 flex flex-col">
        <audio
            ref={audioRef}
            onLoadedMetadata={onLoadedMetadata}
            onTimeUpdate={onTimeUpdate}
            onEnded={onTrackEnded}
            className="hidden"
        />

        {showInitialLoader && (
          <div className="flex-grow flex items-center justify-center">
            <div className="flex items-center gap-3">
              <svg className="animate-spin h-8 w-8 text-violet-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="to 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-lg text-slate-400">Loading Tracks...</span>
            </div>
          </div>
        )}
        {error && (
           <div className="flex-grow flex items-center justify-center">
            <div className="bg-red-900/50 border border-red-700 text-red-300 p-6 rounded-lg text-center">
              <h3 className="font-bold text-xl mb-2">An Error Occurred</h3>
              <p>{error}</p>
            </div>
          </div>
        )}
        {!showInitialLoader && !error && (
          <div className="flex-grow space-y-4 mb-40 md:mb-24">
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setView('title')} 
                    className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors"
                    aria-label="Back to Title Screen"
                  >
                      <BackArrowIcon className="w-6 h-6" />
                  </button>
                  <h2 className="text-2xl font-bold text-slate-100">Playlist</h2>
                </div>
                <button
                    onClick={() => fetchAudioFiles()}
                    disabled={isLoading}
                    className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Refresh playlist"
                >
                    <RefreshIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
            </div>
            <AudioList 
              files={audioFiles}
              currentTrackIndex={currentTrackIndex}
              isPlaying={isPlaying}
              onTrackSelect={handleTrackSelect}
            />
          </div>
        )}
      </main>
      
      {currentTrack && <Player 
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        duration={duration}
        currentTime={currentTime}
        loopStart={loopStart}
        loopEnd={loopEnd}
        onPlayPause={handlePlayPause}
        onProgressChange={handleProgressChange}
        onSeek={handleSeek}
        onSetLoopStart={handleSetLoopStart}
        onSetLoopEnd={handleSetLoopEnd}
        onClearLoop={handleClearLoop}
      />}
    </div>
  );
};

export default App;
