import React, { useState } from 'react';
import {
  Sparkles,
  Volume2,
  Play,
  RotateCcw,
  Wand2,
  Copy,
  Check,
  Languages,
  Clock,
  Mic,
  Smile,
  Radio,
  BookOpen,
  Moon,
  Loader2,
  ChevronDown,
  Info,
  Sliders,
} from 'lucide-react';
import { GEMINI_VOICES, TONE_STYLES } from '../data/voices';
import { VoiceOption, ToneStyle } from '../types';
import { estimateDuration } from '../utils/audio';

interface SingleSpeakerStudioProps {
  onGenerateAudio: (text: string, voice: string, style: string) => Promise<void>;
  isLoading: boolean;
  activeText: string;
  onChangeText: (text: string) => void;
  selectedVoice: string;
  onSelectVoice: (voice: string) => void;
}

export const SingleSpeakerStudio: React.FC<SingleSpeakerStudioProps> = ({
  onGenerateAudio,
  isLoading,
  activeText,
  onChangeText,
  selectedVoice,
  onSelectVoice,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<string>('neutral');
  const [customStylePrompt, setCustomStylePrompt] = useState<string>('');
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [showEnhanceMenu, setShowEnhanceMenu] = useState<boolean>(false);
  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null);

  const charCount = activeText.length;
  const wordCount = activeText.trim() ? activeText.trim().split(/\s+/).length : 0;
  const estimatedSeconds = estimateDuration(activeText);

  const handleCopy = () => {
    if (!activeText) return;
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) onChangeText(clip);
    } catch (err) {
      console.warn('Clipboard read permission issue:', err);
    }
  };

  const handleEnhance = async (actionType: string) => {
    if (!activeText.trim()) return;
    setShowEnhanceMenu(false);
    setIsEnhancing(true);

    try {
      const res = await fetch('/api/tts/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: activeText, action: actionType }),
      });
      const data = await res.json();
      if (data.enhancedText) {
        onChangeText(data.enhancedText);
      }
    } catch (err) {
      console.error('Enhance text failed:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  // Preview browser voice for quick testing voice pitch/character
  const handleAuditionVoice = (voice: VoiceOption) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(voice.sampleText || 'Halo, ini uji coba suara.');
    utterance.lang = 'id-ID';
    if (voice.gender === 'female') {
      utterance.pitch = 1.15;
    } else {
      utterance.pitch = 0.9;
    }

    setPreviewingVoice(voice.id);
    utterance.onend = () => setPreviewingVoice(null);
    utterance.onerror = () => setPreviewingVoice(null);

    window.speechSynthesis.speak(utterance);
  };

  const handleSubmit = () => {
    if (!activeText.trim() || isLoading) return;

    let stylePrompt = '';
    const styleObj = TONE_STYLES.find((s) => s.id === selectedStyle);
    if (customStylePrompt.trim()) {
      stylePrompt = customStylePrompt.trim();
    } else if (styleObj && styleObj.id !== 'neutral') {
      stylePrompt = styleObj.prompt;
    }

    onGenerateAudio(activeText, selectedVoice, stylePrompt);
  };

  const getStyleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Smile':
        return <Smile className="w-4 h-4" />;
      case 'Sparkles':
        return <Sparkles className="w-4 h-4" />;
      case 'Moon':
        return <Moon className="w-4 h-4" />;
      case 'Radio':
        return <Radio className="w-4 h-4" />;
      case 'BookOpen':
        return <BookOpen className="w-4 h-4" />;
      case 'Mic':
        return <Mic className="w-4 h-4" />;
      default:
        return <Smile className="w-4 h-4" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Script & Text Area */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Editor Box */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          {/* Header of Editor */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <h2 className="text-sm font-semibold text-white">Naskah Teks</h2>
            </div>

            <div className="flex items-center gap-1.5 relative">
              {/* AI Script Optimizer Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowEnhanceMenu(!showEnhanceMenu)}
                  disabled={!activeText.trim() || isEnhancing}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-300 hover:text-indigo-200 border border-indigo-500/30 rounded-lg text-xs font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isEnhancing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5 text-indigo-400" />
                  )}
                  <span>AI Poles Teks</span>
                  <ChevronDown className="w-3 h-3 ml-0.5 opacity-60" />
                </button>

                {showEnhanceMenu && (
                  <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 py-1.5 backdrop-blur-md">
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Pilihan Optimasi Naskah
                    </div>
                    <button
                      onClick={() => handleEnhance('natural')}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-indigo-950/50 hover:text-indigo-300 flex items-center gap-2 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <div>
                        <div className="font-medium">Sempurnakan Intonasi & Jeda</div>
                        <div className="text-[10px] text-slate-400">Atur tanda baca untuk ritme alami</div>
                      </div>
                    </button>
                    <button
                      onClick={() => handleEnhance('news')}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-indigo-950/50 hover:text-indigo-300 flex items-center gap-2 transition-colors"
                    >
                      <Radio className="w-3.5 h-3.5 text-sky-400" />
                      <div>
                        <div className="font-medium">Gaya Berita Resmi</div>
                        <div className="text-[10px] text-slate-400">Struktur lugas ala presenter berita</div>
                      </div>
                    </button>
                    <button
                      onClick={() => handleEnhance('podcast')}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-indigo-950/50 hover:text-indigo-300 flex items-center gap-2 transition-colors"
                    >
                      <Mic className="w-3.5 h-3.5 text-emerald-400" />
                      <div>
                        <div className="font-medium">Gaya Host / Podcast</div>
                        <div className="text-[10px] text-slate-400">Bahasa hangat dan akrab didengar</div>
                      </div>
                    </button>
                    <button
                      onClick={() => handleEnhance('story')}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-indigo-950/50 hover:text-indigo-300 flex items-center gap-2 transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <div className="font-medium">Gaya Dongeng & Kisah</div>
                        <div className="text-[10px] text-slate-400">Penuh emosi dan imajinatif</div>
                      </div>
                    </button>
                    <button
                      onClick={() => handleEnhance('translate_id')}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-indigo-950/50 hover:text-indigo-300 flex items-center gap-2 transition-colors border-t border-slate-800"
                    >
                      <Languages className="w-3.5 h-3.5 text-purple-400" />
                      <div>
                        <div className="font-medium">Terjemahkan ke Bahasa Indonesia</div>
                        <div className="text-[10px] text-slate-400">Alih bahasa yang fasih</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handlePaste}
                title="Tempel dari Clipboard"
                className="px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-colors"
              >
                Tempel
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!activeText}
                title="Salin Naskah"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-30"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>

              {activeText && (
                <button
                  type="button"
                  onClick={() => onChangeText('')}
                  title="Bersihkan Teks"
                  className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Text Area */}
          <div className="relative">
            <textarea
              value={activeText}
              onChange={(e) => onChangeText(e.target.value)}
              placeholder="Ketik atau tempel teks naskah di sini (misal: pengumuman, warta berita, dongeng cerita, atau percakapan)..."
              rows={8}
              className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-y leading-relaxed transition-all"
            />
          </div>

          {/* Counters & Duration Estimate */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 pt-1">
            <div className="flex items-center gap-4">
              <span>{charCount} karakter</span>
              <span>&bull;</span>
              <span>{wordCount} kata</span>
            </div>

            <div className="flex items-center gap-1.5 text-indigo-300 font-mono text-[11px] bg-indigo-950/40 px-2.5 py-1 rounded-md border border-indigo-500/20">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>Estimasi durasi: ~{estimatedSeconds} detik</span>
            </div>
          </div>
        </div>

        {/* Tone & Emotion Selector */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-white">Intonasi &amp; Nada Emosi</h3>
            </div>
            <span className="text-xs text-slate-400">Gemini Expressive Prosody</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {TONE_STYLES.map((style) => {
              const isSelected = selectedStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => {
                    setSelectedStyle(style.id);
                    setCustomStylePrompt('');
                  }}
                  className={`p-3 rounded-xl text-left border transition-all flex flex-col gap-1 ${
                    isSelected
                      ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm shadow-indigo-500/20'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={isSelected ? 'text-indigo-400' : 'text-slate-400'}>
                      {getStyleIcon(style.iconName)}
                    </span>
                    <span className="text-xs font-semibold">{style.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 line-clamp-1">{style.description}</span>
                </button>
              );
            })}
          </div>

          {/* Custom style instruction input */}
          <div className="mt-1">
            <input
              type="text"
              placeholder="Atau masukkan instruksi gaya kustom (misal: 'Bicara berbisik santai seperti di perpustakaan')..."
              value={customStylePrompt}
              onChange={(e) => {
                setCustomStylePrompt(e.target.value);
                if (e.target.value) setSelectedStyle('custom');
              }}
              className="w-full px-3.5 py-2 bg-slate-950/70 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Right Column: Voice Selection & Action */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Voice Selection Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-4 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-white">Karakter Suara AI</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">6 Model Suara</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {GEMINI_VOICES.map((voice) => {
              const isSelected = selectedVoice === voice.id;
              const isAuditioning = previewingVoice === voice.id;

              return (
                <div
                  key={voice.id}
                  onClick={() => onSelectVoice(voice.id)}
                  className={`relative p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-indigo-950/50 to-slate-900 border-indigo-500 ring-1 ring-indigo-500/50 shadow-md shadow-indigo-500/10'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-950/80'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        voice.gender === 'female'
                          ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20'
                          : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                      }`}
                    >
                      {voice.name[0]}
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-white">{voice.name}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                            voice.gender === 'female'
                              ? 'bg-pink-950/60 text-pink-300 border border-pink-800/40'
                              : 'bg-sky-950/60 text-sky-300 border border-sky-800/40'
                          }`}
                        >
                          {voice.gender === 'female' ? 'Wanita' : 'Pria'}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-950/60 text-indigo-300 border border-indigo-800/40 font-medium">
                          {voice.tag}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-indigo-300/90">{voice.tone}</p>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {voice.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAuditionVoice(voice);
                      }}
                      title="Dengarkan Uji Coba Suara"
                      className={`p-2 rounded-lg border text-xs transition-colors ${
                        isAuditioning
                          ? 'bg-indigo-600 text-white border-indigo-500 animate-pulse'
                          : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>

                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Generate Button Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!activeText.trim() || isLoading}
            className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 hover:from-indigo-500 hover:to-sky-400 active:scale-[0.99] text-white font-semibold text-sm shadow-xl shadow-indigo-500/25 transition-all flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Memproses Suara AI Studio...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-indigo-200" />
                <span>Hasilkan Suara AI (Generate Speech)</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span className="flex items-center gap-1">
              <Info className="w-3 h-3 text-slate-400" />
              Format Output: WAV 24,000 Hz Studio
            </span>
            <span>Didukung Gemini TTS</span>
          </div>
        </div>
      </div>
    </div>
  );
};
