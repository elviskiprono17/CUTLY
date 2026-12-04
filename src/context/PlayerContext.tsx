import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { audioEngine, EQ_PRESETS } from '../audio/audioEngine';
import { ARTISTS, PLAYLISTS, TRACKS } from '../data/catalog';
import { buildRadioStation, computeTasteProfile, TasteProfile } from '../radio/tasteEngine';
import {
  EqSettings,
  Genre,
  NowPlayingTab,
  PageRoute,
  Playlist,
  RadioDiscoveryLevel,
  RadioReason,
  RepeatMode,
  ThemeMode,
  Track,
  VoteStatus,
} from '../types/music';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'red' | 'green' | 'neutral';
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface PlayerContextValue {
  // Catalog & Custom library
  tracks: Track[];
  playlists: Playlist[];
  getTrack: (id: string) => Track | undefined;

  // Navigation & Player modal
  route: PageRoute;
  navigate: (route: PageRoute) => void;
  isNowPlayingOpen: boolean;
  openNowPlaying: (tab?: NowPlayingTab) => void;
  closeNowPlaying: () => void;
  nowPlayingTab: NowPlayingTab;
  setNowPlayingTab: (tab: NowPlayingTab) => void;

  // Theme & PWA
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  canInstallPwa: boolean;
  isPwaInstalled: boolean;
  triggerPwaInstall: () => Promise<void>;

  // Playback state
  currentTrack: Track;
  sourceLabel: string;
  sourcePlaylistId?: string;
  isPlaying: boolean;
  currentTime: number;
  queue: string[];
  queueIndex: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  volume: number;
  muted: boolean;
  eqSettings: EqSettings;

  // Playback actions
  playTrack: (
    trackId: string,
    opts?: { queueIds?: string[]; sourceLabel?: string; sourcePlaylistId?: string; openPlayer?: boolean }
  ) => void;
  playPlaylist: (playlistId: string, shuffled?: boolean) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  addToQueue: (trackId: string, playNext?: boolean) => void;
  removeFromQueue: (index: number) => void;
  clearUpcomingQueue: () => void;
  setEqPreset: (preset: EqSettings['preset']) => void;
  setEqBand: (index: number, db: number) => void;
  importLocalAudio: (files: FileList) => void;

  // Voting, Bookmarks, Playlists, Follows
  votes: Record<string, VoteStatus>;
  toggleVote: (trackId: string, dir: 1 | -1) => void;
  savedIds: string[];
  toggleSave: (trackId: string) => void;
  followedArtistIds: string[];
  toggleFollowArtist: (artistId: string) => void;
  recentIds: string[];
  createPlaylist: (title: string, subtitle?: string, initialTrackId?: string) => string;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
  deletePlaylist: (playlistId: string) => void;

  // Taste & Radio
  tasteProfile: TasteProfile;
  preferredGenres: Genre[];
  togglePreferredGenre: (genre: Genre) => void;
  isRadioActive: boolean;
  radioDiscoveryLevel: RadioDiscoveryLevel;
  setRadioDiscoveryLevel: (level: RadioDiscoveryLevel) => void;
  radioSeedGenre?: Genre;
  radioSeedArtistId?: string;
  radioReasons: Record<string, RadioReason>;
  autoSkipOnDownvote: boolean;
  setAutoSkipOnDownvote: (val: boolean) => void;
  startRadio: (opts?: { seedGenre?: Genre; seedArtistId?: string; discoveryLevel?: RadioDiscoveryLevel }) => void;
  refreshRadioQueue: () => void;
  resetTasteData: () => void;

  // Toast notifications
  toasts: ToastMessage[];
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customTracks, setCustomTracks] = useState<Track[]>([]);
  const tracks = useMemo(() => [...TRACKS, ...customTracks], [customTracks]);

  const [customPlaylists, setCustomPlaylists] = useState<Playlist[]>(() =>
    loadJson<Playlist[]>('cutly_custom_playlists', [])
  );
  const playlists = useMemo(() => [...PLAYLISTS, ...customPlaylists], [customPlaylists]);

  const [theme, setThemeState] = useState<ThemeMode>(() =>
    loadJson<ThemeMode>('cutly_theme', 'dark')
  );
  const [route, setRoute] = useState<PageRoute>({ name: 'home' });
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState<boolean>(false);
  const [nowPlayingTab, setNowPlayingTab] = useState<NowPlayingTab>('upnext');

  // Persisted user taste & library state
  const [votes, setVotes] = useState<Record<string, VoteStatus>>(() =>
    loadJson<Record<string, VoteStatus>>('cutly_votes', {
      'razor-hearts': 1,
      'glass-boulevard': 1,
    })
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadJson<string[]>('cutly_saved', ['love-on', 'velvet-hour'])
  );
  const [followedArtistIds, setFollowedArtistIds] = useState<string[]>(() =>
    loadJson<string[]>('cutly_followed', ['selena-gomez', 'kora-vale'])
  );
  const [recentIds, setRecentIds] = useState<string[]>(() =>
    loadJson<string[]>('cutly_recent', ['love-on', 'razor-hearts', 'apex-runner'])
  );
  const [playCounts, setPlayCounts] = useState<Record<string, number>>(() =>
    loadJson<Record<string, number>>('cutly_plays', { 'love-on': 3, 'razor-hearts': 2 })
  );
  const [skipCounts, setSkipCounts] = useState<Record<string, number>>(() =>
    loadJson<Record<string, number>>('cutly_skips', {})
  );
  const [preferredGenres, setPreferredGenres] = useState<Genre[]>(() =>
    loadJson<Genre[]>('cutly_genres', ['Alt-Pop', 'Synthpop', 'Electronic'])
  );

  // Playback state — initialized cleanly to Top Songs - USA / Love On at 1:00 (matching sketch!)
  const defaultQueue = PLAYLISTS[0].trackIds;
  const [queue, setQueue] = useState<string[]>(defaultQueue);
  const [queueIndex, setQueueIndex] = useState<number>(0);
  const [sourceLabel, setSourceLabel] = useState<string>('Top Songs - USA');
  const [sourcePlaylistId, setSourcePlaylistId] = useState<string | undefined>('top-songs-usa');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(60); // 1:00 / 3:29 ready!
  const [shuffle, setShuffle] = useState<boolean>(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
  const [volume, setVolumeState] = useState<number>(() => loadJson<number>('cutly_volume', 0.8));
  const [muted, setMuted] = useState<boolean>(false);
  const [eqSettings, setEqSettings] = useState<EqSettings>(() =>
    loadJson<EqSettings>('cutly_eq', { preset: 'Flat', bands: [0, 0, 0, 0, 0] })
  );

  // Radio state
  const [isRadioActive, setIsRadioActive] = useState<boolean>(false);
  const [radioDiscoveryLevel, setRadioDiscoveryLevelState] = useState<RadioDiscoveryLevel>('balanced');
  const [radioSeedGenre, setRadioSeedGenre] = useState<Genre | undefined>(undefined);
  const [radioSeedArtistId, setRadioSeedArtistId] = useState<string | undefined>(undefined);
  const [radioReasons, setRadioReasons] = useState<Record<string, RadioReason>>({});
  const [autoSkipOnDownvote, setAutoSkipOnDownvote] = useState<boolean>(true);

  // PWA install prompt
  const [installPromptEvent, setInstallPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches
  );

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastCounter = useRef(0);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'neutral') => {
    const id = ++toastCounter.current;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const getTrack = useCallback(
    (id: string) => tracks.find((t) => t.id === id),
    [tracks]
  );

  const currentTrack = useMemo(
    () => getTrack(queue[queueIndex]) ?? tracks[0],
    [getTrack, queue, queueIndex, tracks]
  );

  // Persist localStorage
  useEffect(() => localStorage.setItem('cutly_custom_playlists', JSON.stringify(customPlaylists)), [customPlaylists]);
  useEffect(() => localStorage.setItem('cutly_votes', JSON.stringify(votes)), [votes]);
  useEffect(() => localStorage.setItem('cutly_saved', JSON.stringify(savedIds)), [savedIds]);
  useEffect(() => localStorage.setItem('cutly_followed', JSON.stringify(followedArtistIds)), [followedArtistIds]);
  useEffect(() => localStorage.setItem('cutly_recent', JSON.stringify(recentIds)), [recentIds]);
  useEffect(() => localStorage.setItem('cutly_plays', JSON.stringify(playCounts)), [playCounts]);
  useEffect(() => localStorage.setItem('cutly_skips', JSON.stringify(skipCounts)), [skipCounts]);
  useEffect(() => localStorage.setItem('cutly_genres', JSON.stringify(preferredGenres)), [preferredGenres]);
  useEffect(() => localStorage.setItem('cutly_volume', JSON.stringify(volume)), [volume]);
  useEffect(() => localStorage.setItem('cutly_eq', JSON.stringify(eqSettings)), [eqSettings]);

  // Apply light/dark theme to <html>
  useEffect(() => {
    localStorage.setItem('cutly_theme', JSON.stringify(theme));
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // PWA beforeinstallprompt listener
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsPwaInstalled(true);
      setInstallPromptEvent(null);
      pushToast('CUTLY INSTALLED AS APP', 'green');
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [pushToast]);

  // Sync volume & EQ to audioEngine
  useEffect(() => {
    audioEngine.setVolume(volume, muted);
  }, [volume, muted]);

  useEffect(() => {
    audioEngine.setEqBands(eqSettings.bands);
  }, [eqSettings.bands]);

  // Initialize initial track into audio engine once on mount
  const initializedRef = useRef(false);
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      audioEngine.loadTrack(currentTrack, 60, false);
    }
  }, [currentTrack]);

  // Taste profile computed live
  const tasteProfile = useMemo(
    () =>
      computeTasteProfile({
        tracks,
        votes,
        savedIds,
        playCounts,
        skipCounts,
        preferredGenres,
        followedArtistIds,
      }),
    [tracks, votes, savedIds, playCounts, skipCounts, preferredGenres, followedArtistIds]
  );

  // Refs for latest callbacks inside audioEngine handlers
  const stateRef = useRef({
    queue,
    queueIndex,
    repeatMode,
    shuffle,
    isRadioActive,
    radioDiscoveryLevel,
    radioSeedGenre,
    radioSeedArtistId,
    tracks,
    votes,
    savedIds,
    playCounts,
    skipCounts,
    preferredGenres,
    followedArtistIds,
    currentTime,
    currentTrack,
  });
  stateRef.current = {
    queue,
    queueIndex,
    repeatMode,
    shuffle,
    isRadioActive,
    radioDiscoveryLevel,
    radioSeedGenre,
    radioSeedArtistId,
    tracks,
    votes,
    savedIds,
    playCounts,
    skipCounts,
    preferredGenres,
    followedArtistIds,
    currentTime,
    currentTrack,
  };

  const recordTrackPlay = useCallback((trackId: string) => {
    setRecentIds((prev) => [trackId, ...prev.filter((id) => id !== trackId)].slice(0, 24));
    setPlayCounts((prev) => ({ ...prev, [trackId]: (prev[trackId] ?? 0) + 1 }));
  }, []);

  const loadAndPlayAtIndex = useCallback(
    (newQueue: string[], index: number, autoPlay = true) => {
      const targetId = newQueue[index];
      const tr = stateRef.current.tracks.find((t) => t.id === targetId);
      if (!tr) return;
      setQueueIndex(index);
      setCurrentTime(0);
      setIsPlaying(autoPlay);
      audioEngine.loadTrack(tr, 0, autoPlay);
      if (autoPlay) recordTrackPlay(tr.id);
    },
    [recordTrackPlay]
  );

  const extendRadioIfNeeded = useCallback((currentQ: string[], nextIdx: number): string[] => {
    const s = stateRef.current;
    if (!s.isRadioActive || currentQ.length - nextIdx > 3) return currentQ;
    const recentSlice = currentQ.slice(Math.max(0, currentQ.length - 10));
    const station = buildRadioStation({
      input: {
        tracks: s.tracks,
        votes: s.votes,
        savedIds: s.savedIds,
        playCounts: s.playCounts,
        skipCounts: s.skipCounts,
        preferredGenres: s.preferredGenres,
        followedArtistIds: s.followedArtistIds,
      },
      discoveryLevel: s.radioDiscoveryLevel,
      seedGenre: s.radioSeedGenre,
      seedArtistId: s.radioSeedArtistId,
      excludeTrackIds: recentSlice,
      limit: 10,
    });
    if (station.trackIds.length > 0) {
      setRadioReasons((prev) => ({ ...prev, ...station.reasons }));
      return [...currentQ, ...station.trackIds];
    }
    return currentQ;
  }, []);

  const nextTrack = useCallback(() => {
    const s = stateRef.current;
    if (s.currentTime > 2 && s.currentTime < 20) {
      setSkipCounts((prev) => ({
        ...prev,
        [s.currentTrack.id]: (prev[s.currentTrack.id] ?? 0) + 1,
      }));
    }

    if (s.repeatMode === 'one') {
      audioEngine.seekTo(0);
      audioEngine.play();
      setIsPlaying(true);
      return;
    }

    let workingQueue = s.queue;
    let nextIdx = s.queueIndex + 1;

    if (s.isRadioActive) {
      workingQueue = extendRadioIfNeeded(workingQueue, nextIdx);
      if (workingQueue !== s.queue) {
        setQueue(workingQueue);
      }
    }

    if (nextIdx >= workingQueue.length) {
      if (s.repeatMode === 'all' && workingQueue.length > 0) {
        nextIdx = 0;
      } else if (s.isRadioActive) {
        // Fallback rebuild if radio exhausted
        const station = buildRadioStation({
          input: {
            tracks: s.tracks,
            votes: s.votes,
            savedIds: s.savedIds,
            playCounts: s.playCounts,
            skipCounts: s.skipCounts,
            preferredGenres: s.preferredGenres,
            followedArtistIds: s.followedArtistIds,
          },
          discoveryLevel: s.radioDiscoveryLevel,
          seedGenre: s.radioSeedGenre,
          seedArtistId: s.radioSeedArtistId,
          limit: 12,
        });
        if (station.trackIds.length > 0) {
          setRadioReasons((prev) => ({ ...prev, ...station.reasons }));
          setQueue(station.trackIds);
          loadAndPlayAtIndex(station.trackIds, 0, true);
        }
        return;
      } else {
        setIsPlaying(false);
        audioEngine.pause();
        audioEngine.seekTo(0);
        setCurrentTime(0);
        return;
      }
    }

    loadAndPlayAtIndex(workingQueue, nextIdx, true);
  }, [extendRadioIfNeeded, loadAndPlayAtIndex]);

  const prevTrack = useCallback(() => {
    const s = stateRef.current;
    if (s.currentTime > 4) {
      audioEngine.seekTo(0);
      setCurrentTime(0);
      return;
    }
    const prevIdx = s.queueIndex - 1;
    if (prevIdx >= 0) {
      loadAndPlayAtIndex(s.queue, prevIdx, true);
    } else if (s.repeatMode === 'all' && s.queue.length > 0) {
      loadAndPlayAtIndex(s.queue, s.queue.length - 1, true);
    } else {
      audioEngine.seekTo(0);
      setCurrentTime(0);
    }
  }, [loadAndPlayAtIndex]);

  // Attach audio engine callbacks
  useEffect(() => {
    audioEngine.setCallbacks(
      (sec) => setCurrentTime(sec),
      () => {
        nextTrack();
      }
    );
  }, [nextTrack]);

  // Media Session API sync
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title,
      artist: currentTrack.artistName,
      album: currentTrack.albumTitle,
      artwork: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
    });
    navigator.mediaSession.setActionHandler('play', () => {
      audioEngine.play();
      setIsPlaying(true);
    });
    navigator.mediaSession.setActionHandler('pause', () => {
      audioEngine.pause();
      setIsPlaying(false);
    });
    navigator.mediaSession.setActionHandler('previoustrack', prevTrack);
    navigator.mediaSession.setActionHandler('nexttrack', nextTrack);
  }, [currentTrack, nextTrack, prevTrack]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      audioEngine.play();
      setIsPlaying(true);
      recordTrackPlay(currentTrack.id);
    }
  }, [currentTrack.id, isPlaying, recordTrackPlay]);

  const playTrack = useCallback(
    (
      trackId: string,
      opts?: { queueIds?: string[]; sourceLabel?: string; sourcePlaylistId?: string; openPlayer?: boolean }
    ) => {
      const target = tracks.find((t) => t.id === trackId);
      if (!target) return;

      if (opts?.queueIds && opts.queueIds.length > 0) {
        const cleanQueue = [...opts.queueIds];
        const idx = Math.max(0, cleanQueue.indexOf(trackId));
        setIsRadioActive(false);
        setQueue(cleanQueue);
        setSourceLabel(opts.sourceLabel ?? target.albumTitle);
        setSourcePlaylistId(opts.sourcePlaylistId);
        loadAndPlayAtIndex(cleanQueue, idx, true);
      } else if (queue.includes(trackId) && !isRadioActive) {
        const idx = queue.indexOf(trackId);
        loadAndPlayAtIndex(queue, idx, true);
      } else {
        setIsRadioActive(false);
        const newQ = [trackId, ...TRACKS.filter((t) => t.id !== trackId).slice(0, 9).map((t) => t.id)];
        setQueue(newQ);
        setSourceLabel(opts?.sourceLabel ?? target.albumTitle);
        setSourcePlaylistId(opts?.sourcePlaylistId);
        loadAndPlayAtIndex(newQ, 0, true);
      }

      if (opts?.openPlayer) {
        setIsNowPlayingOpen(true);
      }
    },
    [isRadioActive, loadAndPlayAtIndex, queue, tracks]
  );

  const playPlaylist = useCallback(
    (playlistId: string, shuffled = false) => {
      const pl = playlists.find((p) => p.id === playlistId);
      if (!pl || pl.trackIds.length === 0) return;
      let ids = [...pl.trackIds];
      if (shuffled) {
        ids = [...ids].sort(() => Math.random() - 0.5);
        setShuffle(true);
      } else {
        setShuffle(false);
      }
      setIsRadioActive(false);
      setQueue(ids);
      setSourceLabel(pl.title);
      setSourcePlaylistId(pl.id);
      loadAndPlayAtIndex(ids, 0, true);
    },
    [loadAndPlayAtIndex, playlists]
  );

  const seekTo = useCallback((seconds: number) => {
    audioEngine.seekTo(seconds);
    setCurrentTime(seconds);
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => {
      const nextVal = !prev;
      if (nextVal) {
        const currentId = queue[queueIndex];
        const before = queue.slice(0, queueIndex + 1);
        const after = queue.slice(queueIndex + 1).sort(() => Math.random() - 0.5);
        setQueue([...before, ...after]);
        if (currentId) pushToast('SHUFFLE ON', 'neutral');
      } else {
        pushToast('SHUFFLE OFF', 'neutral');
      }
      return nextVal;
    });
  }, [pushToast, queue, queueIndex]);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      const next: RepeatMode = prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off';
      pushToast(
        next === 'off' ? 'LOOP OFF' : next === 'all' ? 'LOOP QUEUE' : 'LOOP CURRENT TRACK',
        'neutral'
      );
      return next;
    });
  }, [pushToast]);

  const setVolume = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    if (clamped > 0 && muted) setMuted(false);
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMuted((m) => !m);
  }, []);

  const addToQueue = useCallback(
    (trackId: string, playNext = false) => {
      const tr = tracks.find((t) => t.id === trackId);
      if (!tr) return;
      setQueue((prev) => {
        if (playNext) {
          const copy = [...prev];
          copy.splice(queueIndex + 1, 0, trackId);
          return copy;
        }
        return [...prev, trackId];
      });
      pushToast(playNext ? `PLAYING NEXT: ${tr.title.toUpperCase()}` : `QUEUED: ${tr.title.toUpperCase()}`, 'neutral');
    },
    [pushToast, queueIndex, tracks]
  );

  const removeFromQueue = useCallback(
    (index: number) => {
      if (index === queueIndex) return;
      setQueue((prev) => prev.filter((_, i) => i !== index));
      if (index < queueIndex) {
        setQueueIndex((i) => Math.max(0, i - 1));
      }
    },
    [queueIndex]
  );

  const clearUpcomingQueue = useCallback(() => {
    setQueue((prev) => prev.slice(0, queueIndex + 1));
    pushToast('CLEARED UP NEXT', 'neutral');
  }, [pushToast, queueIndex]);

  const startRadio = useCallback(
    (opts?: { seedGenre?: Genre; seedArtistId?: string; discoveryLevel?: RadioDiscoveryLevel }) => {
      const level = opts?.discoveryLevel ?? radioDiscoveryLevel;
      const seedG = opts?.seedGenre;
      const seedA = opts?.seedArtistId;
      if (opts?.discoveryLevel) setRadioDiscoveryLevelState(opts.discoveryLevel);
      setRadioSeedGenre(seedG);
      setRadioSeedArtistId(seedA);

      const station = buildRadioStation({
        input: {
          tracks,
          votes,
          savedIds,
          playCounts,
          skipCounts,
          preferredGenres,
          followedArtistIds,
        },
        discoveryLevel: level,
        seedGenre: seedG,
        seedArtistId: seedA,
        limit: 16,
      });

      if (station.trackIds.length === 0) {
        pushToast('NO ELIGIBLE TRACKS — CLEAR SOME DOWNVOTES', 'red');
        return;
      }

      const seedArtistName = seedA ? ARTISTS.find((a) => a.id === seedA)?.name : undefined;
      const label = seedG
        ? `CUTLY RADIO · ${seedG.toUpperCase()}`
        : seedArtistName
        ? `CUTLY RADIO · ${seedArtistName.toUpperCase()}`
        : 'CUTLY RADIO · YOUR TASTE';

      setIsRadioActive(true);
      setShuffle(true);
      setRadioReasons(station.reasons);
      setQueue(station.trackIds);
      setSourceLabel(label);
      setSourcePlaylistId(undefined);
      loadAndPlayAtIndex(station.trackIds, 0, true);
      pushToast(`${label} LIVE`, 'red');
    },
    [
      followedArtistIds,
      loadAndPlayAtIndex,
      playCounts,
      preferredGenres,
      pushToast,
      radioDiscoveryLevel,
      savedIds,
      skipCounts,
      tracks,
      votes,
    ]
  );

  const refreshRadioQueue = useCallback(() => {
    const currentId = queue[queueIndex];
    const station = buildRadioStation({
      input: {
        tracks,
        votes,
        savedIds,
        playCounts,
        skipCounts,
        preferredGenres,
        followedArtistIds,
      },
      discoveryLevel: radioDiscoveryLevel,
      seedGenre: radioSeedGenre,
      seedArtistId: radioSeedArtistId,
      excludeTrackIds: currentId ? [currentId] : [],
      limit: 14,
    });
    setRadioReasons((prev) => ({ ...prev, ...station.reasons }));
    if (isRadioActive && currentId) {
      setQueue([currentId, ...station.trackIds]);
      setQueueIndex(0);
    } else {
      setQueue(station.trackIds);
      setQueueIndex(0);
    }
    pushToast('RADIO MIX RE-TUNED TO YOUR TASTE', 'red');
  }, [
    followedArtistIds,
    isRadioActive,
    playCounts,
    preferredGenres,
    pushToast,
    queue,
    queueIndex,
    radioDiscoveryLevel,
    radioSeedArtistId,
    radioSeedGenre,
    savedIds,
    skipCounts,
    tracks,
    votes,
  ]);

  const setRadioDiscoveryLevel = useCallback(
    (level: RadioDiscoveryLevel) => {
      setRadioDiscoveryLevelState(level);
      if (isRadioActive) {
        const currentId = queue[queueIndex];
        const station = buildRadioStation({
          input: {
            tracks,
            votes,
            savedIds,
            playCounts,
            skipCounts,
            preferredGenres,
            followedArtistIds,
          },
          discoveryLevel: level,
          seedGenre: radioSeedGenre,
          seedArtistId: radioSeedArtistId,
          excludeTrackIds: currentId ? [currentId] : [],
          limit: 14,
        });
        setRadioReasons((prev) => ({ ...prev, ...station.reasons }));
        if (currentId) {
          setQueue([currentId, ...station.trackIds]);
          setQueueIndex(0);
        }
      }
    },
    [
      followedArtistIds,
      isRadioActive,
      playCounts,
      preferredGenres,
      queue,
      queueIndex,
      radioSeedArtistId,
      radioSeedGenre,
      savedIds,
      skipCounts,
      tracks,
      votes,
    ]
  );

  const toggleVote = useCallback(
    (trackId: string, dir: 1 | -1) => {
      const tr = tracks.find((t) => t.id === trackId);
      const current = votes[trackId] ?? 0;
      const nextVote: VoteStatus = current === dir ? 0 : dir;
      const nextVotes = { ...votes, [trackId]: nextVote };
      setVotes(nextVotes);

      if (nextVote === 1) {
        pushToast(`UPVOTED "${tr?.title.toUpperCase() ?? 'TRACK'}" — TASTE BOOSTED`, 'green');
        if (isRadioActive) {
          // Re-tune upcoming Radio slots to prioritize similar taste
          const currentId = queue[queueIndex];
          const station = buildRadioStation({
            input: {
              tracks,
              votes: nextVotes,
              savedIds,
              playCounts,
              skipCounts,
              preferredGenres,
              followedArtistIds,
            },
            discoveryLevel: radioDiscoveryLevel,
            seedGenre: radioSeedGenre,
            seedArtistId: radioSeedArtistId,
            excludeTrackIds: currentId ? [currentId] : [],
            limit: 14,
          });
          setRadioReasons((prev) => ({ ...prev, ...station.reasons }));
          if (currentId) {
            setQueue([currentId, ...station.trackIds]);
            setQueueIndex(0);
          }
        }
      } else if (nextVote === -1) {
        pushToast(`DOWNVOTED "${tr?.title.toUpperCase() ?? 'TRACK'}" — FILTERED FROM RADIO`, 'red');
        // Remove future occurrences from queue
        setQueue((prev) => prev.filter((id, i) => i <= queueIndex || id !== trackId));
        if (isRadioActive && autoSkipOnDownvote && currentTrack.id === trackId) {
          window.setTimeout(() => nextTrack(), 280);
        }
      } else {
        pushToast('VOTE CLEARED', 'neutral');
      }
    },
    [
      autoSkipOnDownvote,
      currentTrack.id,
      followedArtistIds,
      isRadioActive,
      nextTrack,
      playCounts,
      preferredGenres,
      pushToast,
      queue,
      queueIndex,
      radioDiscoveryLevel,
      radioSeedArtistId,
      radioSeedGenre,
      savedIds,
      skipCounts,
      tracks,
      votes,
    ]
  );

  const toggleSave = useCallback(
    (trackId: string) => {
      const tr = tracks.find((t) => t.id === trackId);
      setSavedIds((prev) => {
        const exists = prev.includes(trackId);
        pushToast(
          exists
            ? `REMOVED "${tr?.title.toUpperCase() ?? 'TRACK'}" FROM BOOKMARKS`
            : `BOOKMARKED "${tr?.title.toUpperCase() ?? 'TRACK'}"`,
          exists ? 'neutral' : 'red'
        );
        return exists ? prev.filter((id) => id !== trackId) : [trackId, ...prev];
      });
    },
    [pushToast, tracks]
  );

  const toggleFollowArtist = useCallback(
    (artistId: string) => {
      const artist = ARTISTS.find((a) => a.id === artistId);
      setFollowedArtistIds((prev) => {
        const exists = prev.includes(artistId);
        pushToast(
          exists ? `UNFOLLOWED ${artist?.name.toUpperCase() ?? 'ARTIST'}` : `FOLLOWING ${artist?.name.toUpperCase() ?? 'ARTIST'}`,
          exists ? 'neutral' : 'red'
        );
        return exists ? prev.filter((id) => id !== artistId) : [artistId, ...prev];
      });
    },
    [pushToast]
  );

  const togglePreferredGenre = useCallback((genre: Genre) => {
    setPreferredGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  }, []);

  const createPlaylist = useCallback(
    (title: string, subtitle = 'Custom CUTLY playlist', initialTrackId?: string) => {
      const id = `pl-${Date.now()}`;
      const newPl: Playlist = {
        id,
        title: title.trim() || 'Untitled Mix',
        subtitle,
        trackIds: initialTrackId ? [initialTrackId] : [],
        tag: 'CUSTOM MIX',
        accent: '#FF3131',
      };
      setCustomPlaylists((prev) => [newPl, ...prev]);
      pushToast(`CREATED PLAYLIST "${newPl.title.toUpperCase()}"`, 'red');
      return id;
    },
    [pushToast]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setCustomPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId && !pl.trackIds.includes(trackId)
            ? { ...pl, trackIds: [...pl.trackIds, trackId] }
            : pl
        )
      );
      const pl = playlists.find((p) => p.id === playlistId);
      pushToast(`ADDED TO ${pl?.title.toUpperCase() ?? 'PLAYLIST'}`, 'neutral');
    },
    [playlists, pushToast]
  );

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setCustomPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId
          ? { ...pl, trackIds: pl.trackIds.filter((id) => id !== trackId) }
          : pl
      )
    );
  }, []);

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      setCustomPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
      pushToast('PLAYLIST DELETED', 'neutral');
    },
    [pushToast]
  );

  const setEqPreset = useCallback((preset: EqSettings['preset']) => {
    setEqSettings({ preset, bands: [...EQ_PRESETS[preset]] });
  }, []);

  const setEqBand = useCallback((index: number, db: number) => {
    setEqSettings((prev) => {
      const bands = [...prev.bands] as [number, number, number, number, number];
      bands[index] = Math.max(-12, Math.min(12, db));
      return { preset: 'Custom', bands };
    });
  }, []);

  const importLocalAudio = useCallback(
    (files: FileList) => {
      Array.from(files).forEach((file) => {
        const url = URL.createObjectURL(file);
        const tempAudio = new Audio(url);
        tempAudio.addEventListener('loadedmetadata', () => {
          const cleanName = file.name.replace(/\.[^/.]+$/, '');
          const newTrack: Track = {
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: cleanName,
            artistId: 'local-import',
            artistName: 'Local File',
            albumId: 'local-uploads',
            albumTitle: 'Imported Audio',
            genre: 'Electronic',
            mood: 'Electric',
            duration: Math.max(10, Math.round(tempAudio.duration || 180)),
            energy: 0.75,
            valence: 0.6,
            year: 2026,
            plays: 1,
            coverSeed: { bg: '#FF3131', accent: '#FAFAFA', pattern: 'slash' },
            composition: TRACKS[0].composition,
            lyrics: [{ time: 0, text: `[LOCAL AUDIO FILE: ${file.name}]` }],
            isLocal: true,
            localUrl: url,
          };
          setCustomTracks((prev) => [newTrack, ...prev]);
          pushToast(`IMPORTED "${cleanName.toUpperCase()}"`, 'green');
        });
      });
    },
    [pushToast]
  );

  const resetTasteData = useCallback(() => {
    setVotes({});
    setSavedIds([]);
    setPlayCounts({});
    setSkipCounts({});
    setPreferredGenres([]);
    pushToast('TASTE PROFILE RESET', 'neutral');
  }, [pushToast]);

  const navigate = useCallback((nextRoute: PageRoute) => {
    setRoute(nextRoute);
    setIsNowPlayingOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openNowPlaying = useCallback((tab?: NowPlayingTab) => {
    if (tab) setNowPlayingTab(tab);
    setIsNowPlayingOpen(true);
  }, []);

  const closeNowPlaying = useCallback(() => {
    setIsNowPlayingOpen(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const triggerPwaInstall = useCallback(async () => {
    if (!installPromptEvent) {
      pushToast('USE BROWSER MENU -> INSTALL CUTLY / ADD TO HOME SCREEN', 'neutral');
      return;
    }
    await installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setIsPwaInstalled(true);
      setInstallPromptEvent(null);
    }
  }, [installPromptEvent, pushToast]);

  const value: PlayerContextValue = {
    tracks,
    playlists,
    getTrack,
    route,
    navigate,
    isNowPlayingOpen,
    openNowPlaying,
    closeNowPlaying,
    nowPlayingTab,
    setNowPlayingTab,
    theme,
    toggleTheme,
    setTheme,
    canInstallPwa: Boolean(installPromptEvent),
    isPwaInstalled,
    triggerPwaInstall,
    currentTrack,
    sourceLabel,
    sourcePlaylistId,
    isPlaying,
    currentTime,
    queue,
    queueIndex,
    shuffle,
    repeatMode,
    volume,
    muted,
    eqSettings,
    playTrack,
    playPlaylist,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    toggleShuffle,
    cycleRepeat,
    setVolume,
    toggleMute,
    addToQueue,
    removeFromQueue,
    clearUpcomingQueue,
    setEqPreset,
    setEqBand,
    importLocalAudio,
    votes,
    toggleVote,
    savedIds,
    toggleSave,
    followedArtistIds,
    toggleFollowArtist,
    recentIds,
    createPlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    deletePlaylist,
    tasteProfile,
    preferredGenres,
    togglePreferredGenre,
    isRadioActive,
    radioDiscoveryLevel,
    setRadioDiscoveryLevel,
    radioSeedGenre,
    radioSeedArtistId,
    radioReasons,
    autoSkipOnDownvote,
    setAutoSkipOnDownvote,
    startRadio,
    refreshRadioQueue,
    resetTasteData,
    toasts,
    pushToast,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
