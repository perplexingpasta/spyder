import { describe, expect, it } from 'vitest';
import { bodyweightSummary, distanceSummary, workoutValue, type WorkoutDay } from './workout';

const day = (date: string, bodyweight: number | null, distance: number | null): WorkoutDay => ({ date, bodyweight, distance });

describe('workoutValue (P110)', () => {
  it('rounds to 2 decimals', () => {
    expect(workoutValue(72.456)).toBe(72.46);
    expect(workoutValue(5.2)).toBe(5.2);
  });
  it('clears zero, negative, blank and non-numbers', () => {
    expect(workoutValue(0)).toBeNull();
    expect(workoutValue(-3)).toBeNull();
    expect(workoutValue(0.004)).toBeNull();
    expect(workoutValue(null)).toBeNull();
    expect(workoutValue(Number.NaN)).toBeNull();
  });
});

describe('bodyweightSummary (P110)', () => {
  it('shows the latest value and the change since the first weigh-in, by date', () => {
    expect(bodyweightSummary([day('2026-11-20', 71.8, null), day('2026-11-02', 73, 5), day('2026-11-10', null, 3)])).toBe(
      '71.80 kg · −1.20 kg',
    );
    expect(bodyweightSummary([day('2026-11-02', 70, null), day('2026-11-05', 70.5, null)])).toBe('70.50 kg · +0.50 kg');
    expect(bodyweightSummary([day('2026-11-02', 70, null), day('2026-11-05', 70, null)])).toBe('70.00 kg · ±0.00 kg');
  });
  it('a lone weigh-in shows just the value; none shows nothing', () => {
    expect(bodyweightSummary([day('2026-11-02', 72.4, null)])).toBe('72.40 kg');
    expect(bodyweightSummary([day('2026-11-02', null, 5)])).toBeNull();
  });
});

describe('distanceSummary (P110)', () => {
  it('shows the total and the number of runs', () => {
    expect(distanceSummary([day('2026-11-01', 70, 5.25), day('2026-11-03', null, 10.1), day('2026-11-04', 70, null)])).toBe(
      '15.35 km · 2 runs',
    );
    expect(distanceSummary([day('2026-11-01', null, 3)])).toBe('3.00 km · 1 run');
    expect(distanceSummary([day('2026-11-01', 70, null)])).toBeNull();
  });
});
