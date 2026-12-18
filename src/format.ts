const DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const DATE_TIME = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDate(iso: string | null): string {
  return iso ? DATE.format(new Date(iso)) : '—';
}

export function formatDateTime(iso: string | null): string {
  return iso ? DATE_TIME.format(new Date(iso)) : '—';
}

const RELATIVE = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' });
const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['minute', 60],
  ['hour', 24],
  ['day', 7],
  ['week', 4.35],
  ['month', 12],
  ['year', Infinity],
];

/**
 * "5 minutes ago", "yesterday". A list is scanned for what changed recently,
 * and that reads faster as a distance than as a date — the exact timestamp
 * goes in the cell's `title`.
 */
export function formatRelative(iso: string | null): string {
  if (!iso) return '—';
  let delta = (new Date(iso).getTime() - Date.now()) / 60_000;
  if (Math.abs(delta) < 1) return 'just now';
  for (const [unit, size] of STEPS) {
    if (Math.abs(delta) < size) return RELATIVE.format(Math.round(delta), unit);
    delta /= size;
  }
  return formatDate(iso);
}
