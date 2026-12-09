import { CoordMap } from '../../utils/coordMap';

type PositionKey = 'left' | 'right' | 'bottom' | 'top';

const expectConnection: Record<PositionKey, string[]> = {
  left: ['-', 'L', 'F'],
  right: ['-', '7', 'J'],
  bottom: ['|', 'L', 'J'],
  top: ['|', 'F', '7'],
};

const blocked: Record<PositionKey, string[]> = {
  left: ['#', '|', 'J', '7'],
  right: ['#', '|', 'L', 'F'],
  bottom: ['#', '-', 'F', '7'],
  top: ['#', '-', 'L', 'J'],
};

const findStatus = (side: PositionKey, v: string | null) => {
  if (v == null) {
    v = '#';
  }

  if (expectConnection[side]?.includes(v)) {
    return 'expect';
  }
  if (blocked[side]?.includes(v)) {
    return 'blocked';
  }

  return 'unknown';
};

const conns: Record<string, string> = {
  'left-right': '-',
  'top-bottom': '|',
  'bottom-right': 'F',
  'bottom-left': '7',
  'top-right': 'L',
  'top-left': 'J',
};

const findConn = (a: PositionKey, b: PositionKey) => {
  const opt1 = conns[`${a}-${b}`];
  const opt2 = conns[`${b}-${a}`];

  if (!opt1 && !opt2) {
    console.log(a, b);
    throw 'no opt';
  }
  return opt1 || opt2;
};

const getPairs = (arr: string[]) =>
  arr.flatMap((a, i) => arr.slice(i + 1).map((b) => [a, b]));

export const findValue = (m: CoordMap, x: number, y: number) => {
  const me = m.get({ y, x });

  if (me != '.') {
    return [];
  }

  const statuses: Record<PositionKey, string> = {
    left: findStatus('left', m.get({ x: x - 1, y })),
    right: findStatus('right', m.get({ x: x + 1, y })),
    top: findStatus('top', m.get({ x: x, y: y - 1 })),
    bottom: findStatus('bottom', m.get({ x: x, y: y + 1 })),
  };

  const mustExist: PositionKey[] = [];
  const canExist: PositionKey[] = [];

  for (const k of Object.keys(statuses)) {
    const st = statuses[k as PositionKey];

    if (st === 'expect') {
      mustExist.push(k as PositionKey);
    }

    if (st !== 'blocked') {
      canExist.push(k as PositionKey);
    }
  }

  if (mustExist.length > 2 || canExist.length < 2) {
    throw 'impossible';
  }

  if (mustExist.length > 1) {
    // @ts-ignore
    return [findConn(...mustExist)];
  }

  if (canExist.length === 2) {
    // @ts-ignore
    return [findConn(...canExist)];
  }

  return getPairs(canExist)
    .filter((pair) => mustExist.every((side) => pair.includes(side)))
    .map(([a, b]) => findConn(a as PositionKey, b as PositionKey));
};

const cost: Record<string, number> = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13,
};

const count = (piece: string, x: number, y: number) => {
  const base = cost[piece];
  if (!base) {
    return 0;
  }
  return base * (1 + x * 1000 + y);
};

export const fullCost = (m: CoordMap) => {
  let co = 0;

  for (const c of m.getAllCoords()) {
    const v = m.get(c);
    co += count(v!, c.x, c.y);
  }
  return co;
};

const solveMap = (m: CoordMap) => {
  while (true) {
    let updated = 0;

    for (const c of m.getAllCoords()) {
      const newVal = findValue(m, c.x, c.y);
      if (newVal?.length === 1) {
        m.set({ y: c.y, x: c.x, value: newVal[0]! });
        updated++;
      }
    }

    if (!updated) break;
  }
};

export function part1(input: string): number | string | bigint | undefined {
  const m = new CoordMap(input);

  solveMap(m);

  m.print();

  return fullCost(m);
}

const countUnsolved = (m: CoordMap) => {
  return Object.values(m.vals).filter((v) => v === '.').length;
};

//gptd
export const hasShortCycle = (m: CoordMap) => {
  const total = Object.values(m.vals).filter((v) => v !== '#').length;
  const visited = new Set<string>();

  const directions: Record<PositionKey, { x: number; y: number }> = {
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
    top: { x: 0, y: -1 },
    bottom: { x: 0, y: 1 },
  };

  const exits: Record<string, PositionKey[]> = {};
  for (const [sides, piece] of Object.entries(conns)) {
    exits[piece] = sides.split('-') as PositionKey[];
  }

  for (const c of m.getAllCoords()) {
    if (!exits[m.get(c)!] || visited.has(`${c.y}-${c.x}`)) {
      continue;
    }

    const stack = [c];
    let length = 0;
    let closed = true;

    while (stack.length) {
      const curr = stack.pop()!;
      const key = `${curr.y}-${curr.x}`;
      if (visited.has(key)) continue;

      visited.add(key);
      length++;

      for (const side of exits[m.get(curr)!]!) {
        const d = directions[side];
        const next = { x: curr.x + d.x, y: curr.y + d.y };

        if (findStatus(side, m.get(next)) !== 'expect') {
          closed = false;
          continue;
        }

        stack.push(next);
      }
    }

    if (closed && length < total) return true;
  }

  return false;
};

let t = 0;

const solveMapWitAssumptions = (m: CoordMap): CoordMap | null => {
  try {
    solveMap(m);
  } catch (e) {
    return null;
  }

  if (hasShortCycle(m)) return null;

  const us = countUnsolved(m);

  if (us == 0) {
    return m;
  }

  t++;
  if (t % 100 == 0) {
    console.log(us);
  }

  let selected: { x: number; y: number } | null = null;
  let candidates: ReturnType<typeof findValue> = [];

  for (const c of m.getAllCoords()) {
    if (m.get(c) !== '.') {
      continue;
    }

    const possible = findValue(m, c.x, c.y);
    if (!selected || possible.length < candidates.length) {
      selected = c;
      candidates = possible;
    }
  }

  if (!selected) return null;

  for (const p of candidates) {
    const newMap = m.clone();
    newMap.set({ ...selected, value: p! });

    const r = solveMapWitAssumptions(newMap);
    if (r) {
      return r;
    }
  }

  return null;
};

export function part2(input: string): number | string | bigint | undefined {
  const m = new CoordMap(input);

  const r = solveMapWitAssumptions(m);

  if (!r) {
    throw 'no result';
  }

  r.print();

  return fullCost(r);
}
