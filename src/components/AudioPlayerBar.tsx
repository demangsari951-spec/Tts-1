import React, { useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Download,
  Repeat,
  Sparkles,
  Music,
} from 'lucide-react';
import { WaveformVisualizer } from './WaveformVisualizer';
import { formatTime, downloadWav } from '../utils/audio';

interface AudioPlayerBarProps {
  audioUrl: string | null;
  title: string;
  subtitle?: string;
  isPlaying: boolean;
  onPlayPause: () => void;
  onEnded: () => void;
}

export const AudioPlayerBar: React.FC<AudioPlayerBarProps> = ({
  audioUrl,
  title,
  subtitle,
  isPlaying,
  onPlayPause,
  onEnded,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = React.useState<number>(0);
  const [duration, setDuration] = React.useState<number>(0);
  const [volume, setVolume] = React.useState<number>(1);
  const [isMuted, setIsMuted] = React.useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = React.useState<number>(1);
  const [isLooping, setIsLooping] = React.useState<boolean>(false);

  // Sync isPlaying state with audio element
  useEffect(() => {
    if (!audioRef.current || !audioUrl) return;

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn('Audio play error:', err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, audioUrl]);

  // Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    const handleEnd = () => {
      if (!isLooping) {
        onEnded();
      }
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnd);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnd);
    };
  }, [onEnded, isLooping]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.volume = volume > 0 ? volume : 0.8;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const cycleSpeed = () => {
    const rates = [0.75, 1, 1.25, 1.5, 2];
    const nextIndex = (rates.indexOf(playbackRate) + 1) % rates.length;
    const nextRate = rates[nextIndex];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const restartAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      if (!isPlaying) onPlayPause();
    }
  };

  if (!audioUrl) {
    return (
      <div className="w-full bg-slate-900/40 border-t border-slate-800/80 px-6 py-4 flex items-center justify-between text-slate-500 text-xs">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-slate-600" />
          <span>Pemutar audio siap. Masukkan teks dan klik "Hasilkan Suara" untuk mulai mendengarkan.</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/60 text-slate-400 font-mono text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Studio Siap
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-900/95 border-t border-indigo-500/30 px-4 md:px-8 py-3.5 shadow-2xl backdrop-blur-md sticky bottom-0 z-40">
      <audio
        ref={audioRef}
        src={audioUrl}
        loop={isLooping}
        preload="auto"
      />

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Track Info */}
        <div className="flex items-center gap-3 min-w-[200px] max-w-xs w-full md:w-auto">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 shrink-0">
            <Volume2 className="w-5 h-5" />
          </div>
          <div className="truncate">
            <h4 className="text-sm font-semibold text-white truncate">{title || 'Audio Text-to-Speech'}</h4>
            <p className="text-xs text-slate-400 truncate">{subtitle || 'Format WAV 24kHz Mono'}</p>
          </div>
        </div>

        {/* Center: Controls & Scrubber & Visualizer */}
        <div className="flex-1 flex flex-col items-center gap-2 max-w-2xl w-full">
          <div className="flex items-center gap-4">
            <button
              onClick={restartAudio}
              title="Ulangi dari Awal"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={onPlayPause}
              className="w-11 h-11 rounded-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30 transition-all"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            <button
              onClick={() => setIsLooping(!isLooping)}
              title={isLooping ? 'Putar Ulang Aktif' : 'Putar Sekali'}
              className={`p-1.5 rounded-lg transition-colors ${
                isLooping ? 'text-indigo-400 bg-indigo-500/20' : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Repeat className="w-4 h-4" />
            </button>
          </div>

          <div className="w-full flex items-center gap-3">
            <span className="text-[11px] font-mono text-slate-400 w-10 text-right">
              {formatTime(currentTime)}
            </span>

            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                min={0}
                max={duration || 100}
                step={0.05}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
              />
            </div>

            <span className="text-[11px] font-mono text-slate-400 w-10">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Right: Rate, Volume & Download */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <button
            onClick={cycleSpeed}
            title="Ubah Kecepatan Putar"
            className="px-2.5 py-1 text-xs font-mono font-medium rounded-lg bg-slate-800/80 hover:bg-slate-800 text-indigo-300 border border-slate-700/80 transition-colors"
          >
            {playbackRate}x
          </button>

          <div className="flex items-center gap-1.5 text-slate-400">
            <button onClick={toggleMute} className="p-1.5 hover:text-white transition-colors">
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4 text-red-400" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-16 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <button
            onClick={() => downloadWav(audioUrl, `suara-tts-${Date.now().toString().slice(-4)}`)}
            title="Unduh File Audio WAV"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-indigo-200 hover:text-white rounded-lg text-xs font-medium border border-slate-700 transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Unduh WAV</span>
          </button>
        </div>
      </div>
    </div>
  );
};
