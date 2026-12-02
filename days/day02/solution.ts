const indexes: Record<string, number> = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};

const findNumber = (current: string, next: string) => {
  if (current == next) {
    return 6;
  }

  let ci = indexes[current]!;
  let ni = indexes[next]!;

  if (ni < ci) {
    ni += 6;
  }

  return ni - ci;
};

export function part1(input: string): number | string | bigint | undefined {
  let current = 'r';
  let count = 0;

  for (let n of input) {
    count += findNumber(current, n);
    current = n;
  }

  return count;
}

const getSortedDistances = (from: string) => {
  return Object.keys(indexes)
    .map((v) => [v, findNumber(from, v)] as [string, number])
    .sort((a, b) => b[1]! - a[1]!);
};

export function part2(input: string): number | string | bigint | undefined {
  const available: Record<string, number> = {
    r: 0,
    o: 0,
    y: 0,
    g: 0,
    b: 0,
    v: 0,
  };

  for (let n of input) {
    available[n]!++;
  }

  console.log(available);

  let current = 'r';
  let travel = 0;

  while (true) {
    const options = getSortedDistances(current);

    let pick = null;
    for (const opt of options) {
      if (available[opt[0]]! > 0) {
        pick = opt;
        available[opt[0]]!--;
        break;
      }
    }

    if (!pick) {
      break;
    }

    travel += pick[1]!;
    current = pick[0]!;
  }

  return travel;
}
