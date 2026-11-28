// Workout (P110): the review's bodyweight and distance ran, one value each per day.

export type WorkoutField = 'bodyweight' | 'distance';

export interface WorkoutDay {
  date: string;
  /** kg, or null when not logged. */
  bodyweight: number | null;
  /** km, or null when not logged. */
  distance: number | null;
}

/** What gets saved for a typed value: rounded to 2 decimals; zero, negative or not a number clears it (null). */
export function workoutValue(v: number | null): number | null {
  if (v === null || !Number.isFinite(v)) return null;
  const r = Math.round(v * 100) / 100;
  return r > 0 ? r : null;
}

const n2 = (v: number) => v.toFixed(2);

/** Month's Bodyweight corner: the latest value and the change since the first weigh-in, e.g. `71.80 kg · −1.20 kg`. */
export function bodyweightSummary(days: WorkoutDay[]): string | null {
  const w = days.filter((d) => d.bodyweight !== null).sort((a, b) => a.date.localeCompare(b.date));
  if (!w.length) return null;
  const first = w[0].bodyweight!;
  const last = w[w.length - 1].bodyweight!;
  if (w.length === 1) return `${n2(last)} kg`;
  const change = Math.round((last - first) * 100) / 100;
  const sign = change > 0 ? '+' : change < 0 ? '−' : '±';
  return `${n2(last)} kg · ${sign}${n2(Math.abs(change))} kg`;
}

/** Month's Distance ran corner: the total and the number of runs, e.g. `42.50 km · 9 runs`. */
export function distanceSummary(days: WorkoutDay[]): string | null {
  const r = days.filter((d) => d.distance !== null);
  if (!r.length) return null;
  const total = Math.round(r.reduce((t, d) => t + d.distance!, 0) * 100) / 100;
  return `${n2(total)} km · ${r.length} ${r.length === 1 ? 'run' : 'runs'}`;
}
