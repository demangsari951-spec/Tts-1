import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  Play,
  Pause,
  Square,
  RotateCcw,
  Sliders,
  Volume2,
  Globe,
  Check,
  Copy,
  Info,
} from 'lucide-react';

interface WebSpeechStudioProps {
  activeText: string;
  onChangeText: (text: string) => void;
}

export const WebSpeechStudio: React.FC<WebSpeechStudioProps> = ({
  activeText,
  onChangeText,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [rate, setRate] = useState<number>(1);
  const [pitch, setPitch] = useState<number>(1);
  const [volume, setVolume] = useState<number>(1);

  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [highlightCharIndex, setHighlightCharIndex] = useState<number>(-1);
  const [highlightLength, setHighlightLength] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Load available system voices
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const updateVoices = () => {
      const available = window.speechSynthesis.getVoices();
      setVoices(available);

      if (available.length > 0 && !selectedVoiceURI) {
        // Look for Indonesian voice first, otherwise default
        const idVoice = available.find((v) => v.lang.toLowerCase().includes('id'));
        if (idVoice) {
          setSelectedVoiceURI(idVoice.voiceURI);
        } else {
          setSelectedVoiceURI(available[0].voiceURI);
        }
      }
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSpeak = () => {
    if (!('speechSynthesis' in window) || !activeText.trim()) return;

    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    setHighlightCharIndex(-1);

    const utterance = new SpeechSynthesisUtterance(activeText);
    const chosenVoice = voices.find((v) => v.voiceURI === selectedVoiceURI);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    utterance.onboundary = (e) => {
      if (e.name === 'word' || typeof e.charIndex === 'number') {
        setHighlightCharIndex(e.charIndex);
        setHighlightLength(e.charLength || 5);
      }
    };

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      setHighlightCharIndex(-1);
    };

    utterance.onerror = (err) => {
      console.warn('Speech error:', err);
      setIsSpeaking(false);
      setIsPaused(false);
      setHighlightCharIndex(-1);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleResume = () => {
    if (!('speechSynthesis' in window)) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  const handleStop = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    setHighlightCharIndex(-1);
  };

  const handleCopy = () => {
    if (!activeText) return;
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render text with word highlight
  const renderHighlightedText = () => {
    if (!isSpeaking || highlightCharIndex < 0) {
      return null;
    }

    const before = activeText.substring(0, highlightCharIndex);
    const activeWord = activeText.substring(highlightCharIndex, highlightCharIndex + (highlightLength || 4));
    const after = activeText.substring(highlightCharIndex + (highlightLength || 4));

    return (
      <div className="p-4 rounded-xl bg-slate-950/90 border border-indigo-500/40 text-sm text-slate-300 leading-relaxed font-sans mt-2">
        <div className="text-[11px] font-semibold uppercase text-indigo-400 mb-1 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Penyorotan Kata Real-Time:
        </div>
        <span>{before}</span>
        <span className="bg-indigo-500 text-white font-bold px-1 py-0.5 rounded shadow-sm">
          {activeWord}
        </span>
        <span>{after}</span>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Input & Live Highlight */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
              <h2 className="text-sm font-semibold text-white">Naskah Web Speech</h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!activeText}
                title="Salin Teks"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-30"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              {activeText && (
                <button
                  type="button"
                  onClick={() => {
                    handleStop();
                    onChangeText('');
                  }}
                  title="Bersihkan"
                  className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <textarea
            value={activeText}
            onChange={(e) => onChangeText(e.target.value)}
            placeholder="Masukkan teks untuk dibacakan secara instan melalui Web Speech API browser..."
            rows={8}
            className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 resize-y leading-relaxed transition-all"
          />

          {renderHighlightedText()}

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span>{activeText.length} karakter &bull; {activeText.trim() ? activeText.trim().split(/\s+/).length : 0} kata</span>
            <span className="text-[11px] text-sky-400 font-medium">Bekerja offline langsung di browser</span>
          </div>
        </div>
      </div>

      {/* Right Column: Voice & Speech Engine Parameters */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Controls Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-4 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-white">Parameter Web Speech</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">{voices.length} Suara Sistem</span>
          </div>

          {/* Voice Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              Pilih Suara Terpasang di Browser/OS:
            </label>
            <select
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang}) {v.default ? '★ Default' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Speed / Rate Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Kecepatan Bicara (Rate):</span>
              <span className="font-mono text-sky-300 font-semibold">{rate.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.1}
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0.5x Lambat</span>
              <span>1.0x Normal</span>
              <span>2.0x Cepat</span>
            </div>
          </div>

          {/* Pitch Slider */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Tinggi Nada (Pitch):</span>
              <span className="font-mono text-sky-300 font-semibold">{pitch.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.8}
              step={0.1}
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>Rendah / Bass</span>
              <span>Standar</span>
              <span>Tinggi / Sopran</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col gap-2">
            {!isSpeaking ? (
              <button
                type="button"
                onClick={handleSpeak}
                disabled={!activeText.trim()}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 active:scale-[0.99] text-white font-semibold text-sm shadow-xl shadow-sky-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Mulai Bacakan (Speak)</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                {isPaused ? (
                  <button
                    type="button"
                    onClick={handleResume}
                    className="flex-1 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Lanjutkan
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePause}
                    className="flex-1 py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                  >
                    <Pause className="w-4 h-4 fill-current" />
                    Jeda
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleStop}
                  className="py-3 px-4 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <Square className="w-4 h-4 fill-current" />
                  Hentikan
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
