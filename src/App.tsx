import React, { useState } from 'react';
import {
  CutlyLogoBadge,
  HomeIcon,
  InstallIcon,
  LibraryIcon,
  MoonIcon,
  PlayIcon,
  PlusIcon,
  RadioIcon,
  SearchIcon,
  SettingsIcon,
  SunIcon,
} from './components/Icons';
import { NowPlayingView } from './components/NowPlayingView';
import { PersistentPlayerBar } from './components/PersistentPlayerBar';
import { PlaylistModal } from './components/PlaylistModal';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { AlbumDetailPage, ArtistDetailPage, PlaylistDetailPage } from './pages/DetailPages';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { RadioPage } from './pages/RadioPage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';

const AppShell: React.FC = () => {
  const {
    route,
    navigate,
    theme,
    toggleTheme,
    playlists,
    isRadioActive,
    openNowPlaying,
    canInstallPwa,
    triggerPwaInstall,
    tasteProfile,
    toasts,
    createPlaylist,
  } = usePlayer();

  const [playlistModalTrackId, setPlaylistModalTrackId] = useState<string | null>(null);

  const navItems = [
    { id: 'home', label: 'Home', icon: <HomeIcon size={18} filled={route.name === 'home'} /> },
    { id: 'radio', label: 'Radio', icon: <RadioIcon size={18} /> },
    { id: 'search', label: 'Search', icon: <SearchIcon size={18} /> },
    { id: 'library', label: 'Library', icon: <LibraryIcon size={18} /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon size={18} /> },
  ] as const;

  const isNavActive = (id: string) => route.name === id;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex">
      {/* DESKTOP SIDEBAR (Sleek tonal surface, zero harsh white borders) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:left-0 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] z-20 pb-[76px]">
        {/* Brand Header */}
        <div className="px-4 py-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="flex items-center gap-3 cursor-pointer"
          >
            <CutlyLogoBadge size={36} />
            <div className="text-left">
              <div className="text-xl font-black tracking-widest leading-none">CUTLY</div>
              <div className="text-[10px] font-semibold text-[#FF3131] tracking-wider uppercase mt-0.5">
                Music & Radio
              </div>
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-2.5 py-2 space-y-1" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate({ name: item.id })}
                className={`w-full px-3 py-2.5 flex items-center justify-between text-sm font-semibold cursor-pointer transition-colors border-l-3 ${
                  active
                    ? 'border-[#FF3131] bg-[var(--cutly-red-tint)] text-[#FF3131]'
                    : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.id === 'radio' && isRadioActive && (
                  <span className="px-1.5 py-0.5 bg-[#FF3131] text-white text-[9px] font-bold uppercase">
                    LIVE
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2">
            <button
              type="button"
              onClick={() => openNowPlaying()}
              className="w-full px-3.5 py-2.5 bg-[#FF3131] hover:bg-[var(--cutly-red-hover)] text-white text-xs font-bold tracking-wider uppercase flex items-center justify-between cursor-pointer cut-chamfer-sm"
            >
              <span className="flex items-center gap-2">
                <PlayIcon size={14} />
                Now Playing
              </span>
              <span>↗</span>
            </button>
          </div>
        </nav>

        {/* Playlists List */}
        <div className="flex-1 overflow-y-auto px-3 py-3 mt-2 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[10px] font-bold tracking-widest text-[var(--text-muted)] uppercase">
              Playlists
            </span>
            <button
              type="button"
              onClick={() => {
                const id = createPlaylist(`Mix #${playlists.length + 1}`);
                navigate({ name: 'playlist', playlistId: id });
              }}
              className="w-6 h-6 flex items-center justify-center text-[var(--text-muted)] hover:text-[#FF3131] cursor-pointer"
              title="Create Playlist"
              aria-label="Create Playlist"
            >
              <PlusIcon size={14} />
            </button>
          </div>
          <div className="space-y-0.5">
            {playlists.map((pl) => {
              const active = route.name === 'playlist' && route.playlistId === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => navigate({ name: 'playlist', playlistId: pl.id })}
                  className={`w-full text-left px-2.5 py-2 text-xs truncate cursor-pointer transition-colors ${
                    active
                      ? 'text-[#FF3131] font-semibold bg-[var(--cutly-red-tint)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  {pl.title}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header className="sticky top-0 z-20 bg-[var(--bg-primary)]/90 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="flex md:hidden items-center gap-2.5 cursor-pointer"
            >
              <CutlyLogoBadge size={28} />
              <span className="text-lg font-black tracking-widest">CUTLY</span>
            </button>

            <div className="hidden md:flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              <span className="text-[#FF3131]">CUTLY</span>
              <span>/</span>
              <span className="text-[var(--text-primary)]">{route.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Taste Pill */}
            <button
              type="button"
              onClick={() => navigate({ name: 'radio' })}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-xs font-medium cursor-pointer"
              title="Open Taste Radio"
            >
              <span className="text-[var(--upvote-green)] font-bold">↑ {tasteProfile.upvoteCount}</span>
              <span className="text-[#FF3131] font-bold">↓ {tasteProfile.downvoteCount}</span>
              <span className="text-[var(--text-muted)]">·</span>
              <span className={isRadioActive ? 'text-[#FF3131] font-bold' : 'text-[var(--text-secondary)]'}>
                {isRadioActive ? 'Radio Live' : 'Radio'}
              </span>
            </button>

            {canInstallPwa && (
              <button
                type="button"
                onClick={triggerPwaInstall}
                className="px-3 py-1.5 bg-[#FF3131] text-white text-xs font-bold uppercase flex items-center gap-1 cursor-pointer"
              >
                <InstallIcon size={14} />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            {/* Theme Light / Dark Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 px-3 bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] text-xs font-semibold uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
              aria-label="Toggle light or dark mode"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={15} />}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-40 md:pb-28 max-w-7xl w-full mx-auto">
          {route.name === 'home' && <HomePage onOpenPlaylistModal={setPlaylistModalTrackId} />}
          {route.name === 'radio' && <RadioPage />}
          {route.name === 'search' && <SearchPage onOpenPlaylistModal={setPlaylistModalTrackId} />}
          {route.name === 'library' && <LibraryPage onOpenPlaylistModal={setPlaylistModalTrackId} />}
          {route.name === 'settings' && <SettingsPage />}
          {route.name === 'playlist' && (
            <PlaylistDetailPage
              playlistId={route.playlistId}
              onOpenPlaylistModal={setPlaylistModalTrackId}
            />
          )}
          {route.name === 'album' && (
            <AlbumDetailPage albumId={route.albumId} onOpenPlaylistModal={setPlaylistModalTrackId} />
          )}
          {route.name === 'artist' && (
            <ArtistDetailPage artistId={route.artistId} onOpenPlaylistModal={setPlaylistModalTrackId} />
          )}
        </main>
      </div>

      {/* PERSISTENT MINI-PLAYER BAR */}
      <PersistentPlayerBar />

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[56px] bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] grid grid-cols-5"
        aria-label="Mobile Navigation"
      >
        {navItems.map((item) => {
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate({ name: item.id })}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
                active ? 'text-[#FF3131] bg-[var(--cutly-red-tint)]' : 'text-[var(--text-secondary)]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* FULL NOW PLAYING VIEW (MATCHING DRAWING) */}
      <NowPlayingView onOpenPlaylistModal={setPlaylistModalTrackId} />

      {/* ADD TO PLAYLIST MODAL */}
      <PlaylistModal trackId={playlistModalTrackId} onClose={() => setPlaylistModalTrackId(null)} />

      {/* TOAST NOTIFICATIONS */}
      {toasts.length > 0 && (
        <div className="fixed top-14 right-4 z-50 flex flex-col gap-2 pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-3.5 py-2 text-xs font-bold uppercase shadow-lg ${
                toast.tone === 'green'
                  ? 'bg-[#22C55E] text-[#08080B]'
                  : toast.tone === 'red'
                  ? 'bg-[#FF3131] text-white'
                  : 'bg-[var(--bg-invert)] text-[var(--bg-primary)]'
              }`}
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <PlayerProvider>
      <AppShell />
    </PlayerProvider>
  );
}

export default App;
