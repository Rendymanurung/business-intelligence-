export default function ChartTooltip({ title, rows, footer }) {
  return (
    <div className="bg-[var(--bg-elevated)] border border-[var(--accent-gold)]/50 rounded-xl shadow-lg px-3.5 py-2.5 text-xs text-[var(--text-primary)] max-w-[260px]">
      {title && (
        <p className="font-cinzel font-semibold text-[var(--text-primary)] pb-1.5 mb-1.5 border-b border-[var(--border-subtle)]">
          {title}
        </p>
      )}
      <div className="space-y-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
              {row.color && (
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: row.color }}
                  aria-hidden="true"
                />
              )}
              <span>{row.label}</span>
            </span>
            <span className="font-fira font-semibold text-[var(--text-primary)] tabular-nums">
              {row.value}
            </span>
          </div>
        ))}
      </div>
      {footer && (
        <p className="mt-2 pt-1.5 border-t border-[var(--border-subtle)] text-[var(--text-muted)]">
          {footer}
        </p>
      )}
    </div>
  );
}
