export function HeartIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path
        d="M12 21c-.3 0-.6-.1-.8-.3C8 17.9 4 14.6 4 10.5 4 8 6 6 8.5 6c1.7 0 3.2.9 4 2.3C13.3 6.9 14.8 6 16.5 6 19 6 21 8 21 10.5c0 4.1-4 7.4-7.2 10.2-.2.2-.5.3-.8.3z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BookmarkIcon({ filled = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path
        d="M7 4.75h10a1 1 0 0 1 1 1V20l-6-3.4L6 20V5.75a1 1 0 0 1 1-1Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path d="M8 6.5 18 12 8 17.5V6.5Z" fill="currentColor" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path d="M8 6.5h3.2v11H8zM12.8 6.5H16v11h-3.2z" fill="currentColor" />
    </svg>
  );
}

export function SkipNextIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path d="M6 7.2 14.6 12 6 16.8V7.2Zm9.7-.7h2.3v11h-2.3v-11Z" fill="currentColor" />
    </svg>
  );
}

export function SkipPreviousIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path d="M18 7.2 9.4 12l8.6 4.8V7.2Zm-9.7-.7H6v11h2.3v-11Z" fill="currentColor" />
    </svg>
  );
}
export function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LyricsIcon({ active = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon-svg">
      <path d="M15 6.5H3M13 11.5H3M9 16.5H3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m17 9.5 4 2.5-4 2.5V9.5Z" stroke="currentColor" strokeWidth="1.8" fill={active ? 'currentColor' : 'none'} strokeLinejoin="round" />
    </svg>
  );
}
