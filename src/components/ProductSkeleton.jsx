export default function ProductSkeleton({ count = 4 }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '1.5rem',
      }}
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            border: '1px solid var(--border-hairline)',
            backgroundColor: 'var(--orve-cream-soft)',
          }}
        >
          <div className="orve-skeleton" style={{ aspectRatio: '3 / 4', width: '100%' }} />
          <div style={{ padding: '1rem', display: 'grid', gap: '0.6rem' }}>
            <div className="orve-skeleton" style={{ height: '12px', width: '40%' }} />
            <div className="orve-skeleton" style={{ height: '22px', width: '85%' }} />
            <div className="orve-skeleton" style={{ height: '16px', width: '30%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
