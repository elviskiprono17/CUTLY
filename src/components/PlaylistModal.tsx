import React, { useState } from 'react';
import { usePlayer } from '../context/PlayerContext';
import { CheckIcon, CloseIcon, PlusIcon } from './Icons';

interface PlaylistModalProps {
  trackId: string | null;
  onClose: () => void;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({ trackId, onClose }) => {
  const { playlists, addTrackToPlaylist, createPlaylist, getTrack } = usePlayer();
  const [newTitle, setNewTitle] = useState('');

  if (!trackId) return null;
  const track = getTrack(trackId);
  const userPlaylists = playlists.filter((p) => !p.isSystem);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createPlaylist(newTitle.trim(), 'Custom CUTLY Mix', trackId);
    setNewTitle('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] p-5"
        style={{ boxShadow: 'var(--surface-shadow)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 mb-4">
          <div>
            <p className="text-[10px] font-semibold tracking-widest text-[#FF3131] uppercase">Add to Playlist</p>
            <h3 className="font-bold text-base truncate">{track?.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-[#FF3131] cursor-pointer"
            aria-label="Close"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        <form onSubmit={handleCreate} className="flex gap-2 mb-4">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="New playlist name..."
            className="flex-1 px-3 py-2 bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm focus:outline-none focus:border-[#FF3131]"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#FF3131] text-white font-semibold text-xs uppercase flex items-center gap-1.5 hover:bg-[var(--cutly-red-hover)] cursor-pointer"
          >
            <PlusIcon size={14} />
            Create
          </button>
        </form>

        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {userPlaylists.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-6 text-center bg-[var(--bg-primary)]">
              No custom playlists yet — create one above.
            </p>
          ) : (
            userPlaylists.map((pl) => {
              const hasTrack = pl.trackIds.includes(trackId);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    if (!hasTrack) {
                      addTrackToPlaylist(pl.id, trackId);
                      onClose();
                    }
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 bg-[var(--bg-primary)] hover:bg-[var(--bg-hover)] text-left cursor-pointer"
                >
                  <div>
                    <div className="font-semibold text-sm">{pl.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{pl.trackIds.length} tracks</div>
                  </div>
                  {hasTrack ? (
                    <span className="text-xs font-semibold text-[var(--upvote-green)] flex items-center gap-1">
                      <CheckIcon size={14} /> Added
                    </span>
                  ) : (
                    <span className="text-xs font-semibold text-[#FF3131]">+ Add</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
