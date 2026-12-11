const execute = (acc: number, line: string) => {
  const s = line.split(' ');
  // acc = acc + 48 if acc < 460
  if (s[5] === 'if') {
    const over = s[7] === '>';
    const t = Number(s[8]);

    if (!Number.isFinite(t)) {
      throw new Error('wrong num ' + s[8]);
    }

    if (over && acc <= t) {
      return acc;
    }

    if (!over && acc >= t) {
      return acc;
    }
  }

  const add = s[3] === '+';

  const a = s[2] === 'acc' ? acc : Number(s[2]);
  const b = s[4] === 'acc' ? acc : Number(s[4]);

  return add ? a + b : a - b;
};

const solveLines = (v: number, input: string) => {
  for (const n of input.split('\n')) {
    v = execute(v, n);
  }

  return v;
};

export function part1(input: string): number | string | bigint | undefined {
  return solveLines(2026, input);
}

const reverse = (leftSide: number, a: string, sign: string, b: string) => {
  const add = sign === '+';

  if (a === 'acc') {
    const bV = Number(b);
    return add ? leftSide - bV : leftSide + bV;
  } else {
    const aV = Number(a);
    return add ? leftSide - aV : aV - leftSide;
  }
};

type Range = {
  from: number;
  to: number;
};

const reverseSolve = (possible: Range[], line: string) => {
  const s = line.split(' '); // acc = acc + 48 if acc < 460

  const hasCondition = s[5] === 'if';

  if (!hasCondition) {
    return possible.map((ra) => {
      const fromR = reverse(ra.from, s[2]!, s[3]!, s[4]!);
      const toR = reverse(ra.to, s[2]!, s[3]!, s[4]!);

      return { from: Math.min(fromR, toR), to: Math.max(fromR, toR) };
    });
  }

  const next: Range[] = [];

  const over = s[7] === '>';
  const splitPoint = Number(s[8]);

  for (const ra of possible) {
    const fromR = reverse(ra.from, s[2]!, s[3]!, s[4]!);
    const toR = reverse(ra.to, s[2]!, s[3]!, s[4]!);

    const executed = {
      from: Math.min(fromR, toR),
      to: Math.max(fromR, toR),
    };
    const skipped = { ...ra };

    if (over) {
      executed.from = Math.max(executed.from, splitPoint + 1);
      skipped.to = Math.min(skipped.to, splitPoint);
    } else {
      executed.to = Math.min(executed.to, splitPoint - 1);
      skipped.from = Math.max(skipped.from, splitPoint);
    }

    if (executed.from <= executed.to) next.push(executed);
    if (skipped.from <= skipped.to) next.push(skipped);
  }

  return next;
};

const mergeRanges = (ranges: Range[]) => {
  const merged: Range[] = [];

  for (const range of ranges.sort((a, b) => a.from - b.from)) {
    const last = merged.at(-1);

    if (last && range.from <= last.to + 1) {
      last.to = Math.max(last.to, range.to);
    } else {
      merged.push({ ...range });
    }
  }

  return merged;
};

export function part2(input: string): number | string | bigint | undefined {
  let desired: Range[] = [{ from: 2026, to: 2026 }];

  const lines = input.trim().split('\n').toReversed();

  for (const l of lines) {
    desired = mergeRanges(reverseSolve(desired, l));
  }

  return desired.reduce((total, range) => total + range.to - range.from + 1, 0);
}
