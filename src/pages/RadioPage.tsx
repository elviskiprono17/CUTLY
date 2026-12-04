import React from 'react';
import { CoverArt, getAlbumCoverUrl } from '../components/CoverArt';
import {
  DownvoteArrowIcon,
  PauseIcon,
  PlayIcon,
  RadioIcon,
  ShuffleIcon,
  UpvoteArrowIcon,
} from '../components/Icons';
import { SpectrumVisualizer } from '../components/SpectrumVisualizer';
import { usePlayer } from '../context/PlayerContext';
import { ARTISTS, formatTime } from '../data/catalog';
import { ALL_GENRES } from '../radio/tasteEngine';
import { RadioDiscoveryLevel } from '../types/music';

export const RadioPage: React.FC = () => {
  const {
    isRadioActive,
    radioDiscoveryLevel,
    setRadioDiscoveryLevel,
    radioSeedGenre,
    radioSeedArtistId,
    radioReasons,
    startRadio,
    refreshRadioQueue,
    autoSkipOnDownvote,
    setAutoSkipOnDownvote,
    tasteProfile,
    preferredGenres,
    togglePreferredGenre,
    queue,
    queueIndex,
    currentTrack,
    isPlaying,
    togglePlay,
    playTrack,
    getTrack,
    votes,
    toggleVote,
    openNowPlaying,
  } = usePlayer();

  const discoveryLevels: { id: RadioDiscoveryLevel; title: string; desc: string }[] = [
    {
      id: 'conservative',
      title: 'Familiar',
      desc: '70% your upvoted & saved sound, 30% close discovery',
    },
    {
      id: 'balanced',
      title: 'Balanced Mix',
      desc: '50% your core taste + 50% new tracks in shuffle',
    },
    {
      id: 'deep',
      title: 'Deep Discovery',
      desc: '75% unheard gems & fresh adjacent sounds',
    },
  ];

  const radioQueueTracks = (isRadioActive ? queue.slice(queueIndex) : queue.slice(0, 10))
    .map((id) => getTrack(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const seedArtist = radioSeedArtistId
    ? ARTISTS.find((a) => a.id === radioSeedArtistId)
    : undefined;

  const deckBg = getAlbumCoverUrl(currentTrack.albumId);

  return (
    <div className="space-y-7">
      {/* LIVE RADIO HEADER */}
      <section className="relative overflow-hidden bg-[var(--bg-surface)] p-5 sm:p-6">
        {deckBg && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-10 pointer-events-none"
            style={{ backgroundImage: `url(${deckBg})` }}
          />
        )}

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-[var(--border-subtle)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase cut-chamfer-sm ${
                  isRadioActive ? 'bg-[#FF3131] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {isRadioActive ? 'On Air · Live Shuffle' : 'Standby · Ready to Tune'}
              </span>
              {radioSeedGenre && (
                <span className="px-2 py-0.5 bg-[var(--cutly-red-tint)] text-[#FF3131] text-[10px] font-bold uppercase">
                  Seed: {radioSeedGenre}
                </span>
              )}
              {seedArtist && (
                <span className="px-2 py-0.5 bg-[var(--cutly-red-tint)] text-[#FF3131] text-[10px] font-bold uppercase">
                  Seed: {seedArtist.name}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-black tracking-tight">CUTLY Taste Radio</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Shuffled stream blending your upvoted favorites with smart new music discoveries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => startRadio()}
              className="px-5 py-3 bg-[#FF3131] text-white text-xs font-bold tracking-wider uppercase flex items-center gap-2 hover:bg-[var(--cutly-red-hover)] cursor-pointer cut-chamfer-sm"
            >
              <RadioIcon size={15} />
              {isRadioActive ? 'Shuffle New Mix' : 'Start My Radio'}
            </button>

            {isRadioActive && (
              <button
                type="button"
                onClick={refreshRadioQueue}
                className="px-4 py-3 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase flex items-center gap-2 cursor-pointer"
              >
                <ShuffleIcon size={14} />
                Re-Tune Up Next
              </button>
            )}
          </div>
        </div>

        {/* Live Deck + Discovery Dial */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-[var(--bg-primary)]/90 p-4 flex flex-col justify-between">
            <div className="flex items-center gap-3.5">
              <CoverArt
                albumId={currentTrack.albumId}
                seed={currentTrack.coverSeed}
                title={currentTrack.title}
                size="md"
                isPlaying={isPlaying}
                isLocal={currentTrack.isLocal}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[10px] text-[#FF3131] font-bold uppercase tracking-wider">
                  {isRadioActive ? 'Now On Radio' : 'Current Deck'}
                </div>
                <div className="font-bold text-lg truncate">{currentTrack.title}</div>
                <div className="text-xs text-[var(--text-secondary)] truncate">{currentTrack.artistName}</div>
                {isRadioActive && radioReasons[currentTrack.id] && (
                  <div className="mt-1 text-[11px] text-[var(--text-muted)] truncate">
                    {radioReasons[currentTrack.id].reason}
                  </div>
                )}
              </div>
            </div>

            <SpectrumVisualizer isPlaying={isPlaying} bars={24} height={22} className="my-3" />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleVote(currentTrack.id, 1)}
                  className={`px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    (votes[currentTrack.id] ?? 0) === 1
                      ? 'bg-[#22C55E] text-[#08080B]'
                      : 'bg-[var(--upvote-green-tint)] text-[var(--upvote-green)] hover:bg-[#22C55E] hover:text-[#08080B]'
                  }`}
                >
                  <UpvoteArrowIcon size={14} filled={(votes[currentTrack.id] ?? 0) === 1} />
                  More like this
                </button>
                <button
                  type="button"
                  onClick={() => toggleVote(currentTrack.id, -1)}
                  className={`px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                    (votes[currentTrack.id] ?? 0) === -1
                      ? 'bg-[#FF3131] text-white'
                      : 'bg-[var(--downvote-red-tint)] text-[#FF3131] hover:bg-[#FF3131] hover:text-white'
                  }`}
                >
                  <DownvoteArrowIcon size={14} filled={(votes[currentTrack.id] ?? 0) === -1} />
                  Less
                </button>
              </div>

              <button
                type="button"
                onClick={isRadioActive ? togglePlay : () => startRadio()}
                className="w-10 h-10 bg-[#FF3131] text-white flex items-center justify-center cursor-pointer"
                aria-label="Play or Pause Radio"
              >
                {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Discovery Ratio
                </span>
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoSkipOnDownvote}
                    onChange={(e) => setAutoSkipOnDownvote(e.target.checked)}
                    className="accent-[#FF3131] w-4 h-4 cursor-pointer"
                  />
                  Auto-skip on downvote
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {discoveryLevels.map((lvl) => {
                  const selected = radioDiscoveryLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setRadioDiscoveryLevel(lvl.id)}
                      className={`p-3.5 text-left cursor-pointer transition-colors border-l-2 ${
                        selected
                          ? 'bg-[var(--cutly-red-tint)] border-[#FF3131]'
                          : 'bg-[var(--bg-primary)] border-transparent hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      <div className="text-xs font-bold uppercase flex items-center justify-between">
                        <span>{lvl.title}</span>
                        {selected && <span className="w-2 h-2 bg-[#FF3131]" />}
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">{lvl.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Taste Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 bg-[var(--bg-primary)]">
                <div className="text-[10px] font-semibold text-[var(--upvote-green)] uppercase">Upvotes ↑</div>
                <div className="text-xl font-black mt-0.5">{tasteProfile.upvoteCount}</div>
              </div>
              <div className="p-3 bg-[var(--bg-primary)]">
                <div className="text-[10px] font-semibold text-[#FF3131] uppercase">Downvotes ↓</div>
                <div className="text-xl font-black mt-0.5">{tasteProfile.downvoteCount}</div>
              </div>
              <div className="p-3 bg-[var(--bg-primary)]">
                <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">Bookmarked</div>
                <div className="text-xl font-black mt-0.5">{tasteProfile.savedCount}</div>
              </div>
              <div className="p-3 bg-[var(--bg-primary)]">
                <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">Energy Target</div>
                <div className="text-xl font-black mt-0.5">{Math.round(tasteProfile.preferredEnergy * 100)}%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TASTE DNA + RADIO QUEUE */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[var(--bg-surface)] p-5">
          <div className="pb-3 mb-4 border-b border-[var(--border-subtle)]">
            <h2 className="font-black text-lg">Your Taste DNA</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Pick favorite genres or launch a genre-seeded radio station.
            </p>
          </div>

          <div className="space-y-3.5">
            {ALL_GENRES.map((genre) => {
              const score = tasteProfile.genreScores[genre] ?? 30;
              const isPreferred = preferredGenres.includes(genre);
              return (
                <div key={genre} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => togglePreferredGenre(genre)}
                      className={`px-2.5 py-0.5 font-semibold cursor-pointer ${
                        isPreferred
                          ? 'bg-[#FF3131] text-white'
                          : 'bg-[var(--bg-elevated)] hover:text-[#FF3131]'
                      }`}
                    >
                      {isPreferred ? '★ ' : '+ '}
                      {genre}
                    </button>
                    <button
                      type="button"
                      onClick={() => startRadio({ seedGenre: genre })}
                      className="text-[11px] font-medium text-[#FF3131] hover:underline cursor-pointer"
                    >
                      {score}% · Station →
                    </button>
                  </div>
                  <div className="h-1.5 bg-[var(--bg-elevated)]">
                    <div className="h-full bg-[#FF3131] transition-all" style={{ width: `${score}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border-subtle)]">
            <div>
              <h2 className="font-black text-lg">
                {isRadioActive ? 'Live Shuffled Radio Queue' : 'Taste + Discovery Preview'}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Upvote or downvote tracks to adapt your station in real time.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openNowPlaying('upnext')}
              className="text-xs font-semibold text-[#FF3131] hover:underline cursor-pointer"
            >
              Open Player →
            </button>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {radioQueueTracks.slice(0, 10).map((track, idx) => {
              const reason = radioReasons[track.id];
              const vote = votes[track.id] ?? 0;
              const isCurrent = currentTrack.id === track.id;
              return (
                <div
                  key={`${track.id}-${idx}`}
                  className={`flex items-center gap-3 py-2.5 px-2 transition-colors ${
                    isCurrent
                      ? 'bg-[var(--cutly-red-tint)] border-l-2 border-[#FF3131]'
                      : 'hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => (isCurrent ? togglePlay() : playTrack(track.id))}
                    className="shrink-0 cursor-pointer"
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

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => (isCurrent ? togglePlay() : playTrack(track.id))}
                        className="font-semibold text-sm truncate hover:text-[#FF3131] cursor-pointer"
                      >
                        {track.title}
                      </button>
                      {reason && (
                        <span
                          className={`px-1.5 py-0.5 text-[9px] font-bold uppercase cut-chamfer-sm ${
                            reason.bucket === 'discovery'
                              ? 'bg-[#FF3131] text-white'
                              : reason.bucket === 'wildcard'
                              ? 'bg-[var(--bg-invert)] text-[var(--bg-primary)]'
                              : 'bg-[var(--upvote-green-tint)] text-[var(--upvote-green)]'
                          }`}
                        >
                          {reason.bucket === 'discovery'
                            ? 'Discovery'
                            : reason.bucket === 'wildcard'
                            ? 'New Sound'
                            : 'Your Taste'}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] truncate">
                      {track.artistName} · {track.genre}
                    </div>
                    {reason && (
                      <div className="text-[10px] text-[var(--text-muted)] truncate">
                        {reason.reason} ({reason.score}% match)
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleVote(track.id, 1)}
                      className={`w-8 h-8 flex items-center justify-center cursor-pointer ${
                        vote === 1
                          ? 'bg-[#22C55E] text-[#08080B]'
                          : 'text-[var(--upvote-green)] hover:bg-[var(--upvote-green-tint)]'
                      }`}
                      aria-label="Upvote"
                    >
                      <UpvoteArrowIcon size={15} filled={vote === 1} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleVote(track.id, -1)}
                      className={`w-8 h-8 flex items-center justify-center cursor-pointer ${
                        vote === -1
                          ? 'bg-[#FF3131] text-white'
                          : 'text-[#FF3131] hover:bg-[var(--downvote-red-tint)]'
                      }`}
                      aria-label="Downvote"
                    >
                      <DownvoteArrowIcon size={15} filled={vote === -1} />
                    </button>
                    <span className="hidden sm:inline text-xs tabular-nums text-[var(--text-muted)] w-10 text-right">
                      {formatTime(track.duration)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
