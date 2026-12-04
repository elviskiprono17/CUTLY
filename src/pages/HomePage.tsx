import React from 'react';
import { CoverArt, getAlbumCoverUrl } from '../components/CoverArt';
import { BoltIcon, PlayIcon, RadioIcon, ShuffleIcon } from '../components/Icons';
import { TrackRow } from '../components/TrackRow';
import { usePlayer } from '../context/PlayerContext';
import { ALBUMS, ARTISTS, formatPlays } from '../data/catalog';

interface HomePageProps {
  onOpenPlaylistModal: (trackId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onOpenPlaylistModal }) => {
  const {
    tracks,
    playlists,
    recentIds,
    getTrack,
    playTrack,
    playPlaylist,
    startRadio,
    navigate,
    openNowPlaying,
    currentTrack,
    isPlaying,
    tasteProfile,
  } = usePlayer();

  const topUsaPlaylist = playlists[0];
  const topUsaTracks = topUsaPlaylist.trackIds
    .map((id) => getTrack(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const recentTracks = recentIds
    .slice(0, 4)
    .map((id) => getTrack(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const heroBg = getAlbumCoverUrl(currentTrack.albumId) ?? '/covers/crimson-grid.png';

  return (
    <div className="space-y-9">
      {/* HERO GRID: ATMOSPHERIC RADIO HERO + ACTIVE DECK */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Radio Hero with atmospheric cover backdrop */}
        <div className="lg:col-span-8 relative overflow-hidden bg-[#0E0E13] text-white p-6 sm:p-7 flex flex-col justify-between min-h-[240px]">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-35 scale-105"
            style={{ backgroundImage: `url(${heroBg})` }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgba(8,8,11,0.95) 0%, rgba(8,8,11,0.78) 55%, rgba(255,49,49,0.28) 100%)',
            }}
          />

          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#FF3131] text-white text-[10px] font-bold tracking-widest uppercase mb-3 cut-chamfer-sm">
              <RadioIcon size={13} />
              <span>CUTLY Personal Radio</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.05] mb-2.5">
              Your taste in shuffle.
              <span className="block text-[#FF3131]">Sharp new discoveries.</span>
            </h1>

            <p className="text-sm text-white/75 mb-5 max-w-lg">
              Every green upvote (<span className="text-[#22C55E] font-bold">↑</span>), red downvote (
              <span className="text-[#FF3131] font-bold">↓</span>), and bookmark tunes your live Radio stream with fresh songs matching your sound.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => startRadio()}
              className="px-5 py-3 bg-[#FF3131] text-white text-xs font-bold tracking-wider uppercase flex items-center gap-2 hover:bg-[var(--cutly-red-hover)] cursor-pointer cut-chamfer-sm"
            >
              <RadioIcon size={15} />
              Launch My Radio
            </button>

            <button
              type="button"
              onClick={() => navigate({ name: 'radio' })}
              className="px-4 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-xs text-white text-xs font-semibold tracking-wide uppercase cursor-pointer transition-colors"
            >
              Tune Mix →
            </button>

            <div className="ml-auto hidden sm:flex items-center gap-1.5 text-[11px] text-white/70">
              <span>Taste:</span>
              {tasteProfile.topGenres.slice(0, 2).map((g) => (
                <span key={g.genre} className="px-2 py-0.5 bg-white/10 text-white font-medium">
                  {g.genre}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Active Deck Card */}
        <div
          className="lg:col-span-4 bg-[var(--bg-surface)] p-5 flex flex-col justify-between relative overflow-hidden"
          style={{ boxShadow: 'var(--surface-shadow)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#FF3131] flex items-center gap-1.5">
              <BoltIcon size={13} />
              {isPlaying ? 'Now Playing' : 'Ready on Deck'}
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">Top Songs - USA</span>
          </div>

          <div className="flex items-center gap-3.5 my-1">
            <CoverArt
              albumId={currentTrack.albumId}
              seed={currentTrack.coverSeed}
              title={currentTrack.title}
              size="md"
              isPlaying={isPlaying}
              isLocal={currentTrack.isLocal}
            />
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--text-muted)] truncate">
                {currentTrack.genre} · {currentTrack.year}
              </div>
              <div className="text-lg font-bold tracking-tight truncate">{currentTrack.title}</div>
              <div className="text-sm text-[var(--text-secondary)] truncate">{currentTrack.artistName}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              type="button"
              onClick={() => openNowPlaying()}
              className="py-2.5 px-3 bg-[#FF3131] text-white text-xs font-bold uppercase hover:bg-[var(--cutly-red-hover)] cursor-pointer"
            >
              Open Player
            </button>
            <button
              type="button"
              onClick={() => playPlaylist(topUsaPlaylist.id, true)}
              className="py-2.5 px-3 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShuffleIcon size={13} />
              Shuffle USA
            </button>
          </div>
        </div>
      </section>

      {/* TOP SONGS - USA */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 mb-3 border-b border-[var(--border-subtle)]">
          <div>
            <span className="text-[10px] tracking-widest text-[#FF3131] font-bold uppercase">
              {topUsaPlaylist.tag}
            </span>
            <h2 className="text-2xl font-black tracking-tight">{topUsaPlaylist.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => playPlaylist(topUsaPlaylist.id, false)}
              className="px-4 py-2 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1.5 hover:bg-[var(--cutly-red-hover)] cursor-pointer"
            >
              <PlayIcon size={12} />
              Play Chart
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'playlist', playlistId: topUsaPlaylist.id })}
              className="px-3.5 py-2 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase cursor-pointer"
            >
              See All ({topUsaTracks.length})
            </button>
          </div>
        </div>

        <div className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {topUsaTracks.slice(0, 6).map((track, idx) => (
            <TrackRow
              key={track.id}
              track={track}
              index={idx}
              queueIds={topUsaPlaylist.trackIds}
              sourceLabel={topUsaPlaylist.title}
              sourcePlaylistId={topUsaPlaylist.id}
              badgeText={idx === 0 ? '#1 USA' : undefined}
              onOpenPlaylistModal={onOpenPlaylistModal}
            />
          ))}
        </div>
      </section>

      {/* CURATED PLAYLISTS (Modern streaming shelf cards with hover play button) */}
      <section>
        <div className="flex items-center justify-between pb-2 mb-4">
          <h2 className="text-xl font-black tracking-tight">Curated Stations & Mixes</h2>
          <span className="text-xs text-[var(--text-muted)]">{playlists.length} playlists</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {playlists.slice(1, 5).map((pl) => {
            const firstTrack = getTrack(pl.trackIds[0]) ?? tracks[0];
            return (
              <div
                key={pl.id}
                className="group bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] p-3.5 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="relative mb-3">
                    <button
                      type="button"
                      onClick={() => navigate({ name: 'playlist', playlistId: pl.id })}
                      className="w-full cursor-pointer block"
                    >
                      <CoverArt
                        albumId={firstTrack.albumId}
                        seed={firstTrack.coverSeed}
                        title={pl.title}
                        size="full"
                        showBadge={pl.tag}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => playPlaylist(pl.id, false)}
                      className="absolute bottom-2.5 right-2.5 w-10 h-10 bg-[#FF3131] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all cursor-pointer shadow-lg"
                      aria-label={`Play ${pl.title}`}
                    >
                      <PlayIcon size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate({ name: 'playlist', playlistId: pl.id })}
                    className="font-bold text-sm sm:text-base tracking-tight hover:text-[#FF3131] text-left cursor-pointer block truncate w-full"
                  >
                    {pl.title}
                  </button>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2">{pl.subtitle}</p>
                </div>

                <div className="mt-3 text-[11px] text-[var(--text-muted)]">
                  {pl.trackIds.length} tracks
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* RECENTLY PLAYED + ARTISTS & ALBUMS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <div className="flex items-center justify-between pb-2 mb-3">
            <h2 className="text-lg font-black tracking-tight">Jump Back In</h2>
            <button
              type="button"
              onClick={() => navigate({ name: 'library' })}
              className="text-xs font-semibold text-[#FF3131] hover:underline cursor-pointer"
            >
              Library →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {recentTracks.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => playTrack(tr.id)}
                className="group flex items-center gap-3 p-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer transition-colors"
              >
                <CoverArt albumId={tr.albumId} seed={tr.coverSeed} title={tr.title} size="sm" isLocal={tr.isLocal} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm truncate group-hover:text-[#FF3131]">{tr.title}</div>
                  <div className="text-xs text-[var(--text-secondary)] truncate">{tr.artistName}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">{formatPlays(tr.plays)} plays</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex items-center justify-between pb-2 mb-3">
            <h2 className="text-lg font-black tracking-tight">Featured Releases & Artists</h2>
            <button
              type="button"
              onClick={() => navigate({ name: 'search' })}
              className="text-xs font-semibold text-[#FF3131] hover:underline cursor-pointer"
            >
              Explore →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {ALBUMS.slice(0, 3).map((alb) => (
              <button
                key={alb.id}
                type="button"
                onClick={() => navigate({ name: 'album', albumId: alb.id })}
                className="group p-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer transition-colors"
              >
                <CoverArt albumId={alb.id} seed={alb.coverSeed} title={alb.title} size="full" className="mb-2" />
                <div className="font-bold text-xs truncate group-hover:text-[#FF3131]">{alb.title}</div>
                <div className="text-[11px] text-[var(--text-secondary)] truncate">{alb.artistName}</div>
              </button>
            ))}

            {ARTISTS.slice(0, 3).map((artist) => (
              <button
                key={artist.id}
                type="button"
                onClick={() => navigate({ name: 'artist', artistId: artist.id })}
                className="p-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer transition-colors border-t-2"
                style={{ borderTopColor: artist.bannerColor }}
              >
                <div className="font-bold text-sm truncate">{artist.name}</div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">{artist.genres[0]}</div>
                <div className="text-[10px] font-semibold text-[#FF3131] mt-1">
                  {artist.monthlyListeners} listeners
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
