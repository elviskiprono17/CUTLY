import React from 'react';
import { usePlayer } from '../context/PlayerContext';
import { formatTime } from '../data/catalog';
import { CoverArt } from './CoverArt';
import {
  BookmarkIcon,
  ChevronUpIcon,
  DownvoteArrowIcon,
  LoopIcon,
  NextTrackIcon,
  PauseIcon,
  PlayIcon,
  PrevTrackIcon,
  ShuffleIcon,
  UpvoteArrowIcon,
  VolumeIcon,
  VolumeMuteIcon,
} from './Icons';

export const PersistentPlayerBar: React.FC = () => {
  const {
    currentTrack,
    sourceLabel,
    isPlaying,
    currentTime,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    shuffle,
    toggleShuffle,
    repeatMode,
    cycleRepeat,
    volume,
    setVolume,
    muted,
    toggleMute,
    votes,
    toggleVote,
    savedIds,
    toggleSave,
    openNowPlaying,
    isRadioActive,
  } = usePlayer();

  const vote = votes[currentTrack.id] ?? 0;
  const isSaved = savedIds.includes(currentTrack.id);
  const progressPct = Math.min(100, Math.max(0, (currentTime / Math.max(1, currentTrack.duration)) * 100));

  return (
    <div className="fixed bottom-[56px] md:bottom-0 left-0 right-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-subtle)]">
      {/* Slim interactive red progress track */}
      <div
        className="relative h-[3px] hover:h-[5px] transition-all w-full bg-[var(--bg-elevated)] cursor-pointer"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          seekTo(ratio * currentTrack.duration);
        }}
        title="Click to seek"
      >
        <div className="h-full bg-[#FF3131]" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="flex items-center justify-between gap-2 px-3 md:px-5 py-2">
        {/* Left: Cover & Track Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1 md:max-w-[33%]">
          <button
            type="button"
            onClick={() => openNowPlaying()}
            className="shrink-0 cursor-pointer"
            aria-label="Open Now Playing"
          >
            <CoverArt
              albumId={currentTrack.albumId}
              seed={currentTrack.coverSeed}
              title={currentTrack.title}
              size="sm"
              isPlaying={isPlaying}
              isLocal={currentTrack.isLocal}
            />
          </button>

          <button
            type="button"
            onClick={() => openNowPlaying()}
            className="min-w-0 text-left cursor-pointer group"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-sm truncate group-hover:text-[#FF3131]">
                {currentTrack.title}
              </span>
              {isRadioActive && (
                <span className="px-1.5 py-0.5 bg-[#FF3131] text-white text-[9px] font-bold uppercase shrink-0 cut-chamfer-sm">
                  RADIO
                </span>
              )}
            </div>
            <div className="text-xs text-[var(--text-secondary)] truncate">
              {currentTrack.artistName} · {sourceLabel}
            </div>
          </button>

          <button
            type="button"
            onClick={() => toggleSave(currentTrack.id)}
            className={`hidden sm:flex w-8 h-8 items-center justify-center shrink-0 cursor-pointer ${
              isSaved ? 'text-[#FF3131]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Bookmark current track"
          >
            <BookmarkIcon size={16} filled={isSaved} />
          </button>
        </div>

        {/* Center: Frameless Votes + Sharp Square Play/Pause */}
        <div className="flex items-center gap-1.5 md:gap-2.5">
          <button
            type="button"
            onClick={() => toggleVote(currentTrack.id, -1)}
            className={`w-8 h-8 md:w-9 md:h-9 flex items-center justify-center cursor-pointer transition-colors ${
              vote === -1
                ? 'bg-[#FF3131] text-white'
                : 'text-[#FF3131] hover:bg-[var(--downvote-red-tint)]'
            }`}
            aria-label="Downvote"
            title="Downvote (Red)"
          >
            <DownvoteArrowIcon size={17} filled={vote === -1} />
          </button>

          <button
            type="button"
            onClick={prevTrack}
            className="hidden sm:flex w-8 h-8 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Previous track"
          >
            <PrevTrackIcon size={18} />
          </button>

          <button
            type="button"
            onClick={togglePlay}
            className="w-10 h-10 bg-[#FF3131] text-white hover:bg-[var(--cutly-red-hover)] flex items-center justify-center cursor-pointer"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
          </button>

          <button
            type="button"
            onClick={nextTrack}
            className="hidden sm:flex w-8 h-8 items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Next track"
          >
            <NextTrackIcon size={18} />
          </button>

          <button
            type="button"
            onClick={() => toggleVote(currentTrack.id, 1)}
            className={`w-8 h-8 md:w-9 md:h-9 flex items-center justify-center cursor-pointer transition-colors ${
              vote === 1
                ? 'bg-[#22C55E] text-[#08080B]'
                : 'text-[var(--upvote-green)] hover:bg-[var(--upvote-green-tint)]'
            }`}
            aria-label="Upvote"
            title="Upvote (Green)"
          >
            <UpvoteArrowIcon size={17} filled={vote === 1} />
          </button>
        </div>

        {/* Right: Shuffle, Loop, Volume & Expand Player */}
        <div className="flex items-center gap-2 md:min-w-[28%] justify-end">
          <span className="hidden lg:inline-block text-xs tabular-nums text-[var(--text-muted)]">
            {formatTime(currentTime)} / {formatTime(currentTrack.duration)}
          </span>

          <button
            type="button"
            onClick={toggleShuffle}
            className={`hidden md:flex w-8 h-8 items-center justify-center cursor-pointer ${
              shuffle ? 'text-[#FF3131]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Toggle Shuffle"
          >
            <ShuffleIcon size={16} />
          </button>

          <button
            type="button"
            onClick={cycleRepeat}
            className={`hidden md:flex w-8 h-8 items-center justify-center cursor-pointer ${
              repeatMode !== 'off'
                ? 'text-[#FF3131]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Toggle Loop"
          >
            <LoopIcon size={16} mode={repeatMode} />
          </button>

          <div className="hidden xl:flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleMute}
              className="w-7 h-7 flex items-center justify-center text-[var(--text-secondary)] hover:text-[#FF3131] cursor-pointer"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted || volume === 0 ? <VolumeMuteIcon size={16} /> : <VolumeIcon size={16} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="cutly-range w-20"
              aria-label="Volume"
            />
          </div>

          <button
            type="button"
            onClick={() => openNowPlaying()}
            className="h-9 px-3 bg-[var(--bg-elevated)] hover:bg-[#FF3131] hover:text-white text-xs font-semibold tracking-wide uppercase flex items-center gap-1.5 cursor-pointer transition-colors cut-chamfer-sm"
            aria-label="Expand Now Playing"
          >
            <ChevronUpIcon size={14} />
            <span className="hidden sm:inline">Player</span>
          </button>
        </div>
      </div>
    </div>
  );
};
