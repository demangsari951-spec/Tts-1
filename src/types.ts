export type AppMode = 'ai_studio' | 'web_speech' | 'dialogue';

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'female' | 'male' | 'neutral';
  tone: string;
  description: string;
  sampleText?: string;
  tag: string;
}

export interface ToneStyle {
  id: string;
  name: string;
  prompt: string;
  iconName: string;
  description: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  text: string;
  voiceName: string;
  mode: AppMode;
  audioUrl?: string; // base64 or blob url
  duration?: number; // in seconds
  charCount: number;
  style?: string;
  speaker1?: string;
  speaker2?: string;
}

export interface PresetSample {
  id: string;
  title: string;
  category: 'berita' | 'pengumuman' | 'cerita' | 'promosi' | 'dialog' | 'belajar' | 'lidah';
  text: string;
  suggestedVoice?: string;
  suggestedStyle?: string;
  dialogueSpeakers?: {
    speaker1Name: string;
    speaker1Voice: string;
    speaker2Name: string;
    speaker2Voice: string;
  };
}

export interface AudioPlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  isLooping: boolean;
  audioUrl: string | null;
  title: string;
  subtitle: string;
}
