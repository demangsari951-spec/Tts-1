import React, { useState } from 'react';
import {
  Users,
  Sparkles,
  Volume2,
  Play,
  RotateCcw,
  Wand2,
  Copy,
  Check,
  Loader2,
  Plus,
  Trash2,
  FileText,
  MessageSquare,
} from 'lucide-react';
import { GEMINI_VOICES } from '../data/voices';

interface DialogueStudioProps {
  onGenerateDialogue: (
    dialogue: string,
    speaker1Name: string,
    speaker1Voice: string,
    speaker2Name: string,
    speaker2Voice: string
  ) => Promise<void>;
  isLoading: boolean;
}

export const DialogueStudio: React.FC<DialogueStudioProps> = ({
  onGenerateDialogue,
  isLoading,
}) => {
  const [speaker1Name, setSpeaker1Name] = useState<string>('Budi');
  const [speaker1Voice, setSpeaker1Voice] = useState<string>('Puck');

  const [speaker2Name, setSpeaker2Name] = useState<string>('Siti');
  const [speaker2Voice, setSpeaker2Voice] = useState<string>('Kore');

  const [script, setScript] = useState<string>(
    `Budi: Hai Siti! Akhir pekan ini kamu ada rencana liburan ke mana?
Siti: Hai Budi! Aku berencana jalan santai ke Gunung Prau di Dieng. Pemandangan matahari terbitnya sangat memukau!
Budi: Wah, kedengarannya seru sekali! Apakah jalurnya cocok untuk pemula seperti aku?
Siti: Sangat cocok! Medannya ramah dan udaranya sejuk. Yuk, kita berangkat bareng-bareng!`
  );

  const [aiTopic, setAiTopic] = useState<string>('');
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleGenerateScriptWithAI = async () => {
    if (!aiTopic.trim()) return;
    setIsGeneratingScript(true);

    try {
      const res = await fetch('/api/tts/generate-dialogue-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: aiTopic,
          speaker1Name: speaker1Name.trim() || 'Pembicara 1',
          speaker2Name: speaker2Name.trim() || 'Pembicara 2',
        }),
      });

      const data = await res.json();
      if (data.script) {
        setScript(data.script);
      }
    } catch (err) {
      console.error('Failed to generate dialogue script:', err);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleCopy = () => {
    if (!script) return;
    navigator.clipboard.writeText(script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) setScript(clip);
    } catch (err) {
      console.warn('Clipboard error:', err);
    }
  };

  const handleSubmit = () => {
    if (!script.trim() || isLoading) return;
    onGenerateDialogue(
      script,
      speaker1Name.trim() || 'Budi',
      speaker1Voice,
      speaker2Name.trim() || 'Siti',
      speaker2Voice
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Script Editor & AI Script Generator */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Dialogue Script Box */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <h2 className="text-sm font-semibold text-white">Naskah Dialog Percakapan</h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePaste}
                className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-medium transition-colors"
              >
                Tempel
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!script}
                title="Salin Naskah"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-30"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              {script && (
                <button
                  type="button"
                  onClick={() => setScript('')}
                  title="Bersihkan Teks"
                  className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Text Area */}
          <textarea
            value={script}
            onChange={(e) => setScript(e.target.value)}
            placeholder={`Format dialog:\n${speaker1Name}: Halo apa kabar?\n${speaker2Name}: Kabar baik! Kamu bagaimana?`}
            rows={10}
            className="w-full bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-y font-mono leading-relaxed transition-all"
          />

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span>{script.length} karakter &bull; {script.split(/\r?\n/).filter(Boolean).length} baris dialog</span>
            <span className="text-indigo-400/90 text-[11px]">Gunakan format <code>Nama: Kalimat</code></span>
          </div>
        </div>

        {/* AI Dialogue Generator Box */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Buat Naskah Otomatis dengan AI</h3>
          </div>
          <p className="text-xs text-slate-400">
            Tulis topik apa saja (misal: "Debat seru film bioskop", "Wawancara kerja teknologi", "Tips memesan makanan di kafe").
          </p>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Ketik topik dialog di sini..."
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerateScriptWithAI()}
              className="flex-1 px-3.5 py-2.5 bg-slate-950/70 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
            />

            <button
              type="button"
              onClick={handleGenerateScriptWithAI}
              disabled={!aiTopic.trim() || isGeneratingScript}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all whitespace-nowrap"
            >
              {isGeneratingScript ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Membuat Naskah...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                  <span>Buat Dialog AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Speaker Configuration & Generation */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Speaker 1 Config Card */}
        <div className="bg-slate-900/90 border border-indigo-500/30 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2.5">
            <div className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <h3 className="text-sm font-semibold text-white">Pembicara Pertama (Speaker 1)</h3>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400 font-medium">Nama Pembicara di Naskah:</label>
            <input
              type="text"
              value={speaker1Name}
              onChange={(e) => setSpeaker1Name(e.target.value)}
              placeholder="Contoh: Budi, Dokter, Host"
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400 font-medium">Karakter Suara AI:</label>
            <select
              value={speaker1Voice}
              onChange={(e) => setSpeaker1Voice(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {GEMINI_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.gender === 'female' ? 'Wanita' : 'Pria'}) - {v.tone}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Speaker 2 Config Card */}
        <div className="bg-slate-900/90 border border-sky-500/30 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2.5">
            <div className="w-6 h-6 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <h3 className="text-sm font-semibold text-white">Pembicara Kedua (Speaker 2)</h3>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400 font-medium">Nama Pembicara di Naskah:</label>
            <input
              type="text"
              value={speaker2Name}
              onChange={(e) => setSpeaker2Name(e.target.value)}
              placeholder="Contoh: Siti, Pasien, Tamu"
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400 font-medium">Karakter Suara AI:</label>
            <select
              value={speaker2Voice}
              onChange={(e) => setSpeaker2Voice(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-sky-500"
            >
              {GEMINI_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.gender === 'female' ? 'Wanita' : 'Pria'}) - {v.tone}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Generate Button Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-sm">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!script.trim() || isLoading}
            className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-sky-500 hover:from-indigo-500 hover:to-sky-400 active:scale-[0.99] text-white font-semibold text-sm shadow-xl shadow-indigo-500/25 transition-all flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Memproses Dialog Dual-Speaker...</span>
              </>
            ) : (
              <>
                <Users className="w-5 h-5 text-indigo-200" />
                <span>Hasilkan Dialog Suara (Multi-Speaker TTS)</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-500 text-center">
            Gemini TTS secara otomatis menyintesis pergantian pembicara secara mulus ke dalam satu berkas audio WAV.
          </p>
        </div>
      </div>
    </div>
  );
};
