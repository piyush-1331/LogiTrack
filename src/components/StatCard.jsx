export default function StatCard({ icon: Icon, label, value, accent = "text-accent", suffix, onClick }) {
  const isClickable = !!onClick;
  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-lg border border-border bg-surface p-5 shadow-panel transition-all ${
        isClickable
          ? "cursor-pointer hover:border-accent/50 hover:bg-surface-2/40 active:scale-[0.98] select-none"
          : "hover:border-text-faint/40"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-text-faint">{label}</span>
        {Icon && (
          <span className={`rounded-md bg-surface-2 p-1.5 ${accent}`}>
            <Icon size={16} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="font-display text-4xl font-bold tracking-tight text-text">{value}</span>
        {suffix && <span className="text-sm text-text-faint">{suffix}</span>}
      </div>
      <span className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-current transition-transform duration-200 group-hover:scale-x-100 ${accent}`} />
    </div>
  );
}
