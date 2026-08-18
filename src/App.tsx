/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { SingleSpeakerStudio } from './components/SingleSpeakerStudio';
import { DialogueStudio } from './components/DialogueStudio';
import { WebSpeechStudio } from './components/WebSpeechStudio';
import { AudioPlayerBar } from './components/AudioPlayerBar';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PresetModal } from './components/PresetModal';
import { AppMode, HistoryItem, PresetSample } from './types';
import {
  getStoredHistory,
  saveHistoryItem,
  clearStoredHistory,
  deleteHistoryItem,
} from './utils/audio';
import { AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';

export default function App() {
  const [currentMode, setCurrentMode] = useState<AppMode>('ai_studio');
  const [activeText, setActiveText] = useState<string>(
    'Selamat datang di Aplikasi Text to Speech Studio. Anda dapat mengubah teks apa pun menjadi suara alami dengan intonasi emosi yang hidup, atau membuat percakapan dialog dengan dua pembicara berbeda!'
  );
  const [selectedVoice, setSelectedVoice] = useState<string>('Kore');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Audio Player State
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioTitle, setAudioTitle] = useState<string>('');
  const [audioSubtitle, setAudioSubtitle] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Drawers & Modals
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isPresetsOpen, setIsPresetsOpen] = useState<boolean>(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history on mount
  useEffect(() => {
    setHistory(getStoredHistory());
  }, []);

  const showSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  const showError = (msg: string) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(null), 5000);
  };

  // Generate Single Speaker Speech via Gemini 3.1 Flash TTS
  const handleGenerateSingleSpeaker = async (text: string, voice: string, style: string) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice,
          style,
          language: 'id',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Gagal menyintesis suara dari server.');
      }

      setAudioUrl(data.audioData);
      setAudioTitle(`Suara ${voice}`);
      setAudioSubtitle(style ? `Gaya: ${style}` : 'Intonasi Alami Gemini TTS');
      setIsPlaying(true);

      // Save to history
      const newItem: HistoryItem = {
        id: `item-${Date.now()}`,
        timestamp: Date.now(),
        text,
        voiceName: voice,
        mode: 'ai_studio',
        audioUrl: data.audioData,
        charCount: text.length,
        style,
      };
      const updatedHistory = saveHistoryItem(newItem);
      setHistory(updatedHistory);

      showSuccess('Suara berhasil dihasilkan dan siap diputar!');
    } catch (err: any) {
      console.error('Error generating single speaker TTS:', err);
      showError(err.message || 'Terjadi kesalahan saat memproses suara.');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate Multi-Speaker Dialogue Speech
  const handleGenerateDialogue = async (
    dialogue: string,
    speaker1Name: string,
    speaker1Voice: string,
    speaker2Name: string,
    speaker2Voice: string
  ) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/tts/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dialogue,
          speaker1Name,
          speaker1Voice,
          speaker2Name,
          speaker2Voice,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Gagal menyintesis dialog suara.');
      }

      setAudioUrl(data.audioData);
      setAudioTitle(`Dialog: ${speaker1Name} & ${speaker2Name}`);
      setAudioSubtitle(`Suara (${speaker1Voice} & ${speaker2Voice})`);
      setIsPlaying(true);

      // Save to history
      const newItem: HistoryItem = {
        id: `dialogue-${Date.now()}`,
        timestamp: Date.now(),
        text: dialogue,
        voiceName: `${speaker1Voice} + ${speaker2Voice}`,
        mode: 'dialogue',
        audioUrl: data.audioData,
        charCount: dialogue.length,
        speaker1: speaker1Name,
        speaker2: speaker2Name,
      };
      const updatedHistory = saveHistoryItem(newItem);
      setHistory(updatedHistory);

      showSuccess('Dialog multi-suara berhasil disintesis!');
    } catch (err: any) {
      console.error('Error generating dialogue TTS:', err);
      showError(err.message || 'Terjadi kesalahan saat memproses dialog.');
    } finally {
      setIsLoading(false);
    }
  };

  // Select Preset Script
  const handleSelectPreset = (preset: PresetSample) => {
    if (preset.category === 'dialog') {
      setCurrentMode('dialogue');
    }
    setActiveText(preset.text);
    if (preset.suggestedVoice) {
      setSelectedVoice(preset.suggestedVoice);
    }
    showSuccess(`Naskah "${preset.title}" berhasil dimuat!`);
  };

  // Play item from history
  const handlePlayHistoryItem = (item: HistoryItem) => {
    if (item.audioUrl) {
      setAudioUrl(item.audioUrl);
      setAudioTitle(item.mode === 'dialogue' ? `Dialog ${item.speaker1 || 'P1'} & ${item.speaker2 || 'P2'}` : `Suara ${item.voiceName}`);
      setAudioSubtitle(new Date(item.timestamp).toLocaleDateString());
      setIsPlaying(true);
      setIsHistoryOpen(false);
    } else {
      setActiveText(item.text);
      if (item.mode === 'dialogue') {
        setCurrentMode('dialogue');
      } else {
        setCurrentMode('ai_studio');
        setSelectedVoice(item.voiceName);
      }
      setIsHistoryOpen(false);
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleClearHistory = () => {
    clearStoredHistory();
    setHistory([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Top Navigation */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        onOpenPresets={() => setIsPresetsOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        historyCount={history.length}
      />

      {/* Notification Toast */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {errorMessage && (
          <div className="p-3.5 bg-red-950/90 border border-red-800 text-red-200 text-xs rounded-xl shadow-2xl flex items-start gap-2.5 backdrop-blur-md animate-in slide-in-from-top-2 pointer-events-auto">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}
        {successMessage && (
          <div className="p-3.5 bg-emerald-950/90 border border-emerald-800 text-emerald-200 text-xs rounded-xl shadow-2xl flex items-start gap-2.5 backdrop-blur-md animate-in slide-in-from-top-2 pointer-events-auto">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="flex-1">{successMessage}</div>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 flex flex-col gap-6">
        {/* Banner Feature Callout */}
        <div className="rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-sky-950/40 border border-indigo-500/20 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">
                {currentMode === 'ai_studio' && 'Studio Suara AI Gemini: Intonasi Alami & Vokal Berkualitas Tinggi'}
                {currentMode === 'dialogue' && 'Studio Dialog 2 Pembicara: Buat Percakapan Percakapan Multi-Suara'}
                {currentMode === 'web_speech' && 'Web Speech Instan: Pembacaan Cepat Langsung di Browser Anda'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentMode === 'ai_studio' && 'Pilih karakter suara AI, atur nada emosi (ceria, tenang, berita, dongeng), poles naskah, dan unduh format WAV.'}
                {currentMode === 'dialogue' && 'Atur nama & karakter suara untuk dua pembicara, gunakan AI untuk membuat skrip naskah otomatis.'}
                {currentMode === 'web_speech' && 'Penyorotan kata real-time saat suara dibacakan, kontrol kecepatan & nada tanpa latensi.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPresetsOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold shrink-0 transition-colors"
          >
            Lihat Contoh Naskah &rarr;
          </button>
        </div>

        {/* View Switcher Content */}
        {currentMode === 'ai_studio' && (
          <SingleSpeakerStudio
            onGenerateAudio={handleGenerateSingleSpeaker}
            isLoading={isLoading}
            activeText={activeText}
            onChangeText={setActiveText}
            selectedVoice={selectedVoice}
            onSelectVoice={setSelectedVoice}
          />
        )}

        {currentMode === 'dialogue' && (
          <DialogueStudio
            onGenerateDialogue={handleGenerateDialogue}
            isLoading={isLoading}
          />
        )}

        {currentMode === 'web_speech' && (
          <WebSpeechStudio
            activeText={activeText}
            onChangeText={setActiveText}
          />
        )}
      </main>

      {/* History Drawer Modal */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onPlayItem={handlePlayHistoryItem}
        onDeleteItem={handleDeleteHistoryItem}
        onClearHistory={handleClearHistory}
      />

      {/* Preset Samples Modal */}
      <PresetModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelectPreset={handleSelectPreset}
      />

      {/* Fixed Sticky Audio Player at Bottom */}
      <AudioPlayerBar
        audioUrl={audioUrl}
        title={audioTitle}
        subtitle={audioSubtitle}
        isPlaying={isPlaying}
        onPlayPause={() => setIsPlaying(!isPlaying)}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}
