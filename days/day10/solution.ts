import { CoordMap, formatMapKey } from '../../utils/coordMap';

type Robot = {
  x: number;
  y: number;
  steps: string;
};

const findPossible = (map: CoordMap, start: Robot) => {
  const opts: Robot[] = [start];

  const bestTo: Record<string, string> = {};

  while (opts.length) {
    const n = opts.pop();

    if (!n) {
      continue;
    }

    const k = formatMapKey(n.y, n.x);

    if (bestTo[k] && bestTo[k].length <= n.steps.length) {
      continue;
    }

    bestTo[k] = n.steps;

    const next: Robot[] = [
      { x: n.x + 1, y: n.y, steps: n.steps + 'R' },
      {
        x: n.x - 1,
        y: n.y,
        steps: n.steps + 'L',
      },
      {
        x: n.x,
        y: n.y + 1,
        steps: n.steps + 'D',
      },
      {
        x: n.x,
        y: n.y - 1,
        steps: n.steps + 'U',
      },
    ].filter((v) => ['.', 'S'].includes(map.get(v)!));

    opts.push(...next);
  }

  return bestTo;
};

const solvePlace = (input: string) => {
  const map = new CoordMap(input);

  const robots = [];

  for (const co of map.getAllCoords()) {
    const v = map.get(co);

    if (v === '@') {
      robots.push({ x: co.x, y: co.y, steps: '' });
    }
  }

  let total = 0;

  for (const robot of robots) {
    const possible = findPossible(map, robot);

    for (const point of map.getAllCoords()) {
      const pp = map.get(point);

      const path = possible[formatMapKey(point.y, point.x)];

      if (pp == 'S' && path) {
        total += path.length;
      }
    }
  }
  return total;
};

export function part1(input: string): number | string | bigint | undefined {
  const places = input.split('\n\n');

  let total = 1;
  for (const p of places) {
    total = total * solvePlace(p);
  }

  return total;
}

type C = { x: number; y: number; steps: number };

const distanceToTarget = (map: CoordMap) => {
  const opts: C[] = [];

  for (const p of map.getAllCoords()) {
    if (map.get(p) === 'S') {
      opts.push({ ...p, steps: 0 });
    }
  }

  const bestTo: Record<string, number> = {};

  while (opts.length) {
    const n = opts.shift();

    if (!n) {
      continue;
    }

    const k = formatMapKey(n.y, n.x);

    if (bestTo[k] !== undefined && bestTo[k] <= n.steps) {
      continue;
    }
    bestTo[k] = n.steps;

    const next: C[] = [
      { x: n.x + 1, y: n.y, steps: n.steps + 1 },
      {
        x: n.x - 1,
        y: n.y,
        steps: n.steps + 1,
      },
      {
        x: n.x,
        y: n.y + 1,
        steps: n.steps + 1,
      },
      {
        x: n.x,
        y: n.y - 1,
        steps: n.steps + 1,
      },
    ].filter((v) => ['.', '@'].includes(map.get(v)!));

    opts.push(...next);
  }

  return bestTo;
};

type Dir = 'R' | 'L' | 'U' | 'D';

const moveWithFallback = (m: CoordMap, p: { x: number; y: number }, d: Dir) => {
  const n = { ...p };

  switch (d) {
    case 'R':
      n.x++;
      break;
    case 'L':
      n.x--;
      break;
    case 'U':
      n.y--;
      break;
    case 'D':
      n.y++;
      break;
  }

  if (m.get(n) === '#') {
    return p;
  }
  return n;
};

const solvePlace2 = (input: string) => {
  const map = new CoordMap(input);

  const dist = distanceToTarget(map);

  const robots: Omit<Robot, 'steps'>[] = [];

  for (const co of map.getAllCoords()) {
    const v = map.get(co);

    if (v === '@') {
      robots.push({ x: co.x, y: co.y });
    }
  }

  type Option = {
    r: typeof robots;
    p: number;
    f: number;
  };

  const aStarScore = (o: Omit<Option, 'f'>) =>
    o.p + Math.max(...o.r.map((v) => dist[formatMapKey(v.y, v.x)]!));

  let options: Option[] = [
    { r: robots, p: 0, f: aStarScore({ r: robots, p: 0 }) },
  ];

  const stateKey = (r: typeof robots) =>
    r.map((v) => formatMapKey(v.y, v.x)).join('|');
  const bestG = new Map([[stateKey(robots), 0]]);

  while (options.length) {
    const bestIndex = options.reduce((bestIndex, candidate, i) => {
      const best = options[bestIndex]!;
      if (
        candidate.f < best.f ||
        (candidate.f === best.f && candidate.p > best.p)
      ) {
        return i;
      }
      return bestIndex;
    }, 0);

    const n = options.splice(bestIndex, 1)[0]!;

    if (n.p !== bestG.get(stateKey(n.r))) continue;

    const done = n.r.every((v) => map.get(v) === 'S');

    if (done) {
      return n.p;
    }

    const opts = ['R', 'L', 'U', 'D']
      .map((v) => {
        const nn = {
          p: n.p + 1,
          r: n.r.map((robot) => moveWithFallback(map, robot, v as Dir)),
        };
        return { ...nn, f: aStarScore(nn) };
      })
      .filter((newOption) =>
        newOption.r.some((r, i) => r.x !== n.r[i]!.x || r.y !== n.r[i]!.y),
      );

    for (const opt of opts) {
      const key = stateKey(opt.r);
      if (opt.p >= (bestG.get(key) ?? Infinity)) continue;

      bestG.set(key, opt.p);
      options.push(opt);
    }
  }

  return 0;
};

export function part2(input: string): number | string | bigint | undefined {
  const places = input.split('\n\n');

  let total = 1;
  for (const p of places) {
    total = total * solvePlace2(p);
    console.log('new total', total);
  }

  return total;
}
