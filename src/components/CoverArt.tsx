import React, { useState } from 'react';
import { Track } from '../types/music';

interface CoverArtProps {
  albumId?: string;
  seed: Track['coverSeed'];
  title: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
  isPlaying?: boolean;
  showBadge?: string;
  isLocal?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<CoverArtProps['size']>, string> = {
  xs: 'w-10 h-10',
  sm: 'w-12 h-12',
  md: 'w-20 h-20',
  lg: 'w-40 h-40',
  xl: 'w-56 h-56',
  full: 'w-full aspect-square',
};

const ALBUM_COVER_MAP: Record<string, string> = {
  'love-on-single': '/covers/love-on.jpg',
  'crimson-grid': '/covers/crimson-grid.png',
  'brutal-voltage': '/covers/brutal-voltage.jpg',
  'concrete-echo': '/covers/concrete-echo.jpg',
  'midnight-sub': '/covers/midnight-sub.jpg',
  'velvet-static': '/covers/velvet-static.jpg',
  'voltage-youth': '/covers/voltage-youth.jpg',
  'paris-wire': '/covers/paris-wire.jpg',
  'golden-pocket': '/covers/golden-pocket.png',
  'north-horizon': '/covers/north-horizon.png',
};

export function getAlbumCoverUrl(albumId?: string): string | null {
  if (!albumId) return null;
  return ALBUM_COVER_MAP[albumId] ?? null;
}

/**
 * Real album cover art renderer with sharp 0px corners, atmospheric depth, and clean fallback.
 */
export const CoverArt: React.FC<CoverArtProps> = ({
  albumId,
  seed,
  title,
  size = 'md',
  className = '',
  isPlaying = false,
  showBadge,
  isLocal = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = !isLocal ? getAlbumCoverUrl(albumId) : null;

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#121216] select-none ${SIZE_CLASSES[size]} ${className}`}
      aria-label={`${title} cover art`}
    >
      {coverUrl && !imgFailed ? (
        <img
          src={coverUrl}
          alt={title}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover block"
        />
      ) : (
        <div
          className="w-full h-full flex items-end p-2"
          style={{
            background: `linear-gradient(135deg, ${seed.bg} 0%, ${seed.accent}33 100%)`,
          }}
        >
          <span className="w-2.5 h-2.5 bg-[#FF3131]" />
        </div>
      )}

      {isPlaying && (
        <div className="absolute bottom-1.5 left-1.5 flex items-end gap-[2px] bg-[#08080B]/85 px-1.5 py-1 backdrop-blur-xs">
          <span className="w-[3px] h-2 bg-[#FF3131] animate-pulse" />
          <span className="w-[3px] h-3.5 bg-[#FF3131] animate-pulse" style={{ animationDelay: '120ms' }} />
          <span className="w-[3px] h-2.5 bg-[#FF3131] animate-pulse" style={{ animationDelay: '240ms' }} />
        </div>
      )}

      {showBadge && (
        <div className="absolute top-2 left-2 bg-[#FF3131] text-white text-[9px] font-semibold tracking-widest px-2 py-0.5 uppercase cut-chamfer-sm">
          {showBadge}
        </div>
      )}
    </div>
  );
};
