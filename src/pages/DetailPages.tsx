import React from 'react';
import { CoverArt, getAlbumCoverUrl } from '../components/CoverArt';
import { ChevronLeftIcon, PlayIcon, RadioIcon, ShuffleIcon, TrashIcon } from '../components/Icons';
import { TrackRow } from '../components/TrackRow';
import { usePlayer } from '../context/PlayerContext';
import { ALBUMS, ARTISTS, formatTime } from '../data/catalog';

interface DetailProps {
  onOpenPlaylistModal: (trackId: string) => void;
}

export const PlaylistDetailPage: React.FC<DetailProps & { playlistId: string }> = ({
  playlistId,
  onOpenPlaylistModal,
}) => {
  const {
    playlists,
    tracks,
    getTrack,
    playPlaylist,
    navigate,
    removeTrackFromPlaylist,
    startRadio,
  } = usePlayer();

  const playlist = playlists.find((p) => p.id === playlistId);
  if (!playlist) {
    return (
      <div className="p-8 bg-[var(--bg-surface)] text-center">
        <p className="text-sm font-semibold uppercase mb-4">Playlist not found</p>
        <button
          type="button"
          onClick={() => navigate({ name: 'home' })}
          className="px-4 py-2 bg-[#FF3131] text-white text-xs font-bold uppercase cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const plTracks = playlist.trackIds
    .map((id) => getTrack(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const coverTrack = plTracks[0] ?? tracks[0];
  const totalSeconds = plTracks.reduce((sum, t) => sum + t.duration, 0);
  const bgUrl = getAlbumCoverUrl(coverTrack.albumId);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate({ name: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[var(--text-secondary)] hover:text-[#FF3131] cursor-pointer"
      >
        <ChevronLeftIcon size={15} />
        Back
      </button>

      <div className="relative overflow-hidden bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-end">
        {bgUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none"
            style={{ backgroundImage: `url(${bgUrl})`, filter: 'blur(30px)' }}
          />
        )}
        <div className="relative z-10 shrink-0" style={{ boxShadow: 'var(--surface-shadow)' }}>
          <CoverArt albumId={coverTrack.albumId} seed={coverTrack.coverSeed} title={playlist.title} size="lg" />
        </div>
        <div className="relative z-10 flex-1 min-w-0">
          <div className="inline-block px-2 py-0.5 bg-[#FF3131] text-white text-[10px] font-bold uppercase mb-2 cut-chamfer-sm">
            {playlist.tag}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{playlist.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{playlist.subtitle}</p>
          <div className="text-xs text-[var(--text-muted)] mt-2">
            {plTracks.length} tracks · {formatTime(totalSeconds)} total
          </div>

          <div className="flex flex-wrap gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => playPlaylist(playlist.id, false)}
              className="px-5 py-2.5 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <PlayIcon size={14} />
              Play All
            </button>
            <button
              type="button"
              onClick={() => playPlaylist(playlist.id, true)}
              className="px-4 py-2.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <ShuffleIcon size={14} />
              Shuffle
            </button>
            <button
              type="button"
              onClick={() => startRadio({ seedGenre: plTracks[0]?.genre })}
              className="px-4 py-2.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <RadioIcon size={14} />
              Similar Radio
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        {plTracks.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            No tracks in this playlist yet. Use the ⋮ menu on any song to add tracks.
          </div>
        ) : (
          plTracks.map((tr, i) => (
            <div key={tr.id} className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <TrackRow
                  track={tr}
                  index={i}
                  queueIds={playlist.trackIds}
                  sourceLabel={playlist.title}
                  sourcePlaylistId={playlist.id}
                  onOpenPlaylistModal={onOpenPlaylistModal}
                />
              </div>
              {!playlist.isSystem && (
                <button
                  type="button"
                  onClick={() => removeTrackFromPlaylist(playlist.id, tr.id)}
                  className="w-10 h-10 mr-2 flex items-center justify-center text-[var(--text-muted)] hover:text-[#FF3131] cursor-pointer"
                  aria-label="Remove from playlist"
                >
                  <TrashIcon size={15} />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const AlbumDetailPage: React.FC<DetailProps & { albumId: string }> = ({
  albumId,
  onOpenPlaylistModal,
}) => {
  const { tracks, playTrack, navigate, startRadio } = usePlayer();
  const album = ALBUMS.find((a) => a.id === albumId);
  if (!album) {
    return (
      <div className="p-8 bg-[var(--bg-surface)] text-center text-sm uppercase">
        Album not found
      </div>
    );
  }
  const albumTracks = tracks.filter((t) => t.albumId === album.id);
  const queueIds = albumTracks.map((t) => t.id);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate({ name: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[var(--text-secondary)] hover:text-[#FF3131] cursor-pointer"
      >
        <ChevronLeftIcon size={15} />
        Back
      </button>

      <div className="bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-end">
        <div style={{ boxShadow: 'var(--surface-shadow)' }}>
          <CoverArt albumId={album.id} seed={album.coverSeed} title={album.title} size="lg" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] text-[#FF3131] font-bold uppercase mb-1">
            {album.type} · {album.year} · {album.genre}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">{album.title}</h1>
          <button
            type="button"
            onClick={() => navigate({ name: 'artist', artistId: album.artistId })}
            className="text-base font-semibold text-[var(--text-secondary)] hover:text-[#FF3131] mt-1 cursor-pointer"
          >
            {album.artistName}
          </button>

          <div className="flex flex-wrap gap-2.5 mt-4">
            {albumTracks[0] && (
              <button
                type="button"
                onClick={() => playTrack(albumTracks[0].id, { queueIds, sourceLabel: album.title })}
                className="px-5 py-2.5 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
              >
                <PlayIcon size={14} />
                Play {album.type}
              </button>
            )}
            <button
              type="button"
              onClick={() => startRadio({ seedGenre: album.genre, seedArtistId: album.artistId })}
              className="px-4 py-2.5 bg-[var(--bg-elevated)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <RadioIcon size={14} />
              Album Radio
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
        {albumTracks.map((tr, i) => (
          <TrackRow
            key={tr.id}
            track={tr}
            index={i}
            queueIds={queueIds}
            sourceLabel={album.title}
            onOpenPlaylistModal={onOpenPlaylistModal}
          />
        ))}
      </div>
    </div>
  );
};

export const ArtistDetailPage: React.FC<DetailProps & { artistId: string }> = ({
  artistId,
  onOpenPlaylistModal,
}) => {
  const { tracks, playTrack, followedArtistIds, toggleFollowArtist, startRadio, navigate } = usePlayer();
  const artist = ARTISTS.find((a) => a.id === artistId);

  if (!artist) {
    return (
      <div className="p-8 bg-[var(--bg-surface)] text-center text-sm uppercase">
        Artist not found
      </div>
    );
  }

  const artistTracks = tracks.filter((t) => t.artistId === artist.id);
  const artistAlbums = ALBUMS.filter((a) => a.artistId === artist.id);
  const similarArtists = ARTISTS.filter((a) => artist.similarArtistIds.includes(a.id));
  const isFollowed = followedArtistIds.includes(artist.id);
  const heroUrl = artistAlbums[0] ? getAlbumCoverUrl(artistAlbums[0].id) : null;

  return (
    <div className="space-y-7">
      <button
        type="button"
        onClick={() => navigate({ name: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase text-[var(--text-secondary)] hover:text-[#FF3131] cursor-pointer"
      >
        <ChevronLeftIcon size={15} />
        Back
      </button>

      <div
        className="relative overflow-hidden p-6 sm:p-8 text-white"
        style={{ backgroundColor: artist.bannerColor }}
      >
        {heroUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25"
            style={{ backgroundImage: `url(${heroUrl})` }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 100%)' }}
        />

        <div className="relative z-10">
          <div className="text-xs font-semibold uppercase tracking-widest opacity-85">
            {artist.verified ? 'Verified Artist' : 'Artist'} · {artist.origin}
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight mt-1">{artist.name}</h1>
          <div className="text-sm mt-2 opacity-90">
            {artist.monthlyListeners} monthly listeners · {artist.genres.join(' / ')}
          </div>

          <div className="flex flex-wrap gap-2.5 mt-5">
            {artistTracks[0] && (
              <button
                type="button"
                onClick={() =>
                  playTrack(artistTracks[0].id, {
                    queueIds: artistTracks.map((t) => t.id),
                    sourceLabel: artist.name,
                  })
                }
                className="px-5 py-2.5 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
              >
                <PlayIcon size={14} />
                Play Top Tracks
              </button>
            )}
            <button
              type="button"
              onClick={() => startRadio({ seedArtistId: artist.id })}
              className="px-4 py-2.5 bg-white text-[#08080B] text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <RadioIcon size={14} />
              Artist Radio
            </button>
            <button
              type="button"
              onClick={() => toggleFollowArtist(artist.id)}
              className="px-4 py-2.5 bg-black/45 hover:bg-black/65 text-white text-xs font-bold uppercase cursor-pointer"
            >
              {isFollowed ? '✓ Following' : '+ Follow'}
            </button>
          </div>
        </div>
      </div>

      <p className="text-sm text-[var(--text-secondary)] bg-[var(--bg-surface)] p-4 leading-relaxed">
        {artist.bio}
      </p>

      <section>
        <h2 className="font-black text-lg mb-3">Popular Tracks</h2>
        <div className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {artistTracks.map((tr, i) => (
            <TrackRow
              key={tr.id}
              track={tr}
              index={i}
              queueIds={artistTracks.map((x) => x.id)}
              sourceLabel={artist.name}
              onOpenPlaylistModal={onOpenPlaylistModal}
            />
          ))}
        </div>
      </section>

      {artistAlbums.length > 0 && (
        <section>
          <h2 className="font-black text-lg mb-3">Discography</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {artistAlbums.map((alb) => (
              <button
                key={alb.id}
                type="button"
                onClick={() => navigate({ name: 'album', albumId: alb.id })}
                className="group p-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer"
              >
                <CoverArt albumId={alb.id} seed={alb.coverSeed} title={alb.title} size="full" className="mb-2" />
                <div className="font-bold text-sm truncate group-hover:text-[#FF3131]">{alb.title}</div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {alb.year} · {alb.type}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {similarArtists.length > 0 && (
        <section>
          <h2 className="font-black text-lg mb-3">Fans Also Listen To</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {similarArtists.map((sim) => (
              <button
                key={sim.id}
                type="button"
                onClick={() => navigate({ name: 'artist', artistId: sim.id })}
                className="p-4 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-left cursor-pointer border-t-2"
                style={{ borderTopColor: sim.bannerColor }}
              >
                <div className="font-bold text-sm">{sim.name}</div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">{sim.genres.join(' · ')}</div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
