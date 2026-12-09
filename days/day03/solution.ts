import { CoordMap } from '../../utils/coordMap.ts';

const isSquare = (
  m: CoordMap,
  topLeftX: number,
  toLeftY: number,
  size: number,
) => {
  const all = [
    m.getTwo(toLeftY, topLeftX),
    m.getTwo(toLeftY + size, topLeftX),
    m.getTwo(toLeftY + size, topLeftX + size),
    m.getTwo(toLeftY, topLeftX + size),
  ];

  return {
    square: all.every((v) => v === '#'),
    outOfBound: all.some((v) => v === null),
  };
};

export function part1(input: string): number | string | bigint | undefined {
  const m = new CoordMap(input);

  let cnt = 0;

  for (const k of m.getAllCoords()) {
    let size = 1;

    while (true) {
      const res = isSquare(m, k.y, k.x, size);

      if (res.square) {
        cnt++;
      }

      if (res.outOfBound) {
        break;
      }
      size++;
    }
  }

  return cnt;
}

export const getRawCoord = (
  topLeftX: number,
  toLeftY: number,
  moveR: number,
  moveB: number,
) =>
  [
    [toLeftY, topLeftX], // верх лево
    [toLeftY + moveB, topLeftX + moveR], // верх право
    [toLeftY + moveB + moveR, topLeftX + moveR - moveB], //  низ право
    [toLeftY + moveB + moveR - moveB, topLeftX + moveR - moveB - moveR], // низ лево
  ] as number[][];

export const getCoords = (
  m: CoordMap,
  topLeftX: number,
  toLeftY: number,
  moveR: number,
  moveB: number,
) =>
  getRawCoord(topLeftX, toLeftY, moveR, moveB).map((v) =>
    m.getTwo(v[0]!, v[1]!),
  ) as string[];

export const checkSquare = (all: string[]) => {
  return {
    square: all.every((v) => v === '#'),
    outOfBound: all.some((v) => v === null),
  };
};

export function part2(input: string): number | string | bigint | undefined {
  const m = new CoordMap(input);

  let cnt = 0;

  let p = 0;

  for (const k of m.getAllCoords()) {
    p++;

    console.log(p, m.getAllCoords().length);
    let size = 1;

    while (
      size <
      Math.max(input.split('\n').length, input.split('\n')[0]?.length || 0)
    ) {
      for (let off = 0; off < size; off++) {
        const res = checkSquare(getCoords(m, k.y, k.x, size - off, off));

        if (res.square) {
          cnt++;
        }
      }
      size++;
    }
  }

  return cnt;
}
