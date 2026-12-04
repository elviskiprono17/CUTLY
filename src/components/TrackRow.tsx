import React, { useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { formatTime } from '../data/catalog';
import { Track } from '../types/music';
import { CoverArt } from './CoverArt';
import {
  BookmarkIcon,
  DownvoteArrowIcon,
  MoreVerticalIcon,
  PauseIcon,
  PlayIcon,
  UpvoteArrowIcon,
} from './Icons';

interface TrackRowProps {
  track: Track;
  index?: number;
  queueIds?: string[];
  sourceLabel?: string;
  sourcePlaylistId?: string;
  badgeText?: string;
  onOpenPlaylistModal?: (trackId: string) => void;
}

export const TrackRow: React.FC<TrackRowProps> = ({
  track,
  index,
  queueIds,
  sourceLabel,
  sourcePlaylistId,
  badgeText,
  onOpenPlaylistModal,
}) => {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    togglePlay,
    votes,
    toggleVote,
    savedIds,
    toggleSave,
    addToQueue,
    navigate,
    startRadio,
  } = usePlayer();

  const [menuOpen, setMenuOpen] = useState(false);

  const isCurrent = currentTrack.id === track.id;
  const vote = votes[track.id] ?? 0;
  const isSaved = savedIds.includes(track.id);

  const handleRowPlay = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(track.id, { queueIds, sourceLabel, sourcePlaylistId });
    }
  };

  return (
    <div
      className={`group relative flex items-center gap-3 px-3 py-2 transition-colors ${
        isCurrent
          ? 'bg-[var(--cutly-red-tint)] border-l-2 border-[#FF3131]'
          : 'hover:bg-[var(--bg-hover)] border-l-2 border-transparent'
      }`}
    >
      {/* Index / Play toggle */}
      <button
        type="button"
        onClick={handleRowPlay}
        className={`w-7 h-7 shrink-0 flex items-center justify-center text-xs tabular-nums font-semibold cursor-pointer ${
          isCurrent ? 'text-[#FF3131]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'
        }`}
        aria-label={isCurrent && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
      >
        {isCurrent && isPlaying ? (
          <PauseIcon size={14} />
        ) : isCurrent ? (
          <PlayIcon size={14} />
        ) : (
          <>
            <span className="group-hover:hidden">
              {index !== undefined ? String(index + 1).padStart(2, '0') : '—'}
            </span>
            <span className="hidden group-hover:inline text-[#FF3131]">
              <PlayIcon size={14} />
            </span>
          </>
        )}
      </button>

      {/* Real Cover Art */}
      <button
        type="button"
        onClick={handleRowPlay}
        className="shrink-0 cursor-pointer"
        aria-label={`Play ${track.title}`}
      >
        <CoverArt
          albumId={track.albumId}
          seed={track.coverSeed}
          title={track.title}
          size="sm"
          isPlaying={isCurrent && isPlaying}
          isLocal={track.isLocal}
        />
      </button>

      {/* Title & Artist */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRowPlay}
            className={`font-semibold text-sm truncate text-left cursor-pointer hover:underline ${
              isCurrent ? 'text-[#FF3131]' : ''
            }`}
          >
            {track.title}
          </button>
          {track.explicit && (
            <span className="px-1 py-0.2 bg-[var(--bg-elevated)] text-[9px] font-bold text-[var(--text-secondary)]">
              E
            </span>
          )}
          {badgeText && (
            <span className="hidden sm:inline-block px-1.5 py-0.5 bg-[#FF3131] text-white text-[9px] font-bold tracking-wider uppercase cut-chamfer-sm">
              {badgeText}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] truncate">
          <button
            type="button"
            onClick={() => navigate({ name: 'artist', artistId: track.artistId })}
            className="hover:text-[var(--text-primary)] truncate cursor-pointer"
          >
            {track.artistName}
          </button>
          <span className="hidden md:inline text-[var(--text-muted)]">·</span>
          <span className="hidden md:inline text-[11px] text-[var(--text-muted)] truncate">
            {track.albumTitle}
          </span>
        </div>
      </div>

      {/* Genre badge (desktop) */}
      <span className="hidden lg:inline-block text-[11px] font-medium text-[var(--text-muted)] px-2 py-0.5 bg-[var(--bg-elevated)]">
        {track.genre}
      </span>

      {/* Frameless Green Upvote / Red Downvote / Bookmark / Duration */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => toggleVote(track.id, 1)}
          className={`w-8 h-8 flex items-center justify-center cursor-pointer transition-colors ${
            vote === 1
              ? 'bg-[#22C55E] text-[#08080B]'
              : 'text-[var(--upvote-green)] opacity-80 hover:opacity-100 hover:bg-[var(--upvote-green-tint)]'
          }`}
          title="Upvote (Boost in Radio)"
          aria-label={`Upvote ${track.title}`}
        >
          <UpvoteArrowIcon size={16} filled={vote === 1} />
        </button>

        <button
          type="button"
          onClick={() => toggleVote(track.id, -1)}
          className={`w-8 h-8 flex items-center justify-center cursor-pointer transition-colors ${
            vote === -1
              ? 'bg-[#FF3131] text-white'
              : 'text-[#FF3131] opacity-80 hover:opacity-100 hover:bg-[var(--downvote-red-tint)]'
          }`}
          title="Downvote (Avoid in Radio)"
          aria-label={`Downvote ${track.title}`}
        >
          <DownvoteArrowIcon size={16} filled={vote === -1} />
        </button>

        <button
          type="button"
          onClick={() => toggleSave(track.id)}
          className={`hidden sm:flex w-8 h-8 items-center justify-center cursor-pointer transition-colors ${
            isSaved
              ? 'text-[#FF3131]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
          title={isSaved ? 'Bookmarked' : 'Bookmark Track'}
          aria-label={`Bookmark ${track.title}`}
        >
          <BookmarkIcon size={15} filled={isSaved} />
        </button>

        <span className="hidden sm:inline-block w-11 text-right text-xs tabular-nums text-[var(--text-muted)]">
          {formatTime(track.duration)}
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label={`Track options for ${track.title}`}
          >
            <MoreVerticalIcon size={15} />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
              <div
                className="absolute right-0 top-9 z-40 w-48 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium"
                style={{ boxShadow: 'var(--surface-shadow)' }}
              >
                <button
                  type="button"
                  onClick={() => {
                    addToQueue(track.id, true);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                >
                  Play Next
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToQueue(track.id, false);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                >
                  Add to Queue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleSave(track.id);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                >
                  {isSaved ? 'Remove Bookmark' : 'Bookmark Track'}
                </button>
                {onOpenPlaylistModal && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenPlaylistModal(track.id);
                    }}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                  >
                    Add to Playlist
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    startRadio({ seedGenre: track.genre, seedArtistId: track.artistId });
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                >
                  Start Track Radio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate({ name: 'artist', artistId: track.artistId });
                  }}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                >
                  Go to Artist
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
