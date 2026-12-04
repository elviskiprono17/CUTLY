import React, { useMemo, useState } from 'react';
import { CoverArt } from '../components/CoverArt';
import { CloseIcon, RadioIcon, SearchIcon } from '../components/Icons';
import { TrackRow } from '../components/TrackRow';
import { usePlayer } from '../context/PlayerContext';
import { ALBUMS, ARTISTS } from '../data/catalog';
import { ALL_GENRES } from '../radio/tasteEngine';
import { Genre } from '../types/music';

interface SearchPageProps {
  onOpenPlaylistModal: (trackId: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({ onOpenPlaylistModal }) => {
  const { tracks, playlists, getTrack, navigate, startRadio } = usePlayer();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'tracks' | 'artists' | 'albums' | 'playlists'>('all');
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);

  const q = query.trim().toLowerCase();

  const matchingTracks = useMemo(() => {
    return tracks.filter((t) => {
      if (selectedGenre && t.genre !== selectedGenre) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.artistName.toLowerCase().includes(q) ||
        t.albumTitle.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.mood.toLowerCase().includes(q) ||
        t.lyrics.some((l) => l.text.toLowerCase().includes(q))
      );
    });
  }, [q, selectedGenre, tracks]);

  const matchingArtists = useMemo(
    () =>
      ARTISTS.filter(
        (a) =>
          (!selectedGenre || a.genres.includes(selectedGenre)) &&
          (!q || a.name.toLowerCase().includes(q) || a.genres.some((g) => g.toLowerCase().includes(q)))
      ),
    [q, selectedGenre]
  );

  const matchingAlbums = useMemo(
    () =>
      ALBUMS.filter(
        (a) =>
          (!selectedGenre || a.genre === selectedGenre) &&
          (!q || a.title.toLowerCase().includes(q) || a.artistName.toLowerCase().includes(q))
      ),
    [q, selectedGenre]
  );

  const matchingPlaylists = useMemo(
    () =>
      playlists.filter(
        (p) => !q || p.title.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q)
      ),
    [playlists, q]
  );

  return (
    <div className="space-y-7">
      {/* Search Bar */}
      <div className="bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-3 bg-[var(--bg-primary)] px-3.5 py-2.5 border-b-2 border-[var(--border-subtle)] focus-within:border-[#FF3131]">
          <SearchIcon size={19} className="text-[#FF3131] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs, artists, lyrics, moods, genres..."
            className="flex-1 bg-transparent text-sm sm:text-base focus:outline-none"
          />
          {(query || selectedGenre) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedGenre(null);
              }}
              className="px-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[#FF3131] flex items-center gap-1 cursor-pointer"
            >
              <CloseIcon size={12} />
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {(['all', 'tracks', 'artists', 'albums', 'playlists'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                filter === tab
                  ? 'bg-[#FF3131] text-white'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Browse Genres */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-black text-lg tracking-tight">Browse Genres</h2>
          {selectedGenre && (
            <button
              type="button"
              onClick={() => startRadio({ seedGenre: selectedGenre })}
              className="px-3 py-1.5 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <RadioIcon size={13} />
              Start {selectedGenre} Radio
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {ALL_GENRES.map((genre, i) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(active ? null : genre)}
                className={`p-3.5 text-left cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#FF3131] text-white'
                    : 'bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <div className="text-[10px] opacity-65 font-semibold uppercase">0{i + 1} · Genre</div>
                <div className="font-bold text-sm mt-0.5">{genre}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Tracks */}
      {(filter === 'all' || filter === 'tracks') && (
        <section>
          <h2 className="font-black text-lg mb-3">Tracks ({matchingTracks.length})</h2>
          {matchingTracks.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-8 text-center bg-[var(--bg-surface)]">
              No matching tracks found.
            </p>
          ) : (
            <div className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {matchingTracks.map((tr, i) => (
                <TrackRow
                  key={tr.id}
                  track={tr}
                  index={i}
                  queueIds={matchingTracks.map((x) => x.id)}
                  sourceLabel={selectedGenre ? `${selectedGenre} Search` : 'Search Results'}
                  onOpenPlaylistModal={onOpenPlaylistModal}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Artists */}
      {(filter === 'all' || filter === 'artists') && matchingArtists.length > 0 && (
        <section>
          <h2 className="font-black text-lg mb-3">Artists ({matchingArtists.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {matchingArtists.map((artist) => (
              <button
                key={artist.id}
                type="button"
                onClick={() => navigate({ name: 'artist', artistId: artist.id })}
                className="p-3.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer border-t-2 transition-colors"
                style={{ borderTopColor: artist.bannerColor }}
              >
                <div className="font-bold text-sm truncate">{artist.name}</div>
                <div className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                  {artist.genres.join(' · ')}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Albums */}
      {(filter === 'all' || filter === 'albums') && matchingAlbums.length > 0 && (
        <section>
          <h2 className="font-black text-lg mb-3">Albums & Singles ({matchingAlbums.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {matchingAlbums.map((alb) => (
              <button
                key={alb.id}
                type="button"
                onClick={() => navigate({ name: 'album', albumId: alb.id })}
                className="group p-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer transition-colors"
              >
                <CoverArt albumId={alb.id} seed={alb.coverSeed} title={alb.title} size="full" className="mb-2" />
                <div className="font-bold text-sm truncate group-hover:text-[#FF3131]">{alb.title}</div>
                <div className="text-xs text-[var(--text-secondary)] truncate">{alb.artistName}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Playlists */}
      {(filter === 'all' || filter === 'playlists') && matchingPlaylists.length > 0 && (
        <section>
          <h2 className="font-black text-lg mb-3">Playlists ({matchingPlaylists.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {matchingPlaylists.map((pl) => {
              const first = getTrack(pl.trackIds[0]) ?? tracks[0];
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => navigate({ name: 'playlist', playlistId: pl.id })}
                  className="p-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer flex items-center gap-3 transition-colors"
                >
                  <CoverArt albumId={first.albumId} seed={first.coverSeed} title={pl.title} size="md" />
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#FF3131] font-bold uppercase">{pl.tag}</div>
                    <div className="font-bold text-base truncate">{pl.title}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{pl.trackIds.length} tracks</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
