export default function Card({ title, eyebrow, action, children, className = "", padded = true, accent = false }) {
  return (
    <div
      className={`rounded-lg border border-border bg-surface shadow-panel ${accent ? "border-t-2 border-t-accent" : ""} ${padded ? "p-5" : ""} ${className}`}
    >
      {(title || action || eyebrow) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            {eyebrow && (
              <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-text-faint">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">
                {title}
              </h2>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
