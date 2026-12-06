type SortedConns = Record<string, string[]>;

type PositionsDetermined = Record<string, string>;

const sortThings = (input: string) => {
  const conns = input.split('\n');

  const connections: SortedConns = {};

  const add = (key: string, value: string[]) => {
    if (connections[key]) {
      connections[key].push(...value);
    } else {
      connections[key] = [...value];
    }
  };

  for (const c of conns) {
    const [from, too] = c.split('-');

    const toList = too?.split(',');

    add(from!, toList!);

    for (const en of toList!) {
      add(en, [from!]);
    }
  }

  return connections;
};

const findFirstCorner = (c: SortedConns): string => {
  for (const pair of Object.entries(c)) {
    if (pair[1]?.length == 2) {
      return pair[0];
    }
  }
  return '';
};

type Coord = string;
type Light = string;

type LightToCoord = Record<Light, Coord>;
type CoordToLight = Record<Coord, Light>;

class CLMap {
  lightToCoord: LightToCoord;
  coordToLight: CoordToLight;

  constructor() {
    this.lightToCoord = {};
    this.coordToLight = {};
  }

  set(coord: Coord, light: Light) {
    this.lightToCoord[light] = coord;
    this.coordToLight[coord] = light;
  }

  shiftBy(x: number, y: number) {
    const newLightToCoords: LightToCoord = {};
    const newCoordToLights: CoordToLight = {};

    for (const ee of Object.entries(this.lightToCoord)) {
      const [l, c] = ee;

      const [xOld, yOld] = c.split('-').map(Number);

      const nc = `${xOld! + x}-${yOld! + y}`;

      newCoordToLights[nc] = l;
      newLightToCoords[l] = nc;
    }

    this.lightToCoord = newLightToCoords;
    this.coordToLight = newCoordToLights;
  }
}

const fillRight = (
  start: Light,
  sorted: SortedConns,
  positions: CLMap,
  reverse?: boolean,
) => {
  const startPos = positions.lightToCoord[start];
  const splitPos = startPos?.split('-').map(Number);

  //console.log('\n\n');
  // console.log('FILL RIGHT FROM', startPos, start, sorted[start], positions);

  if (!splitPos) {
    throw 'no split pos';
  }
  splitPos[0]!++;
  const nextPos = splitPos.join('-');

  const filterSeen = (v: string) => Boolean(positions.lightToCoord[v]);
  const filterUnseen = (v: string) => !Boolean(positions.lightToCoord[v]);

  let candidates = sorted[start]!;

  if (reverse) {
    candidates.reverse();
  }

  for (const candidate of candidates) {
    if (positions.lightToCoord[candidate]) {
      continue; //seen
    }

    const fromCandidate = sorted[candidate];

    const below = positions.coordToLight[`${splitPos[0]}-${splitPos[1]! - 1}`];
    if (below && !fromCandidate?.includes(below)) continue;

    const seenFromConnections = fromCandidate?.filter(filterSeen).length;
    const unseenFromCand = fromCandidate?.filter(filterUnseen).length;

    const lineBottom = seenFromConnections == 1 && unseenFromCand == 2;
    const lineMiddle = seenFromConnections == 2 && unseenFromCand == 2;
    const lineTop = seenFromConnections == 2 && unseenFromCand == 1;

    const edgeBottom = seenFromConnections == 1 && unseenFromCand == 1;
    const edgeMiddle =
      seenFromConnections == 2 &&
      unseenFromCand == 1 &&
      !positions.coordToLight[`${splitPos[0]! + 1}-0`];
    const edgeTop = seenFromConnections == 2 && unseenFromCand == 0;

    if (edgeBottom || edgeMiddle || edgeTop) {
      positions.set(nextPos, candidate);

      console.log('found edge', candidate, nextPos, candidates);
      return { found: candidate, pos: nextPos, edge: true };
    }

    if (lineBottom || lineMiddle || lineTop) {
      // console.log('found side', cand);
      positions.set(nextPos, candidate);
      return { found: candidate, pos: nextPos, edge: false };
    }
  }

  console.log(candidates);
  throw 'noSide';
};

const computeFromCorner = (
  sorted: SortedConns,
  positions: CLMap,
  firstCorner: string,
  reverse?: boolean,
) => {
  let lineNumber = 1;

  let startLeft = firstCorner;
  let pointer = firstCorner;

  while (true) {
    const res = fillRight(pointer, sorted, positions, reverse);

    if (!res.edge) {
      pointer = res.found;
      continue;
    }

    console.log('----LINE DONE------', 'last', res.pos);

    const nextLeft = sorted[startLeft]?.filter(
      (v) => !positions.lightToCoord[v],
    );

    if (nextLeft?.length !== 1) {
      //console.log('nextCandidates', nextLeft);
      break;
    }

    const nextToBe = nextLeft![0]!;

    startLeft = nextToBe;
    pointer = nextToBe;
    positions.set(`0-${lineNumber}`, nextToBe);
    lineNumber++;
  }
};

export function part1(input: string): number | string | bigint | undefined {
  const sorted = sortThings(input);

  const positions = new CLMap();

  const firstCorner = findFirstCorner(sorted);
  positions.set(`0-0`, firstCorner);

  computeFromCorner(sorted, positions, firstCorner);

  return positions.coordToLight['20-20'];
}

const findCorners = (c: SortedConns): string[] => {
  return Object.entries(c)
    .filter((v) => v[1].length == 2)
    .map((v) => v[0]);
};

export function part2(input: string): number | string | bigint | undefined {
  const sorted = sortThings(input);

  const corners = findCorners(sorted);

  const solves = corners.map((v) => {
    const m = new CLMap();
    m.set('0-0', v);
    computeFromCorner(sorted, m, v);
    return m;
  });

  const solvesReverse = corners.map((v) => {
    const m = new CLMap();
    m.set('0-0', v);
    computeFromCorner(sorted, m, v, true);
    return m;
  });

  for (const s of [...solves, ...solvesReverse]) {
    const oneAt = s.lightToCoord['1'];
    const oneNumeric = oneAt?.split('-').map(Number);

    const gapX = 47 - oneNumeric![0]!;
    const gapY = 30 - oneNumeric![1]!;

    s.shiftBy(gapX, gapY);

    const oneAtAfter = s.lightToCoord['1'];
    const twoAtAfter = s.lightToCoord['2'];
    const threeAtAfter = s.lightToCoord['3'];

    if (
      oneAtAfter === '47-30' &&
      twoAtAfter === '29-59' &&
      threeAtAfter === '56-35'
    ) {
      return s.lightToCoord['2026'];
    }
  }

  return undefined;
}
