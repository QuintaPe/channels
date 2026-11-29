/** Placeholder grid shown on the very first load (no cached list yet). */
export function ChannelSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando canales" className="space-y-4">
      <div className="h-5 w-40 animate-pulse rounded bg-secondary" />
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            className="h-[179px] animate-pulse rounded-lg border border-border bg-card"
          />
        ))}
      </div>
    </div>
  );
}
