import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
  filled?: boolean;
  strokeWidth?: number;
}

/** Exact geometric CUTLY vector mark matching the uploaded red square logo */
export const CutlyMarkSvg: React.FC<{ className?: string; inverted?: boolean }> = ({
  className = 'w-8 h-8',
  inverted = false,
}) => (
  <svg
    viewBox="0 0 500 500"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="CUTLY Logo"
  >
    <rect width="500" height="500" fill={inverted ? '#09090B' : '#FF3131'} />
    <path
      d="M50 278 H249 V168 L450 282"
      stroke="#FFFFFF"
      strokeWidth="22"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

/** Official uploaded logo image badge */
export const CutlyLogoBadge: React.FC<{ size?: number; className?: string }> = ({
  size = 36,
  className = '',
}) => (
  <img
    src="/logo.png"
    alt="CUTLY"
    width={size}
    height={size}
    className={`block shrink-0 object-cover ${className}`}
    style={{ width: size, height: size }}
  />
);

/** Sharp downward chevron (Top-left minimize button in Now Playing sketch) */
export const ChevronDownIcon: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M4 8L12 17L20 8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const ChevronUpIcon: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M4 16L12 7L20 16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const ChevronLeftIcon: React.FC<IconProps> = ({ size = 20, className = '', strokeWidth = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M16 4L7 12L16 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const ChevronRightIcon: React.FC<IconProps> = ({ size = 20, className = '', strokeWidth = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M8 4L17 12L8 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

/** Sharp square vertical three-dot menu (Top-right in Now Playing sketch) */
export const MoreVerticalIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="10.5" y="4" width="3" height="3" />
    <rect x="10.5" y="10.5" width="3" height="3" />
    <rect x="10.5" y="17" width="3" height="3" />
  </svg>
);

/** Sharp ribbon bookmark (Next to title/artist in Now Playing sketch) */
export const BookmarkIcon: React.FC<IconProps> = ({ size = 22, filled = false, className = '', strokeWidth = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} className={className}>
    <polygon
      points="5,3 19,3 19,21 12,15.5 5,21"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="miter"
    />
  </svg>
);

/** Sharp Green Upvote Arrow */
export const UpvoteArrowIcon: React.FC<IconProps> = ({ size = 24, filled = false, className = '', strokeWidth = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    {filled ? (
      <polygon
        points="12,3 21,12 15.5,12 15.5,21 8.5,21 8.5,12 3,12"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
    ) : (
      <>
        <path d="M12 20V5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
        <path d="M5 11L12 4L19 11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
      </>
    )}
  </svg>
);

/** Sharp Red Downvote Arrow */
export const DownvoteArrowIcon: React.FC<IconProps> = ({ size = 24, filled = false, className = '', strokeWidth = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    {filled ? (
      <polygon
        points="12,21 21,12 15.5,12 15.5,3 8.5,3 8.5,12 3,12"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
    ) : (
      <>
        <path d="M12 4V19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
        <path d="M5 13L12 20L19 13" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
      </>
    )}
  </svg>
);

/** Sharp Play Triangle */
export const PlayIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <polygon points="6,4 20,12 6,20" />
  </svg>
);

/** Sharp Pause Bars */
export const PauseIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="4" width="4.5" height="16" />
    <rect x="13.5" y="4" width="4.5" height="16" />
  </svg>
);

/** Sharp Previous Track (bar + left triangle, matching sketch) */
export const PrevTrackIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="4" y="5" width="3" height="14" />
    <polygon points="19,5 8,12 19,19" />
  </svg>
);

/** Sharp Next Track (right triangle + bar, matching sketch) */
export const NextTrackIcon: React.FC<IconProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <polygon points="5,5 16,12 5,19" />
    <rect x="17" y="5" width="3" height="14" />
  </svg>
);

/** Sharp Angular Shuffle Arrows */
export const ShuffleIcon: React.FC<IconProps> = ({ size = 20, className = '', strokeWidth = 2.1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 7H8L16 17H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M18 14L21 17L18 20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M3 17H8L10.5 13.8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M13.5 10.2L16 7H21" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M18 4L21 7L18 10" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

/** Sharp Angular Loop / Repeat Arrows */
export const LoopIcon: React.FC<IconProps & { mode?: 'off' | 'all' | 'one' }> = ({
  size = 20,
  className = '',
  strokeWidth = 2.1,
  mode = 'off',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M17 3L20 6L17 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M4 11V6H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M7 21L4 18L7 15" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M20 13V18H4" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" />
    {mode === 'one' && (
      <path d="M11.5 10H12.5V15M11 15H14" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    )}
  </svg>
);

export const HomeIcon: React.FC<IconProps> = ({ size = 20, className = '', filled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <polygon
      points="3,10 12,3 21,10 21,21 15,21 15,14 9,14 9,21 3,21"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="miter"
    />
  </svg>
);

export const RadioIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="10" y="10" width="4" height="4" fill="currentColor" />
    <path d="M6 6L3 9V15L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M18 6L21 9V15L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M8.5 8.5L7 10V14L8.5 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M15.5 8.5L17 10V14L15.5 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="4" y="4" width="12" height="12" stroke="currentColor" strokeWidth="2.2" />
    <path d="M16 16L21 21" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" />
  </svg>
);

export const LibraryIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="3" y="4" width="4" height="16" stroke="currentColor" strokeWidth="2" />
    <rect x="9" y="4" width="4" height="16" stroke="currentColor" strokeWidth="2" />
    <polygon points="15,4 21,6 21,20 15,20" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
  </svg>
);

export const SettingsIcon: React.FC<IconProps> = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <polygon points="12,2 15,4 19,4 20,8 22,12 20,16 19,20 15,20 12,22 9,20 5,20 4,16 2,12 4,8 5,4 9,4" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
    <rect x="9" y="9" width="6" height="6" stroke="currentColor" strokeWidth="2" />
  </svg>
);

export const SunIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="8" y="8" width="8" height="8" stroke="currentColor" strokeWidth="2" />
    <path d="M12 2V5M12 19V22M2 12H5M19 12H22M4.5 4.5L6.8 6.8M17.2 17.2L19.5 19.5M19.5 4.5L17.2 6.8M6.8 17.2L4.5 19.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
  </svg>
);

export const MoonIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <polygon points="14,3 8,9 8,15 14,21 19,19 13,15 13,9 19,5" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
  </svg>
);

export const VolumeIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <polygon points="3,9 8,9 14,4 14,20 8,15 3,15" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
    <path d="M17 8L19 10V14L17 16" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M20 5L22 8V16L20 19" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const VolumeMuteIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <polygon points="3,9 8,9 14,4 14,20 8,15 3,15" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
    <path d="M17 9L22 15M22 9L17 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
  </svg>
);

export const QueueIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M3 6H21M3 12H15M3 18H15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" />
    <polygon points="17,11 22,15 17,19" fill="currentColor" />
  </svg>
);

export const LyricsIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="3" y="4" width="18" height="14" stroke="currentColor" strokeWidth="2" />
    <path d="M7 9H17M7 13H13" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    <polygon points="7,18 11,18 7,22" fill="currentColor" />
  </svg>
);

export const ArtistIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="8" y="3" width="8" height="8" stroke="currentColor" strokeWidth="2" />
    <polygon points="4,21 6,14 18,14 20,21" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
  </svg>
);

export const PlusIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M4 12L9 17L20 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
  </svg>
);

export const EqualizerIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M5 4V20M12 4V20M19 4V20" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    <rect x="3" y="8" width="4" height="4" fill="currentColor" />
    <rect x="10" y="13" width="4" height="4" fill="currentColor" />
    <rect x="17" y="6" width="4" height="4" fill="currentColor" />
  </svg>
);

export const UploadIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 16V4M7 9L12 4L17 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M4 16V20H20V16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const InstallIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 3V15M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" />
    <path d="M4 16V20H20V16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const TrashIcon: React.FC<IconProps> = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M4 6H20M9 6V3H15V6M6 6L7 20H17L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" />
  </svg>
);

export const BoltIcon: React.FC<IconProps> = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <polygon points="13,2 4,14 11,14 10,22 20,10 13,10" />
  </svg>
);
