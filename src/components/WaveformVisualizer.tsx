import React, { useEffect, useRef } from 'react';

interface WaveformVisualizerProps {
  isPlaying: boolean;
  audioRef?: React.RefObject<HTMLAudioElement | null>;
  color?: string;
  height?: number;
}

export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  isPlaying,
  audioRef,
  color = '#818cf8', // Indigo-400
  height = 48,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Setup Web Audio API analyser if audioRef is provided
  useEffect(() => {
    if (!audioRef?.current) return;

    try {
      if (!audioContextRef.current) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.8;

          // Connect source node only once per element
          if (!sourceRef.current) {
            try {
              const source = ctx.createMediaElementSource(audioRef.current);
              source.connect(analyser);
              analyser.connect(ctx.destination);
              sourceRef.current = source;
            } catch (err) {
              // Ignore if already connected in another lifecycle
            }
          }

          audioContextRef.current = ctx;
          analyserRef.current = analyser;
        }
      }
    } catch (err) {
      console.warn('AudioContext setup issue:', err);
    }
  }, [audioRef]);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const barsCount = 36;
    let phase = 0;

    const draw = () => {
      const width = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, width, h);

      const barWidth = (width / barsCount) * 0.65;
      const gap = (width - barWidth * barsCount) / (barsCount - 1);

      let dataArray: Uint8Array | null = null;
      if (analyserRef.current && isPlaying) {
        dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
      }

      phase += 0.08;

      for (let i = 0; i < barsCount; i++) {
        let barHeight = 4; // minimum resting bar height

        if (isPlaying) {
          if (dataArray && dataArray.length > 0) {
            const dataIndex = Math.floor((i / barsCount) * dataArray.length * 0.7);
            const val = dataArray[dataIndex] || 0;
            barHeight = Math.max(4, (val / 255) * (h - 8));
          } else {
            // Simulated gentle rhythmic wave if direct analyser isn't streamable
            const sin1 = Math.sin(phase + i * 0.35);
            const sin2 = Math.cos(phase * 0.7 + i * 0.2);
            const normalized = Math.abs(sin1 * 0.6 + sin2 * 0.4);
            barHeight = Math.max(4, normalized * (h - 10) + 6);
          }
        } else {
          // Subtle idle static wave
          const idleWave = Math.sin(i * 0.3) * 3 + 4;
          barHeight = Math.max(3, idleWave);
        }

        const x = i * (barWidth + gap);
        const y = (h - barHeight) / 2;

        // Gradient for sleek aesthetics
        const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isPlaying) {
          gradient.addColorStop(0, '#a5b4fc'); // Indigo-300
          gradient.addColorStop(0.5, '#6366f1'); // Indigo-500
          gradient.addColorStop(1, '#4338ca'); // Indigo-700
        } else {
          gradient.addColorStop(0, '#475569'); // Slate-600
          gradient.addColorStop(1, '#334155'); // Slate-700
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        const radius = Math.min(barWidth / 2, barHeight / 2);
        ctx.roundRect(x, y, barWidth, barHeight, radius);
        ctx.fill();
      }

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying]);

  return (
    <div className="w-full flex items-center justify-center overflow-hidden rounded-xl bg-slate-900/60 border border-slate-800/80 px-3 py-1">
      <canvas
        ref={canvasRef}
        width={360}
        height={height}
        className="w-full h-full block"
      />
    </div>
  );
};
