import { useId } from "react";

interface Props { className?: string; }

// Иконка по концепту: полу-шестерня слева + диск справа, cyan/teal
export const AppIcon: React.FC<Props> = ({ className = "" }) => {
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="298" height="512" />
        </clipPath>
      </defs>
      {/* Шестерня (левая часть) */}
      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(212 252)">
          <g fill="#2f8f88">
            <rect x="-30" y="-198" width="60" height="78" rx="14" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(45)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(90)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(135)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(180)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(225)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(270)" />
            <rect x="-30" y="-198" width="60" height="78" rx="14" transform="rotate(315)" />
          </g>
          <circle r="152" fill="#2f8f88" />
          <path d="M0,0 L-58,-140 A152,152 0 0 1 58,-140 Z" fill="#00e5ff" />
          <path d="M0,0 L-140,58 A152,152 0 0 1 -58,140 Z" fill="#00e5ff" />
          <path d="M0,0 L58,140 A152,152 0 0 0 140,58 Z" fill="#00e5ff" />
        </g>
      </g>
      {/* Диск (справа поверх) */}
      <g transform="translate(342 322)">
        <circle r="118" fill="#2f8f88" />
        <path d="M0,0 L-44,-109 A118,118 0 0 1 44,-109 Z" fill="#00e5ff" />
        <path d="M0,0 L109,-44 A118,118 0 0 1 109,44 Z" fill="#00e5ff" />
        <path d="M0,0 L44,109 A118,118 0 0 1 -44,109 Z" fill="#00e5ff" />
        <path d="M0,0 L-109,44 A118,118 0 0 1 -109,-44 Z" fill="#00e5ff" />
        <circle r="52" fill="#f4f7f9" />
        <circle r="26" fill="#00e5ff" />
        <circle cx="-18" cy="-72" r="15" fill="#00e5ff" />
      </g>
      {/* Точка на шестерне */}
      <circle cx="252" cy="148" r="14" fill="#00e5ff" />
    </svg>
  );
};