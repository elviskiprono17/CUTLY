export type Genre =
  | 'Synthpop'
  | 'Electronic'
  | 'Indie Rock'
  | 'Hip-Hop'
  | 'R&B'
  | 'Alt-Pop'
  | 'Post-Punk'
  | 'Ambient';

export type Mood =
  | 'Euphoric'
  | 'Nocturnal'
  | 'Electric'
  | 'Melancholic'
  | 'Focused'
  | 'Rebellious';

export type SynthTimbre =
  | 'pop-pulse'
  | 'neon-arp'
  | 'sub-trap'
  | 'crunch-guitar'
  | 'velvet-rhodes'
  | 'acid-bass'
  | 'post-punk-chorus'
  | 'glass-pad';

export interface LyricLine {
  time: number;
  text: string;
}

export interface SynthComposition {
  bpm: number;
  rootMidi: number;
  scaleIntervals: number[];
  chords: number[][];
  melody: number[];
  bass: number[];
  timbre: SynthTimbre;
  drumPattern: 'four-on-floor' | 'trap' | 'indie-rock' | 'halftime' | 'minimal';
}

export interface Track {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId: string;
  albumTitle: string;
  genre: Genre;
  mood: Mood;
  duration: number; // seconds
  energy: number; // 0..1
  valence: number; // 0..1
  year: number;
  plays: number;
  chartRank?: number;
  explicit?: boolean;
  coverSeed: {
    bg: string;
    accent: string;
    pattern: 'prism' | 'slash' | 'grid' | 'monolith' | 'chevron' | 'stripes' | 'stair' | 'cross';
  };
  composition: SynthComposition;
  lyrics: LyricLine[];
  isLocal?: boolean;
  localUrl?: string;
}

export interface Artist {
  id: string;
  name: string;
  origin: string;
  genres: Genre[];
  monthlyListeners: string;
  bio: string;
  verified: boolean;
  bannerColor: string;
  accentColor: string;
  similarArtistIds: string[];
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  year: number;
  type: 'ALBUM' | 'EP' | 'SINGLE';
  genre: Genre;
  coverSeed: Track['coverSeed'];
}

export interface Playlist {
  id: string;
  title: string;
  subtitle: string;
  trackIds: string[];
  tag: string;
  isSystem?: boolean;
  accent?: string;
}

export type VoteStatus = 1 | -1 | 0; // 1 = upvoted (green), -1 = downvoted (red), 0 = neutral
export type RepeatMode = 'off' | 'all' | 'one';
export type RadioDiscoveryLevel = 'conservative' | 'balanced' | 'deep';
export type ThemeMode = 'dark' | 'light';

export type PageRoute =
  | { name: 'home' }
  | { name: 'radio'; seedGenre?: Genre; seedArtistId?: string }
  | { name: 'search' }
  | { name: 'library' }
  | { name: 'settings' }
  | { name: 'playlist'; playlistId: string }
  | { name: 'album'; albumId: string }
  | { name: 'artist'; artistId: string };

export type NowPlayingTab = 'upnext' | 'lyrics' | 'artist';

export interface RadioReason {
  trackId: string;
  bucket: 'taste' | 'discovery' | 'wildcard';
  score: number;
  reason: string;
}

export interface EqSettings {
  preset: 'Flat' | 'Bass Boost' | 'Vocal Cut' | 'Electronic' | 'Rock' | 'Custom';
  bands: [number, number, number, number, number]; // 60Hz, 230Hz, 910Hz, 3.6kHz, 12kHz (-12..+12 dB)
}
