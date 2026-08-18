import React, { useState } from 'react';
import { X, Sparkles, BookOpen, Radio, Megaphone, Users, Lightbulb, MessageSquare, Check } from 'lucide-react';
import { PRESET_SAMPLES } from '../data/presets';
import { PresetSample } from '../types';

interface PresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: PresetSample) => void;
}

export const PresetModal: React.FC<PresetModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  if (!isOpen) return null;

  const categories = [
    { id: 'all', label: 'Semua Kategori', icon: Sparkles },
    { id: 'berita', label: 'Berita & Warta', icon: Radio },
    { id: 'pengumuman', label: 'Pengumuman Publik', icon: Megaphone },
    { id: 'cerita', label: 'Dongeng & Kisah', icon: BookOpen },
    { id: 'promosi', label: 'Iklan & Promo', icon: Sparkles },
    { id: 'dialog', label: 'Dialog Percakapan', icon: Users },
    { id: 'belajar', label: 'Edukasi & Fakta', icon: Lightbulb },
    { id: 'lidah', label: 'Latihan Artikulasi', icon: MessageSquare },
  ];

  const filteredPresets = PRESET_SAMPLES.filter((preset) => {
    const matchesCategory = selectedCategory === 'all' || preset.category === selectedCategory;
    const matchesSearch =
      preset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      preset.text.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Contoh Naskah Siap Pakai</h2>
              <p className="text-xs text-slate-400">Pilih naskah untuk langsung diuji coba dalam aplikasi</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Pills & Search */}
        <div className="p-6 pb-3 border-b border-slate-800/60 flex flex-col gap-3">
          <input
            type="text"
            placeholder="Cari naskah atau kata kunci..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2.5 bg-slate-950/70 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                      : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Presets List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {filteredPresets.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-sm">Tidak ada contoh naskah yang cocok dengan pencarian.</p>
            </div>
          ) : (
            filteredPresets.map((preset) => (
              <div
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
                className="group relative p-4 rounded-xl bg-slate-950/50 hover:bg-indigo-950/20 border border-slate-800/80 hover:border-indigo-500/40 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-md bg-slate-800 text-indigo-300 border border-slate-700">
                      {preset.category}
                    </span>
                    <h3 className="font-semibold text-sm text-slate-200 group-hover:text-indigo-200 transition-colors">
                      {preset.title}
                    </h3>
                  </div>
                  {preset.suggestedVoice && (
                    <span className="text-[11px] text-slate-400 shrink-0">
                      Suara: <strong className="text-slate-300">{preset.suggestedVoice}</strong>
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {preset.text}
                </p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{preset.text.length} karakter &bull; ~{preset.text.split(/\s+/).length} kata</span>
                  <span className="text-indigo-400 opacity-0 group-hover:opacity-100 font-medium transition-opacity flex items-center gap-1">
                    Gunakan naskah ini &rarr;
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
