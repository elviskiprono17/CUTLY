import React, { useRef, useState } from 'react';
import { CoverArt } from '../components/CoverArt';
import {
  BookmarkIcon,
  DownvoteArrowIcon,
  PlayIcon,
  PlusIcon,
  RadioIcon,
  TrashIcon,
  UploadIcon,
  UpvoteArrowIcon,
} from '../components/Icons';
import { TrackRow } from '../components/TrackRow';
import { usePlayer } from '../context/PlayerContext';
import { ARTISTS } from '../data/catalog';

interface LibraryPageProps {
  onOpenPlaylistModal: (trackId: string) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ onOpenPlaylistModal }) => {
  const {
    tracks,
    playlists,
    savedIds,
    votes,
    followedArtistIds,
    recentIds,
    getTrack,
    createPlaylist,
    deletePlaylist,
    playPlaylist,
    navigate,
    toggleVote,
    importLocalAudio,
    startRadio,
  } = usePlayer();

  const [tab, setTab] = useState<'saved' | 'upvoted' | 'playlists' | 'artists' | 'recent' | 'downvoted'>('saved');
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const savedTracks = savedIds.map((id) => getTrack(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
  const upvotedTracks = tracks.filter((t) => votes[t.id] === 1);
  const downvotedTracks = tracks.filter((t) => votes[t.id] === -1);
  const recentTracks = recentIds.map((id) => getTrack(id)).filter((t): t is NonNullable<typeof t> => Boolean(t));
  const followedArtists = ARTISTS.filter((a) => followedArtistIds.includes(a.id));

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName.trim());
    setNewPlaylistName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <span className="text-[10px] tracking-widest text-[#FF3131] font-bold uppercase">
            Personal Collection
          </span>
          <h1 className="text-3xl font-black tracking-tight">Your Library</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                importLocalAudio(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <UploadIcon size={14} />
            Import Audio
          </button>

          <button
            type="button"
            onClick={() => startRadio()}
            className="px-4 py-2.5 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <RadioIcon size={14} />
            Taste Radio
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'saved', label: `Bookmarked (${savedTracks.length})` },
          { id: 'upvoted', label: `Upvoted ↑ (${upvotedTracks.length})` },
          { id: 'playlists', label: `Playlists (${playlists.length})` },
          { id: 'artists', label: `Artists (${followedArtists.length})` },
          { id: 'recent', label: `Recent (${recentTracks.length})` },
          { id: 'downvoted', label: `Downvoted ↓ (${downvotedTracks.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-3.5 py-2 text-xs font-semibold uppercase cursor-pointer ${
              tab === item.id
                ? 'bg-[#FF3131] text-white'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'saved' && (
        <section className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {savedTracks.length === 0 ? (
            <div className="p-10 text-center">
              <BookmarkIcon size={28} className="mx-auto mb-2 text-[var(--text-muted)]" />
              <p className="text-xs text-[var(--text-muted)]">
                No bookmarked tracks yet. Tap the bookmark ribbon on any song.
              </p>
            </div>
          ) : (
            savedTracks.map((tr, i) => (
              <TrackRow
                key={tr.id}
                track={tr}
                index={i}
                queueIds={savedTracks.map((x) => x.id)}
                sourceLabel="Bookmarked Songs"
                onOpenPlaylistModal={onOpenPlaylistModal}
              />
            ))
          )}
        </section>
      )}

      {tab === 'upvoted' && (
        <section className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {upvotedTracks.length === 0 ? (
            <div className="p-10 text-center">
              <UpvoteArrowIcon size={28} className="mx-auto mb-2 text-[var(--upvote-green)]" />
              <p className="text-xs text-[var(--text-muted)]">
                No upvoted tracks yet. Tap the green up arrow to train your Radio.
              </p>
            </div>
          ) : (
            upvotedTracks.map((tr, i) => (
              <TrackRow
                key={tr.id}
                track={tr}
                index={i}
                queueIds={upvotedTracks.map((x) => x.id)}
                sourceLabel="Upvoted Favorites"
                onOpenPlaylistModal={onOpenPlaylistModal}
              />
            ))
          )}
        </section>
      )}

      {tab === 'playlists' && (
        <section className="space-y-5">
          <form onSubmit={handleCreatePlaylist} className="flex flex-col sm:flex-row gap-2 bg-[var(--bg-surface)] p-3">
            <input
              type="text"
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              placeholder="Create new playlist..."
              className="flex-1 px-3 py-2 bg-[var(--bg-primary)] border-b border-[var(--border-subtle)] focus:border-[#FF3131] text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlusIcon size={14} />
              New Playlist
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlists.map((pl) => {
              const first = getTrack(pl.trackIds[0]) ?? tracks[0];
              return (
                <div
                  key={pl.id}
                  className="bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] p-4 flex flex-col justify-between transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <CoverArt albumId={first.albumId} seed={first.coverSeed} title={pl.title} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold text-[#FF3131] uppercase">{pl.tag}</div>
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'playlist', playlistId: pl.id })}
                        className="font-bold text-base text-left hover:text-[#FF3131] cursor-pointer block truncate w-full"
                      >
                        {pl.title}
                      </button>
                      <div className="text-xs text-[var(--text-muted)] mt-1">{pl.trackIds.length} tracks</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => playPlaylist(pl.id)}
                      className="px-3 py-1.5 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1 cursor-pointer"
                    >
                      <PlayIcon size={12} />
                      Play
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => navigate({ name: 'playlist', playlistId: pl.id })}
                        className="px-2.5 py-1.5 bg-[var(--bg-elevated)] text-xs font-semibold uppercase cursor-pointer"
                      >
                        Open
                      </button>
                      {!pl.isSystem && (
                        <button
                          type="button"
                          onClick={() => deletePlaylist(pl.id)}
                          className="w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-[#FF3131] cursor-pointer"
                          aria-label={`Delete ${pl.title}`}
                        >
                          <TrashIcon size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'artists' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {followedArtists.length === 0 ? (
            <div className="col-span-full p-8 bg-[var(--bg-surface)] text-center text-xs text-[var(--text-muted)]">
              No followed artists yet.
            </div>
          ) : (
            followedArtists.map((artist) => (
              <div
                key={artist.id}
                className="bg-[var(--bg-surface)] p-4 flex flex-col justify-between border-t-2"
                style={{ borderTopColor: artist.bannerColor }}
              >
                <div>
                  <h3 className="font-bold text-lg">{artist.name}</h3>
                  <div className="text-xs text-[var(--text-muted)]">
                    {artist.monthlyListeners} listeners · {artist.genres.join(', ')}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => navigate({ name: 'artist', artistId: artist.id })}
                    className="flex-1 py-2 bg-[var(--bg-elevated)] text-xs font-semibold uppercase hover:text-[#FF3131] cursor-pointer"
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => startRadio({ seedArtistId: artist.id })}
                    className="flex-1 py-2 bg-[#FF3131] text-white text-xs font-bold uppercase cursor-pointer"
                  >
                    Radio
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {tab === 'recent' && (
        <section className="bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
          {recentTracks.map((tr, i) => (
            <TrackRow
              key={tr.id}
              track={tr}
              index={i}
              queueIds={recentTracks.map((x) => x.id)}
              sourceLabel="Recently Played"
              onOpenPlaylistModal={onOpenPlaylistModal}
            />
          ))}
        </section>
      )}

      {tab === 'downvoted' && (
        <section className="space-y-2">
          {downvotedTracks.length === 0 ? (
            <div className="p-10 bg-[var(--bg-surface)] text-center">
              <DownvoteArrowIcon size={28} className="mx-auto mb-2 text-[#FF3131]" />
              <p className="text-xs text-[var(--text-muted)]">
                No downvoted tracks. Tracks downvoted with the red arrow are filtered out of Radio.
              </p>
            </div>
          ) : (
            downvotedTracks.map((tr) => (
              <div
                key={tr.id}
                className="flex items-center justify-between gap-3 p-3 bg-[var(--bg-surface)] border-l-2 border-[#FF3131]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CoverArt albumId={tr.albumId} seed={tr.coverSeed} title={tr.title} size="sm" isLocal={tr.isLocal} />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{tr.title}</div>
                    <div className="text-xs text-[var(--text-secondary)] truncate">
                      {tr.artistName} · Excluded from Radio
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleVote(tr.id, -1)}
                  className="px-3 py-1.5 bg-[var(--bg-elevated)] hover:text-[#FF3131] text-xs font-semibold uppercase cursor-pointer"
                >
                  Undo
                </button>
              </div>
            ))
          )}
        </section>
      )}
    </div>
  );
};
