import React from 'react';
import { EQ_PRESETS } from '../audio/audioEngine';
import {
  EqualizerIcon,
  InstallIcon,
  MoonIcon,
  SunIcon,
  TrashIcon,
} from '../components/Icons';
import { usePlayer } from '../context/PlayerContext';
import { EqSettings } from '../types/music';

const BAND_LABELS = ['60 Hz', '230 Hz', '910 Hz', '3.6 kHz', '12 kHz'];

export const SettingsPage: React.FC = () => {
  const {
    theme,
    setTheme,
    eqSettings,
    setEqPreset,
    setEqBand,
    canInstallPwa,
    isPwaInstalled,
    triggerPwaInstall,
    resetTasteData,
    tasteProfile,
  } = usePlayer();

  const presets: EqSettings['preset'][] = ['Flat', 'Bass Boost', 'Vocal Cut', 'Electronic', 'Rock'];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-3 border-b border-[var(--border-subtle)]">
        <span className="text-[10px] tracking-widest text-[#FF3131] font-bold uppercase">
          System & Audio
        </span>
        <h1 className="text-3xl font-black tracking-tight">Settings</h1>
      </div>

      {/* Appearance: Light / Dark Mode */}
      <section className="bg-[var(--bg-surface)] p-5">
        <h2 className="font-bold text-lg mb-1">Appearance</h2>
        <p className="text-xs text-[var(--text-secondary)] mb-4">
          Switch between deep obsidian Dark Mode and clean Light Mode.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 flex items-center justify-between cursor-pointer border-l-4 ${
              theme === 'dark'
                ? 'border-[#FF3131] bg-[#08080B] text-white'
                : 'border-transparent bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <MoonIcon size={20} />
              <div className="text-left">
                <div className="font-bold text-sm">Dark Mode</div>
                <div className="text-[11px] opacity-70">Obsidian surface + #FF3131 accent</div>
              </div>
            </div>
            {theme === 'dark' && (
              <span className="px-2 py-0.5 bg-[#FF3131] text-white text-[10px] font-bold uppercase">
                Active
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 flex items-center justify-between cursor-pointer border-l-4 ${
              theme === 'light'
                ? 'border-[#FF3131] bg-[var(--bg-elevated)] text-[#0B0B0F]'
                : 'border-transparent bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <SunIcon size={20} />
              <div className="text-left">
                <div className="font-bold text-sm">Light Mode</div>
                <div className="text-[11px] opacity-70">Crisp gallery white + #FF3131 accent</div>
              </div>
            </div>
            {theme === 'light' && (
              <span className="px-2 py-0.5 bg-[#FF3131] text-white text-[10px] font-bold uppercase">
                Active
              </span>
            )}
          </button>
        </div>
      </section>

      {/* 5-Band Web Audio Equalizer */}
      <section className="bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <EqualizerIcon size={20} className="text-[#FF3131]" />
            <div>
              <h2 className="font-bold text-lg">5-Band Equalizer</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Real-time Web Audio API frequency shaping.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-[var(--bg-elevated)] text-xs font-semibold uppercase">
            {eqSettings.preset}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {presets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setEqPreset(preset)}
              className={`px-3 py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                eqSettings.preset === preset
                  ? 'bg-[#FF3131] text-white'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {BAND_LABELS.map((label, idx) => {
            const val = eqSettings.bands[idx];
            return (
              <div key={label} className="p-3 bg-[var(--bg-primary)] flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{label}</span>
                  <span className={val !== 0 ? 'text-[#FF3131] font-bold tabular-nums' : 'text-[var(--text-muted)] tabular-nums'}>
                    {val > 0 ? `+${val}` : val} dB
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={val}
                  onChange={(e) => setEqBand(idx, Number(e.target.value))}
                  className="cutly-range w-full"
                  aria-label={`${label} gain`}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-2.5 text-[11px] text-[var(--text-muted)]">
          Profile: {EQ_PRESETS[eqSettings.preset].join(' / ')} dB
        </div>
      </section>

      {/* PWA Install & Offline Status */}
      <section className="bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#FF3131] font-bold uppercase tracking-wider">
            Progressive Web App
          </span>
          <h2 className="font-bold text-lg">Install CUTLY App</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            {isPwaInstalled
              ? 'CUTLY is currently running in standalone installed PWA mode.'
              : canInstallPwa
              ? 'Ready to install directly to your home screen or desktop with offline support.'
              : 'Service Worker and Web Manifest ready. Use browser Install / Add to Home Screen if prompt is hidden.'}
          </p>
        </div>

        <button
          type="button"
          onClick={triggerPwaInstall}
          disabled={isPwaInstalled}
          className={`px-4 py-2.5 text-xs font-bold uppercase flex items-center gap-2 shrink-0 ${
            isPwaInstalled
              ? 'bg-[var(--bg-elevated)] text-[var(--text-muted)] cursor-default'
              : 'bg-[#FF3131] text-white hover:bg-[var(--cutly-red-hover)] cursor-pointer'
          }`}
        >
          <InstallIcon size={15} />
          {isPwaInstalled ? 'Installed' : 'Install CUTLY'}
        </button>
      </section>

      {/* Taste Data Reset */}
      <section className="bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base">Taste Profile Data</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Tracking {tasteProfile.upvoteCount} upvotes, {tasteProfile.downvoteCount} downvotes, and {tasteProfile.savedCount} bookmarked songs.
          </p>
        </div>

        <button
          type="button"
          onClick={resetTasteData}
          className="px-4 py-2 bg-[var(--downvote-red-tint)] text-[#FF3131] hover:bg-[#FF3131] hover:text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
        >
          <TrashIcon size={14} />
          Reset Taste Signals
        </button>
      </section>
    </div>
  );
};
