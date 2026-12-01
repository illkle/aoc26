export function part1(input: string): number | string | bigint | undefined {
  const nums = input.split('\n').map(Number);
  const count: Record<number, number> = {};

  for (const n of nums) {
    if (n in count) {
      count[n]! += 1;
    } else {
      count[n] = 1;
    }
  }

  const sorted = Object.entries(count).sort((a, b) => b[1] - a[1]);

  return Number(sorted[0]![0]) * Number(sorted[1]![0]) * Number(sorted[2]![0]);
}

export function part2(input: string): number | string | bigint | undefined {
  const nums = input.split('\n').map(Number);
  const count: Record<number, number> = {};

  for (const n of nums) {
    if (n in count) {
      count[n]! += 1;
    } else {
      count[n] = 1;
    }
  }

  const sorted = Object.entries(count).sort((a, b) => a[1] - b[1]);

  return Number(sorted[0]![0]) * Number(sorted[1]![0]) * Number(sorted[2]![0]);
}
