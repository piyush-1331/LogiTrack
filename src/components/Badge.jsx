const TONES = {
  moving: { text: "text-success", border: "border-success/30", bg: "bg-success-dim", label: "Moving" },
  "on-time": { text: "text-success", border: "border-success/30", bg: "bg-success-dim", label: "On time" },
  idle: { text: "text-text-muted", border: "border-border", bg: "bg-surface-2", label: "Idle" },
  unassigned: { text: "text-text-muted", border: "border-border", bg: "bg-surface-2", label: "Unassigned" },
  delayed: { text: "text-warning", border: "border-warning/30", bg: "bg-warning-dim", label: "Delayed" },
  warning: { text: "text-warning", border: "border-warning/30", bg: "bg-warning-dim", label: "Warning" },
  danger: { text: "text-danger", border: "border-danger/30", bg: "bg-danger-dim", label: "Critical" },
  success: { text: "text-success", border: "border-success/30", bg: "bg-success-dim", label: "Optimized" },
  Critical: { text: "text-danger", border: "border-danger/30", bg: "bg-danger-dim", label: "Critical" },
  High: { text: "text-warning", border: "border-warning/30", bg: "bg-warning-dim", label: "High" },
  Medium: { text: "text-text-muted", border: "border-border", bg: "bg-surface-2", label: "Medium" },
  Low: { text: "text-text-faint", border: "border-border", bg: "bg-surface-2", label: "Low" },
};

export default function Badge({ tone = "idle", pulse = false, children }) {
  const t = TONES[tone] ?? TONES.idle;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-semibold uppercase leading-none tracking-[0.04em] ${t.bg} ${t.text} ${t.border}`}
    >
      {pulse && (
        <span className={`pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-current ${t.text}`} />
      )}
      {children ?? t.label}
    </span>
  );
}
