import { describe, expect, test } from 'bun:test';
import { commitHash, graphRows, roleDuration, rulerBars, stackDiff } from './career';

const now = new Date(2026, 8, 27);

// Mirrors src/config/experiences.ts (newest first).
const spartan = { org: 'Spartan', start: 'Mar 2025', end: 'Present', kind: 'work' as const };
const younet = { org: 'Younet', start: 'Mar 2022', end: 'Mar 2025', kind: 'work' as const };
const qkit = { org: 'QKIT', start: 'Jan 2021', end: 'Dec 2022', kind: 'work' as const };
const uit = { org: 'UIT', start: 'Aug 2019', end: 'Jun 2023', kind: 'education' as const };
const all = [spartan, younet, qkit, uit];

describe('roleDuration', () => {
  test('is inclusive of the end month', () => {
    expect(roleDuration(qkit, now)).toBe('2y');
    expect(roleDuration(younet, now)).toBe('3y 1m');
  });
  test('Present runs to now', () => {
    expect(roleDuration(spartan, now)).toBe('1y 7m');
  });
});

describe('commitHash', () => {
  test('is stable, 7 hex chars, and differs per seed', () => {
    expect(commitHash('Spartan')).toMatch(/^[0-9a-f]{7}$/);
    expect(commitHash('Spartan')).toBe(commitHash('Spartan'));
    expect(commitHash('Spartan')).not.toBe(commitHash('QKIT'));
  });
});

describe('stackDiff', () => {
  test('marks a tool added only in the oldest role that uses it', () => {
    const diff = stackDiff([
      { start: 'Mar 2022', stack: [{ name: 'NestJS' }, { name: 'Redis' }] },
      { start: 'Jan 2021', stack: [{ name: 'NestJS' }, { name: 'Prisma' }] },
    ]);
    expect(diff[0]).toEqual([
      { name: 'NestJS', added: false },
      { name: 'Redis', added: true },
    ]);
    expect(diff[1]).toEqual([
      { name: 'NestJS', added: true },
      { name: 'Prisma', added: true },
    ]);
  });
});

describe('rulerBars', () => {
  const { years, bars, tracks } = rulerBars(all, now);
  test('spans January of the first year to the end of this year', () => {
    expect(years).toEqual([2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]);
  });
  test('overlapping roles get separate tracks, oldest first', () => {
    const track = Object.fromEntries(bars.map((bar) => [bar.entry.org, bar.track]));
    expect(track).toEqual({ UIT: 0, QKIT: 1, Younet: 2, Spartan: 0 });
    expect(tracks).toBe(3);
  });
  test('bars are percentages inside the ruler', () => {
    for (const bar of bars) {
      expect(bar.left).toBeGreaterThanOrEqual(0);
      expect(bar.left + bar.width).toBeLessThanOrEqual(100.0001);
    }
  });
  test('an empty list is empty', () => {
    expect(rulerBars([], now)).toEqual({ years: [], bars: [], tracks: 0 });
  });
});

describe('graphRows', () => {
  const rows = graphRows(all);
  const summary = rows.map((row) => `${row.type}:${row.entry.org}`);
  const cell = (i: number, lane: 0 | 1) => {
    const c = rows[i]?.lanes[lane];
    return c ? `${c.up ? 'u' : '-'}${c.dot ? 'o' : '-'}${c.down ? 'd' : '-'}` : '';
  };

  test('orders commits and the education merge newest first', () => {
    expect(summary).toEqual(['commit:Spartan', 'merge:UIT', 'commit:Younet', 'commit:QKIT', 'commit:UIT']);
  });
  test('main starts at the first job and ends at HEAD', () => {
    expect(cell(0, 0)).toBe('-od'); // HEAD: nothing above
    expect(cell(1, 0)).toBe('u-d'); // passes the merge row
    expect(cell(3, 0)).toBe('uo-'); // first job: nothing below
    expect(cell(4, 0)).toBe('---');
  });
  test('the education branch runs from enrolment to its merge', () => {
    expect(cell(0, 1)).toBe('---');
    expect(cell(1, 1)).toBe('-od'); // merge point: line only below
    expect(cell(2, 1)).toBe('u-d');
    expect(cell(4, 1)).toBe('uo-'); // enrolment: nothing below
  });
});

describe('graphRows: a second, ongoing education branch', () => {
  const msis = { org: 'MSIS', start: 'Dec 2024', end: 'Present', kind: 'education' as const };
  const rows = graphRows([spartan, msis, younet, qkit, uit]);
  const at = (org: string, type = 'commit') => rows.find((r) => r.entry.org === org && r.type === type);
  const lane1 = (org: string, type = 'commit') => {
    const c = at(org, type)?.lanes[1];
    return c ? `${c.up ? 'u' : '-'}${c.dot ? 'o' : '-'}${c.down ? 'd' : '-'}` : '';
  };

  test('opens at its start and stays open to the top', () => {
    expect(lane1('MSIS')).toBe('uo-'); // nothing below its start
    expect(lane1('Spartan')).toBe('u-d'); // passes the newer row, still open
  });
  test('does not join the finished UIT branch', () => {
    expect(lane1('UIT', 'merge')).toBe('-od'); // UIT merged: nothing above
    expect(lane1('Younet')).toBe('u-d'); // under UIT's merge: UIT's line only
  });
});

describe('graphRows: an education merge newer than the last job', () => {
  const msis = { org: 'MSIS', start: 'Nov 2024', end: 'Dec 2026', kind: 'education' as const };
  const rows = graphRows([spartan, msis, younet, qkit, uit]);

  test('the merge is the top row and main runs up to it', () => {
    expect(rows[0]).toMatchObject({ type: 'merge', entry: msis });
    expect(rows[0]?.lanes[0]).toEqual({ up: true, down: true, dot: false });
    expect(rows[1]?.entry).toBe(spartan);
    expect(rows[1]?.lanes[0]).toEqual({ up: true, down: true, dot: true });
  });
});
