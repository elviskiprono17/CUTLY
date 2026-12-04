import { ARTISTS } from '../data/catalog';
import {
  Genre,
  Mood,
  RadioDiscoveryLevel,
  RadioReason,
  Track,
  VoteStatus,
} from '../types/music';

export interface TasteInput {
  tracks: Track[];
  votes: Record<string, VoteStatus>;
  savedIds: string[];
  playCounts: Record<string, number>;
  skipCounts: Record<string, number>;
  preferredGenres: Genre[];
  followedArtistIds: string[];
}

export interface TasteProfile {
  genreScores: Record<string, number>;
  moodScores: Record<string, number>;
  artistScores: Record<string, number>;
  topGenres: { genre: Genre; score: number }[];
  preferredEnergy: number;
  preferredValence: number;
  upvoteCount: number;
  downvoteCount: number;
  savedCount: number;
  hasExplicitSignals: boolean;
}

export function computeTasteProfile(input: TasteInput): TasteProfile {
  const genreRaw: Record<string, number> = {};
  const moodRaw: Record<string, number> = {};
  const artistRaw: Record<string, number> = {};

  let energySum = 0;
  let valenceSum = 0;
  let weightSum = 0;
  let upvoteCount = 0;
  let downvoteCount = 0;

  // Preferred genres baseline
  for (const g of input.preferredGenres) {
    genreRaw[g] = (genreRaw[g] ?? 0) + 28;
  }

  for (const aid of input.followedArtistIds) {
    artistRaw[aid] = (artistRaw[aid] ?? 0) + 25;
  }

  for (const track of input.tracks) {
    const vote = input.votes[track.id] ?? 0;
    const saved = input.savedIds.includes(track.id);
    const plays = input.playCounts[track.id] ?? 0;
    const skips = input.skipCounts[track.id] ?? 0;

    if (vote === 1) upvoteCount += 1;
    if (vote === -1) downvoteCount += 1;

    const signal =
      (vote === 1 ? 34 : vote === -1 ? -42 : 0) +
      (saved ? 22 : 0) +
      Math.min(plays, 5) * 6 -
      Math.min(skips, 4) * 10;

    if (signal !== 0) {
      genreRaw[track.genre] = (genreRaw[track.genre] ?? 0) + signal;
      moodRaw[track.mood] = (moodRaw[track.mood] ?? 0) + signal * 0.85;
      artistRaw[track.artistId] = (artistRaw[track.artistId] ?? 0) + signal;

      if (signal > 0) {
        energySum += track.energy * signal;
        valenceSum += track.valence * signal;
        weightSum += signal;
      }
    }
  }

  const allGenres: Genre[] = [
    'Alt-Pop',
    'Synthpop',
    'Electronic',
    'R&B',
    'Hip-Hop',
    'Indie Rock',
    'Post-Punk',
    'Ambient',
  ];

  // Normalize genre scores to 0..100 for UI display
  const rawValues = allGenres.map((g) => genreRaw[g] ?? 0);
  const maxRaw = Math.max(20, ...rawValues);
  const genreScores: Record<string, number> = {};
  for (const g of allGenres) {
    const val = genreRaw[g] ?? 0;
    genreScores[g] = Math.max(5, Math.min(100, Math.round(((val + 20) / (maxRaw + 20)) * 100)));
  }

  const topGenres = [...allGenres]
    .map((genre) => ({ genre, score: genreScores[genre] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return {
    genreScores,
    moodScores: moodRaw,
    artistScores: artistRaw,
    topGenres,
    preferredEnergy: weightSum > 0 ? energySum / weightSum : 0.72,
    preferredValence: weightSum > 0 ? valenceSum / weightSum : 0.64,
    upvoteCount,
    downvoteCount,
    savedCount: input.savedIds.length,
    hasExplicitSignals:
      upvoteCount > 0 ||
      downvoteCount > 0 ||
      input.savedIds.length > 0 ||
      input.preferredGenres.length > 0 ||
      Object.keys(input.playCounts).length > 0,
  };
}

function weightedShuffle<T extends { weight: number }>(items: T[]): T[] {
  const pool = [...items];
  const result: T[] = [];
  while (pool.length > 0) {
    const total = pool.reduce((sum, item) => sum + Math.max(0.05, item.weight), 0);
    let pick = Math.random() * total;
    let chosenIdx = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      pick -= Math.max(0.05, pool[i].weight);
      if (pick <= 0) {
        chosenIdx = i;
        break;
      }
    }
    result.push(pool[chosenIdx]);
    pool.splice(chosenIdx, 1);
  }
  return result;
}

export interface RadioBuildOptions {
  input: TasteInput;
  discoveryLevel: RadioDiscoveryLevel;
  seedGenre?: Genre;
  seedArtistId?: string;
  excludeTrackIds?: string[];
  limit?: number;
}

/**
 * Generates a shuffled Radio stream mixing the user's known taste with fresh discovery tracks.
 */
export function buildRadioStation(opts: RadioBuildOptions): {
  trackIds: string[];
  reasons: Record<string, RadioReason>;
  profile: TasteProfile;
} {
  const { input, discoveryLevel, seedGenre, seedArtistId, excludeTrackIds = [], limit = 16 } = opts;
  const profile = computeTasteProfile(input);

  const seedArtist = seedArtistId ? ARTISTS.find((a) => a.id === seedArtistId) : undefined;
  const topArtistIds = new Set(
    Object.entries(profile.artistScores)
      .filter(([, s]) => s > 15)
      .map(([id]) => id)
  );
  const similarArtistIds = new Set<string>();
  ARTISTS.forEach((a) => {
    if (topArtistIds.has(a.id) || a.id === seedArtistId) {
      a.similarArtistIds.forEach((sim) => similarArtistIds.add(sim));
    }
  });

  const upvotedAnchor = input.tracks.find((t) => input.votes[t.id] === 1);

  type Candidate = {
    track: Track;
    bucket: RadioReason['bucket'];
    score: number;
    weight: number;
    reason: string;
  };

  const tastePool: Candidate[] = [];
  const discoveryPool: Candidate[] = [];
  const wildcardPool: Candidate[] = [];

  for (const track of input.tracks) {
    const vote = input.votes[track.id] ?? 0;
    // Never play downvoted tracks on Radio
    if (vote === -1) continue;
    if (excludeTrackIds.includes(track.id)) continue;

    const saved = input.savedIds.includes(track.id);
    const plays = input.playCounts[track.id] ?? 0;
    const isFamiliar = vote === 1 || saved || plays >= 2;

    const genreAffinity = (profile.genreScores[track.genre] ?? 30) / 100;
    const moodBoost = (profile.moodScores[track.mood] ?? 0) > 0 ? 0.16 : 0;
    const energyMatch = 1 - Math.abs(track.energy - profile.preferredEnergy);
    const valenceMatch = 1 - Math.abs(track.valence - profile.preferredValence);

    let seedBoost = 0;
    if (seedGenre && track.genre === seedGenre) seedBoost += 0.45;
    if (seedArtistId && track.artistId === seedArtistId) seedBoost += 0.5;
    if (seedArtist && seedArtist.similarArtistIds.includes(track.artistId)) seedBoost += 0.3;
    if (seedArtist && seedArtist.genres.includes(track.genre)) seedBoost += 0.25;

    const similarityScore =
      genreAffinity * 0.42 +
      energyMatch * 0.22 +
      valenceMatch * 0.14 +
      moodBoost +
      seedBoost +
      (similarArtistIds.has(track.artistId) ? 0.22 : 0);

    const score = Math.round(Math.min(99, Math.max(35, similarityScore * 88)));

    if (isFamiliar) {
      let reason = `YOUR TASTE // ${track.genre.toUpperCase()} FAVORITE`;
      if (vote === 1) reason = `YOUR TASTE // YOU UPVOTED THIS TRACK`;
      else if (saved) reason = `YOUR TASTE // IN YOUR SAVED LIBRARY`;
      if (seedGenre && track.genre === seedGenre) {
        reason = `${seedGenre.toUpperCase()} STATION // MATCHED FAVORITE`;
      }
      tastePool.push({
        track,
        bucket: 'taste',
        score,
        weight: similarityScore + (vote === 1 ? 0.5 : 0.25),
        reason,
      });
    } else if (similarityScore >= 0.48 || similarArtistIds.has(track.artistId) || seedBoost > 0) {
      let reason = `DISCOVERY // MATCHES YOUR ${track.genre.toUpperCase()} TASTE`;
      if (seedArtist && seedArtist.similarArtistIds.includes(track.artistId)) {
        reason = `DISCOVERY // SIMILAR TO ${seedArtist.name.toUpperCase()}`;
      } else if (similarArtistIds.has(track.artistId)) {
        reason = `DISCOVERY // ADJACENT ARTIST TO YOUR LIKES`;
      } else if (upvotedAnchor) {
        reason = `DISCOVERY // INSPIRED BY "${upvotedAnchor.title.toUpperCase()}"`;
      }
      discoveryPool.push({
        track,
        bucket: 'discovery',
        score,
        weight: similarityScore + 0.35,
        reason,
      });
    } else {
      wildcardPool.push({
        track,
        bucket: 'wildcard',
        score,
        weight: 0.45 + track.energy * 0.2,
        reason: `NEW SOUND // FRESH ${track.genre.toUpperCase()} DISCOVERY`,
      });
    }
  }

  const shuffledTaste = weightedShuffle(tastePool);
  const shuffledDiscovery = weightedShuffle(discoveryPool);
  const shuffledWildcard = weightedShuffle(wildcardPool);

  // Interleave pattern based on discoveryLevel
  const pattern: RadioReason['bucket'][] =
    discoveryLevel === 'conservative'
      ? ['taste', 'taste', 'discovery', 'taste', 'discovery', 'taste', 'wildcard']
      : discoveryLevel === 'deep'
      ? ['discovery', 'discovery', 'wildcard', 'taste', 'discovery', 'wildcard']
      : ['taste', 'discovery', 'discovery', 'taste', 'discovery', 'wildcard'];

  const selected: Candidate[] = [];
  const usedIds = new Set<string>();
  let pIdx = 0;

  const pullFrom = (bucket: RadioReason['bucket']): Candidate | undefined => {
    const map = {
      taste: shuffledTaste,
      discovery: shuffledDiscovery,
      wildcard: shuffledWildcard,
    };
    const list = map[bucket];
    while (list.length > 0) {
      const next = list.shift()!;
      if (!usedIds.has(next.track.id)) {
        usedIds.add(next.track.id);
        return next;
      }
    }
    return undefined;
  };

  while (selected.length < limit) {
    const desired = pattern[pIdx % pattern.length];
    pIdx += 1;
    const item =
      pullFrom(desired) ??
      pullFrom('discovery') ??
      pullFrom('taste') ??
      pullFrom('wildcard');

    if (!item) break;
    selected.push(item);
  }

  const reasons: Record<string, RadioReason> = {};
  for (const item of selected) {
    reasons[item.track.id] = {
      trackId: item.track.id,
      bucket: item.bucket,
      score: item.score,
      reason: item.reason,
    };
  }

  return {
    trackIds: selected.map((s) => s.track.id),
    reasons,
    profile,
  };
}

export const ALL_GENRES: Genre[] = [
  'Alt-Pop',
  'Synthpop',
  'Electronic',
  'Hip-Hop',
  'R&B',
  'Indie Rock',
  'Post-Punk',
  'Ambient',
];

export const ALL_MOODS: Mood[] = [
  'Euphoric',
  'Electric',
  'Nocturnal',
  'Rebellious',
  'Focused',
  'Melancholic',
];
