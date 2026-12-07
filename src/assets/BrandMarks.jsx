export function OrveWordmark({ className = '', color = 'currentColor' }) {
  return (
    <span
      className={className}
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 600,
        letterSpacing: '0.24em',
        color,
        display: 'inline-flex',
        alignItems: 'center',
        lineHeight: 1,
      }}
    >
      ORVÉ
    </span>
  );
}

export function OrveMonogram({ size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="60" height="60" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="32" cy="32" r="17" stroke="#EF713C" strokeWidth="2.2" />
      <line x1="16" y1="48" x2="48" y2="16" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}
