import React, { useEffect, useState } from 'react';
import { audioEngine } from '../audio/audioEngine';

interface SpectrumVisualizerProps {
  isPlaying: boolean;
  bars?: number;
  height?: number;
  className?: string;
}

export const SpectrumVisualizer: React.FC<SpectrumVisualizerProps> = ({
  isPlaying,
  bars = 24,
  height = 28,
  className = '',
}) => {
  const [levels, setLevels] = useState<number[]>(() => Array.from({ length: bars }, () => 0.08));

  useEffect(() => {
    let rafId: number | null = null;
    const loop = () => {
      setLevels(audioEngine.getSpectrum(bars));
      if (isPlaying) {
        rafId = window.requestAnimationFrame(loop);
      }
    };
    if (isPlaying) {
      rafId = window.requestAnimationFrame(loop);
    } else {
      setLevels(Array.from({ length: bars }, () => 0.08));
    }
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [bars, isPlaying]);

  return (
    <div
      className={`flex items-end gap-[2px] w-full ${className}`}
      style={{ height }}
      aria-hidden="true"
    >
      {levels.map((val, idx) => (
        <div
          key={idx}
          className="flex-1 transition-[height] duration-75"
          style={{
            height: `${Math.max(10, Math.round(val * 100))}%`,
            backgroundColor: val > 0.58 ? '#FF3131' : 'var(--text-primary)',
            opacity: isPlaying ? (val > 0.58 ? 1 : 0.45) : 0.18,
          }}
        />
      ))}
    </div>
  );
};
