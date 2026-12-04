import React, { useMemo, useRef, useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { ARTISTS, formatPlays, formatTime } from '../data/catalog';
import { CoverArt, getAlbumCoverUrl } from './CoverArt';
import {
  BookmarkIcon,
  ChevronDownIcon,
  CloseIcon,
  DownvoteArrowIcon,
  LoopIcon,
  MoreVerticalIcon,
  NextTrackIcon,
  PauseIcon,
  PlayIcon,
  PrevTrackIcon,
  RadioIcon,
  ShuffleIcon,
  TrashIcon,
  UpvoteArrowIcon,
} from './Icons';
import { SpectrumVisualizer } from './SpectrumVisualizer';

interface NowPlayingViewProps {
  onOpenPlaylistModal: (trackId: string) => void;
}

export const NowPlayingView: React.FC<NowPlayingViewProps> = ({ onOpenPlaylistModal }) => {
  const {
    isNowPlayingOpen,
    closeNowPlaying,
    nowPlayingTab,
    setNowPlayingTab,
    currentTrack,
    sourceLabel,
    sourcePlaylistId,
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
    votes,
    toggleVote,
    savedIds,
    toggleSave,
    queue,
    queueIndex,
    getTrack,
    playTrack,
    removeFromQueue,
    clearUpcomingQueue,
    addToQueue,
    followedArtistIds,
    toggleFollowArtist,
    navigate,
    startRadio,
    isRadioActive,
    radioReasons,
    theme,
  } = usePlayer();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const scrubberRef = useRef<HTMLDivElement | null>(null);

  const vote = votes[currentTrack.id] ?? 0;
  const isSaved = savedIds.includes(currentTrack.id);
  const progressPct = Math.min(
    100,
    Math.max(0, (currentTime / Math.max(1, currentTrack.duration)) * 100)
  );

  const artist = useMemo(
    () => ARTISTS.find((a) => a.id === currentTrack.artistId) ?? ARTISTS[0],
    [currentTrack.artistId]
  );
  const isFollowed = followedArtistIds.includes(artist.id);
  const radioReason = isRadioActive ? radioReasons[currentTrack.id] : undefined;
  const bgArtUrl = getAlbumCoverUrl(currentTrack.albumId);

  const activeLyricIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < currentTrack.lyrics.length; i++) {
      if (currentTime >= currentTrack.lyrics[i].time) idx = i;
    }
    return idx;
  }, [currentTime, currentTrack.lyrics]);

  if (!isNowPlayingOpen) return null;

  const handleScrubPointer = (clientX: number) => {
    if (!scrubberRef.current) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekTo(ratio * currentTrack.duration);
  };

  const handleSourceClick = () => {
    if (isRadioActive) {
      navigate({ name: 'radio' });
    } else if (sourcePlaylistId) {
      navigate({ name: 'playlist', playlistId: sourcePlaylistId });
    } else {
      navigate({ name: 'album', albumId: currentTrack.albumId });
    }
  };

  const renderPanelContent = () => {
    if (nowPlayingTab === 'upnext') {
      const upcoming = queue.slice(queueIndex + 1);
      return (
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--border-subtle)]">
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-[#FF3131] uppercase">
                Queue · {upcoming.length} remaining
              </span>
              <h4 className="font-bold text-base">Up Next</h4>
            </div>
            {upcoming.length > 0 && (
              <button
                type="button"
                onClick={clearUpcomingQueue}
                className="px-2.5 py-1 bg-[var(--bg-elevated)] text-[11px] font-medium hover:text-[#FF3131] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="mb-3 p-2.5 bg-[var(--cutly-red-tint)] border-l-2 border-[#FF3131] flex items-center gap-3">
            <CoverArt
              albumId={currentTrack.albumId}
              seed={currentTrack.coverSeed}
              title={currentTrack.title}
              size="xs"
              isPlaying={isPlaying}
              isLocal={currentTrack.isLocal}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold text-[#FF3131] uppercase tracking-wider">Now Playing</div>
              <div className="font-semibold text-sm truncate">{currentTrack.title}</div>
              <div className="text-xs text-[var(--text-secondary)] truncate">{currentTrack.artistName}</div>
            </div>
            <span className="text-xs tabular-nums text-[var(--text-muted)]">{formatTime(currentTrack.duration)}</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {upcoming.length === 0 ? (
              <div className="p-8 text-center bg-[var(--bg-primary)]/50">
                <p className="text-xs text-[var(--text-muted)] mb-3">Queue is empty</p>
                <button
                  type="button"
                  onClick={() => startRadio({ seedGenre: currentTrack.genre })}
                  className="px-4 py-2 bg-[#FF3131] text-white text-xs font-semibold uppercase cursor-pointer"
                >
                  Start {currentTrack.genre} Radio
                </button>
              </div>
            ) : (
              upcoming.map((id, offset) => {
                const tr = getTrack(id);
                if (!tr) return null;
                const actualIndex = queueIndex + 1 + offset;
                const rReason = isRadioActive ? radioReasons[id] : undefined;
                return (
                  <div
                    key={`${id}-${actualIndex}`}
                    className="flex items-center gap-2.5 p-2 hover:bg-[var(--bg-hover)] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => playTrack(id)}
                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <CoverArt albumId={tr.albumId} seed={tr.coverSeed} title={tr.title} size="xs" isLocal={tr.isLocal} />
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-xs truncate">{tr.title}</div>
                        <div className="text-[11px] text-[var(--text-secondary)] truncate">{tr.artistName}</div>
                        {rReason && (
                          <div className="text-[10px] text-[#FF3131] truncate">
                            {rReason.bucket === 'taste' ? 'Your Taste' : 'Discovery'} · {rReason.score}% match
                          </div>
                        )}
                      </div>
                    </button>
                    <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                      {formatTime(tr.duration)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromQueue(actualIndex)}
                      className="w-7 h-7 flex items-center justify-center text-[var(--text-muted)] hover:text-[#FF3131] cursor-pointer"
                      aria-label={`Remove ${tr.title}`}
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      );
    }

    if (nowPlayingTab === 'lyrics') {
      return (
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--border-subtle)]">
            <div>
              <span className="text-[10px] font-semibold tracking-widest text-[#FF3131] uppercase">
                Synced Lyrics · Tap line to seek
              </span>
              <h4 className="font-bold text-base">{currentTrack.title}</h4>
            </div>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {currentTrack.composition.bpm} BPM
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
            {currentTrack.lyrics.map((line, i) => {
              const active = i === activeLyricIdx;
              return (
                <button
                  key={`${line.time}-${i}`}
                  type="button"
                  onClick={() => seekTo(line.time)}
                  className={`w-full text-left px-3 py-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--cutly-red-tint)] border-l-2 border-[#FF3131] text-[var(--text-primary)] font-bold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <span className="inline-block w-11 text-[11px] tabular-nums text-[#FF3131]">
                    {formatTime(line.time)}
                  </span>
                  <span className="text-sm sm:text-base">{line.text}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full overflow-y-auto pr-1">
        <div
          className="p-5 mb-4 text-white relative overflow-hidden"
          style={{ backgroundColor: artist.bannerColor }}
        >
          <div className="text-[10px] font-semibold tracking-widest uppercase opacity-85">
            {artist.verified ? 'Verified Artist' : 'Artist'} · {artist.origin}
          </div>
          <h4 className="text-2xl font-black tracking-tight mt-1">{artist.name}</h4>
          <div className="text-xs mt-1 opacity-90">{artist.monthlyListeners} monthly listeners</div>
        </div>

        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">{artist.bio}</p>

        <div className="flex flex-wrap gap-2 mb-5">
          {artist.genres.map((g) => (
            <span
              key={g}
              className="px-2.5 py-1 bg-[var(--bg-elevated)] text-xs font-medium"
            >
              {g}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 mb-3">
          <button
            type="button"
            onClick={() => toggleFollowArtist(artist.id)}
            className={`py-2.5 px-3 text-xs font-semibold uppercase cursor-pointer ${
              isFollowed
                ? 'bg-[var(--bg-invert)] text-[var(--bg-primary)]'
                : 'bg-[var(--bg-elevated)] hover:text-[#FF3131]'
            }`}
          >
            {isFollowed ? 'Following' : '+ Follow'}
          </button>

          <button
            type="button"
            onClick={() => startRadio({ seedArtistId: artist.id })}
            className="py-2.5 px-3 bg-[#FF3131] text-white text-xs font-semibold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RadioIcon size={14} />
            Artist Radio
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate({ name: 'artist', artistId: artist.id })}
          className="w-full py-2.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase cursor-pointer"
        >
          Open Artist Page →
        </button>

        <div className="mt-auto pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] flex justify-between">
          <span>Total Plays</span>
          <span className="tabular-nums">{formatPlays(currentTrack.plays)}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg-primary)] flex flex-col overflow-hidden">
      {/* Subtle atmospheric cover-art ambient backdrop */}
      {bgArtUrl && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${bgArtUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'blur(72px) saturate(1.4)',
            opacity: theme === 'dark' ? 0.24 : 0.14,
            transform: 'scale(1.2)',
          }}
        />
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(180deg, rgba(8,8,11,0.55) 0%, rgba(8,8,11,0.92) 70%, #08080B 100%)'
              : 'linear-gradient(180deg, rgba(242,243,246,0.65) 0%, rgba(242,243,246,0.94) 70%, #F2F3F6 100%)',
        }}
      />

      {/* Main Content */}
      <div className="relative z-10 flex-1 w-full max-w-6xl mx-auto flex flex-col lg:grid lg:grid-cols-12 lg:gap-10 px-5 sm:px-8 pt-4 pb-4 overflow-y-auto lg:overflow-hidden">
        {/* LEFT COLUMN — FAITHFUL TO SKETCH WITH SLEEK REAL PLAYER STYLING */}
        <div className="lg:col-span-6 flex flex-col justify-between min-h-full lg:h-full max-w-[410px] w-full mx-auto">
          {/* 1. Top Bar: V | Top Songs - USA | ⋮ */}
          <header className="flex items-center justify-between py-1">
            <button
              type="button"
              onClick={closeNowPlaying}
              className="w-10 h-10 flex items-center justify-center text-[var(--text-primary)] hover:text-[#FF3131] cursor-pointer"
              aria-label="Minimize Now Playing"
            >
              <ChevronDownIcon size={24} />
            </button>

            <button
              type="button"
              onClick={handleSourceClick}
              className="px-3 py-1 text-center cursor-pointer group"
            >
              <div className="text-[10px] font-semibold tracking-widest text-[#FF3131] uppercase">
                {isRadioActive ? 'CUTLY Live Radio' : 'Playing from'}
              </div>
              <div className="text-sm font-bold tracking-tight group-hover:text-[#FF3131] truncate max-w-[220px]">
                {sourceLabel}
              </div>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="w-10 h-10 flex items-center justify-center text-[var(--text-primary)] hover:text-[#FF3131] cursor-pointer"
                aria-label="Track actions menu"
              >
                <MoreVerticalIcon size={20} />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setMenuOpen(false)} />
                  <div
                    className="absolute right-0 top-11 z-40 w-52 bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-medium"
                    style={{ boxShadow: 'var(--surface-shadow)' }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenPlaylistModal(currentTrack.id);
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                    >
                      Add to Playlist
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addToQueue(currentTrack.id, true);
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                    >
                      Play Next
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        startRadio({ seedGenre: currentTrack.genre, seedArtistId: currentTrack.artistId });
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                    >
                      Start Track Radio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate({ name: 'artist', artistId: currentTrack.artistId });
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                    >
                      View Artist Page
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate({ name: 'album', albumId: currentTrack.albumId });
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                    >
                      View Album
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate({ name: 'settings' });
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FF3131] hover:text-white cursor-pointer"
                    >
                      Equalizer & Audio
                    </button>
                  </div>
                </>
              )}
            </div>
          </header>

          {/* 2. Real Album Cover Art */}
          <div className="my-3 flex flex-col items-center">
            <div className="w-full max-w-[340px] sm:max-w-[370px] relative">
              <div style={{ boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)' }}>
                <CoverArt
                  albumId={currentTrack.albumId}
                  seed={currentTrack.coverSeed}
                  title={currentTrack.title}
                  size="full"
                  isLocal={currentTrack.isLocal}
                />
              </div>

              {radioReason && (
                <div className="mt-3 px-3 py-1.5 bg-[var(--bg-surface)]/85 backdrop-blur-xs border-l-2 border-[#FF3131] text-[11px] flex items-center justify-between">
                  <span className="text-[#FF3131] font-semibold truncate">{radioReason.reason}</span>
                  <span className="text-[var(--text-muted)] tabular-nums ml-2">{radioReason.score}%</span>
                </div>
              )}

              <SpectrumVisualizer isPlaying={isPlaying} bars={32} height={14} className="mt-3 opacity-80" />
            </div>
          </div>

          {/* 3. Song Title + Artist (Left) & Frameless Bookmark (Right) */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight truncate">{currentTrack.title}</h2>
              <button
                type="button"
                onClick={() => navigate({ name: 'artist', artistId: currentTrack.artistId })}
                className="text-sm sm:text-base text-[var(--text-secondary)] hover:text-[#FF3131] truncate cursor-pointer"
              >
                {currentTrack.artistName}
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleSave(currentTrack.id)}
              className={`w-10 h-10 shrink-0 flex items-center justify-center cursor-pointer transition-colors ${
                isSaved
                  ? 'text-[#FF3131]'
                  : 'text-[var(--text-secondary)] hover:text-[#FF3131]'
              }`}
              aria-label={isSaved ? 'Remove bookmark' : 'Bookmark song'}
              title="Bookmark Song"
            >
              <BookmarkIcon size={24} filled={isSaved} />
            </button>
          </div>

          {/* 4. Sleek Scrubber & Timestamps (1:00 ... 3:29) */}
          <div className="mb-4">
            <div
              ref={scrubberRef}
              onClick={(e) => handleScrubPointer(e.clientX)}
              onPointerDown={(e) => handleScrubPointer(e.clientX)}
              className="group relative h-[4px] hover:h-[6px] transition-all w-full bg-[var(--bg-elevated)] cursor-pointer select-none"
              role="slider"
              aria-label="Track progress"
              aria-valuemin={0}
              aria-valuemax={currentTrack.duration}
              aria-valuenow={Math.round(currentTime)}
            >
              <div className="h-full bg-[#FF3131]" style={{ width: `${progressPct}%` }} />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-2.5 h-3.5 bg-[var(--text-primary)] opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ left: `calc(${progressPct}% - 5px)` }}
              />
            </div>

            <div className="flex items-center justify-between mt-2 text-xs tabular-nums text-[var(--text-muted)]">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(currentTrack.duration)}</span>
            </div>
          </div>

          {/* 5. Primary Transport Row: ↓ (Red) | ◁| | [ || ] | |▷ | ↑ (Green) */}
          <div className="flex items-center justify-between px-1 mb-3">
            {/* Downvote RED */}
            <button
              type="button"
              onClick={() => toggleVote(currentTrack.id, -1)}
              className={`w-11 h-11 flex items-center justify-center cursor-pointer transition-colors ${
                vote === -1
                  ? 'bg-[#FF3131] text-white'
                  : 'text-[#FF3131] hover:bg-[var(--downvote-red-tint)]'
              }`}
              aria-label="Downvote song"
              title="Downvote (Red)"
            >
              <DownvoteArrowIcon size={24} filled={vote === -1} />
            </button>

            {/* Previous */}
            <button
              type="button"
              onClick={prevTrack}
              className="w-11 h-11 flex items-center justify-center text-[var(--text-primary)] hover:text-[#FF3131] cursor-pointer"
              aria-label="Previous song"
            >
              <PrevTrackIcon size={24} />
            </button>

            {/* Center Square Play / Pause Button */}
            <button
              type="button"
              onClick={togglePlay}
              className="w-16 h-16 bg-[#FF3131] text-white hover:bg-[var(--cutly-red-hover)] flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <PauseIcon size={30} /> : <PlayIcon size={30} />}
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={nextTrack}
              className="w-11 h-11 flex items-center justify-center text-[var(--text-primary)] hover:text-[#FF3131] cursor-pointer"
              aria-label="Next song"
            >
              <NextTrackIcon size={24} />
            </button>

            {/* Upvote GREEN */}
            <button
              type="button"
              onClick={() => toggleVote(currentTrack.id, 1)}
              className={`w-11 h-11 flex items-center justify-center cursor-pointer transition-colors ${
                vote === 1
                  ? 'bg-[#22C55E] text-[#08080B]'
                  : 'text-[var(--upvote-green)] hover:bg-[var(--upvote-green-tint)]'
              }`}
              aria-label="Upvote song"
              title="Upvote (Green)"
            >
              <UpvoteArrowIcon size={24} filled={vote === 1} />
            </button>
          </div>

          {/* 6. Shuffle & Loop Below Transport */}
          <div className="flex items-center justify-center gap-16 mb-5">
            <button
              type="button"
              onClick={toggleShuffle}
              className={`relative p-2 flex flex-col items-center cursor-pointer transition-colors ${
                shuffle
                  ? 'text-[#FF3131]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Shuffle"
              title="Shuffle"
            >
              <ShuffleIcon size={20} />
              {shuffle && <span className="w-4 h-[2px] bg-[#FF3131] mt-1" />}
            </button>

            <button
              type="button"
              onClick={cycleRepeat}
              className={`relative p-2 flex flex-col items-center cursor-pointer transition-colors ${
                repeatMode !== 'off'
                  ? 'text-[#FF3131]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Loop"
              title="Loop / Repeat"
            >
              <LoopIcon size={20} mode={repeatMode} />
              {repeatMode !== 'off' && <span className="w-4 h-[2px] bg-[#FF3131] mt-1" />}
            </button>
          </div>

          {/* 7. Bottom Row: Up Next | Lyrics | Artist */}
          <div className="grid grid-cols-3 border-t border-[var(--border-subtle)] pt-1">
            {(
              [
                { id: 'upnext', label: 'Up Next' },
                { id: 'lyrics', label: 'Lyrics' },
                { id: 'artist', label: 'Artist' },
              ] as const
            ).map((tab) => {
              const isActive = nowPlayingTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setNowPlayingTab(tab.id);
                    setMobileDrawerOpen(true);
                  }}
                  className={`relative py-3 text-xs sm:text-sm font-semibold tracking-tight cursor-pointer transition-colors ${
                    isActive
                      ? 'text-[var(--text-primary)] lg:text-[#FF3131]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span className="hidden lg:block absolute bottom-0 left-6 right-6 h-[2px] bg-[#FF3131]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN (DESKTOP): Live Up Next / Lyrics / Artist Panel */}
        <div className="hidden lg:flex lg:col-span-6 flex-col bg-[var(--bg-surface)]/80 backdrop-blur-md border border-[var(--border-subtle)] p-6 h-full overflow-hidden">
          {renderPanelContent()}
        </div>
      </div>

      {/* MOBILE DRAWER OVERLAY for Up Next / Lyrics / Artist */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/75 flex flex-col justify-end">
          <div className="h-[78vh] bg-[var(--bg-surface)] border-t-2 border-[#FF3131] flex flex-col p-4">
            <div className="flex items-center justify-between mb-3 border-b border-[var(--border-subtle)] pb-2">
              <div className="grid grid-cols-3 gap-1 flex-1 mr-3">
                {(['upnext', 'lyrics', 'artist'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setNowPlayingTab(t)}
                    className={`py-2 text-xs font-semibold uppercase cursor-pointer ${
                      nowPlayingTab === t
                        ? 'bg-[#FF3131] text-white'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {t === 'upnext' ? 'Up Next' : t === 'lyrics' ? 'Lyrics' : 'Artist'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="w-9 h-9 flex items-center justify-center text-[var(--text-secondary)] hover:text-[#FF3131] cursor-pointer"
                aria-label="Close panel"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{renderPanelContent()}</div>
          </div>
        </div>
      )}
    </div>
  );
};
