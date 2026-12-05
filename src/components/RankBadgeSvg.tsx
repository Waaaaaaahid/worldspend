"use client";

export function RankBadgeSvg({ rank, size = 36 }: { rank: number; size?: number }) {
  if (rank === 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Gold Rank 1 Badge">
        <defs>
          <linearGradient id="wsGoldGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill="url(#wsGoldGrad)" fillOpacity="0.16" stroke="url(#wsGoldGrad)" strokeWidth="1.8" />
        <path
          d="M11 25L13 14L17.5 18.5L20 12L22.5 18.5L27 14L29 25H11Z"
          fill="url(#wsGoldGrad)"
        />
        <rect x="12" y="26.5" width="16" height="2.4" rx="1.2" fill="#FDE047" />
      </svg>
    );
  }

  if (rank === 2) {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Silver Rank 2 Badge">
        <defs>
          <linearGradient id="wsSilverGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="55%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill="url(#wsSilverGrad)" fillOpacity="0.14" stroke="url(#wsSilverGrad)" strokeWidth="1.8" />
        <path
          d="M20 9L28 13V20.5C28 25.4 24.6 29.6 20 31C15.4 29.6 12 25.4 12 20.5V13L20 9Z"
          fill="url(#wsSilverGrad)"
          fillOpacity="0.88"
        />
        <text x="20" y="23.5" textAnchor="middle" fontSize="11" fontWeight="700" fill="#060913">
          2
        </text>
      </svg>
    );
  }

  if (rank === 3) {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-label="Bronze Rank 3 Badge">
        <defs>
          <linearGradient id="wsBronzeGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDBA74" />
            <stop offset="55%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill="url(#wsBronzeGrad)" fillOpacity="0.15" stroke="url(#wsBronzeGrad)" strokeWidth="1.8" />
        <polygon
          points="20,9 23.2,15.5 30.4,16.5 25.2,21.5 26.4,28.7 20,25.3 13.6,28.7 14.8,21.5 9.6,16.5 16.8,15.5"
          fill="url(#wsBronzeGrad)"
        />
        <text x="20" y="23.2" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#060913">
          3
        </text>
      </svg>
    );
  }

  return null;
}
