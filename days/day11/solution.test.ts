import { expect, test } from 'bun:test';
import { part1, part2 } from './solution.ts';

test('part 1 puzzle example', async () => {
  const input = await Bun.file(`${import.meta.dir}/example copy.txt`).text();
  expect(part1(input)).toBe(3545);
});

test('part 2 includes both executed and skipped branches', () => {
  expect(part2('acc = acc + 1 if acc < 2026')).toBe(2);
  expect(part2('acc = acc + -1 if acc > 2026')).toBe(2);
});

test('part 2 excludes the threshold from the executed branch', () => {
  expect(part2('acc = acc + 1 if acc < 2025')).toBe(1);
  expect(part2('acc = acc + -1 if acc > 2027')).toBe(1);
});

test('part 2 handles empty preimages', () => {
  expect(part2('acc = acc + 1 if acc > 2025')).toBe(0);
  expect(part2('acc = acc + -1 if acc < 2027')).toBe(0);
});

test('part 2 reverses reflected ranges and counts each integer once', () => {
  expect(part2(`acc = 4052 - acc
acc = acc + 1 if acc < 2026`)).toBe(2);
  expect(part2(`acc = acc + 0 if acc < 2026
acc = acc + 1 if acc < 2026\n`)).toBe(2);
});

test('part 2 matches exhaustive forward execution for mixed programs', () => {
  let seed = 11;
  const random = (limit: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % limit;
  };

  for (let program = 0; program < 100; program++) {
    const instructions = Array.from({ length: 8 }, () => ({
      reflect: random(2) === 0,
      value: random(41) - 20,
      condition: random(3),
      threshold: random(41) - 20,
    }));
    const lines = instructions.map(({ reflect, value, condition, threshold }) => {
      const operation = reflect ? `${value} - acc` : `acc + ${value}`;
      const suffix = condition === 0 ? '' : ` if acc ${condition === 1 ? '<' : '>'} ${threshold}`;
      return `acc = ${operation}${suffix}`;
    });
    lines.push('acc = acc + 2026');

    let expected = 0;
    // Eight operations change the absolute value by at most 160 in total,
    // so every starting value that can reach zero is inside these bounds.
    for (let start = -160; start <= 160; start++) {
      let acc = start;
      for (const { reflect, value, condition, threshold } of instructions) {
        if (condition === 1 && acc >= threshold) continue;
        if (condition === 2 && acc <= threshold) continue;
        acc = reflect ? value - acc : acc + value;
      }
      if (acc === 0) expected++;
    }

    expect(part2(lines.join('\n'))).toBe(expected);
  }
});
