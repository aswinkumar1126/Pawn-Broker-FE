type AuditEntry = { id: string; label: string; detail: string }

export function AuditTimeline({ entries }: { entries: AuditEntry[] }) {
  return (
    <ol className="ml-1 border-l border-border">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="relative pb-4 pl-5 last:pb-0"
        >
          <span
            aria-hidden
            className="absolute top-1.5 -left-1 size-2 rounded-full bg-brand-ink"
          />
          <strong className="text-sm font-medium">{entry.label}</strong>
          <p className="mt-1 text-xs text-muted-foreground">{entry.detail}</p>
        </li>
      ))}
    </ol>
  )
}
