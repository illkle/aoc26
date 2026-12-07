import { init } from 'z3-solver';
type Coord = { x: number; y: number };

export const solveBetween = ({
  some,
  ba,
  bb,
}: {
  some: Coord | undefined;
  ba: Coord | undefined;
  bb: Coord | undefined;
}) => {
  if (!some && bb && ba) {
    const midY = ba.y + (bb.y - ba.y) / 2;
    const midX = ba.x + (bb.x - ba.x) / 2;

    return {
      some: {
        x: midX,
        y: midY,
      },
      bb,
      ba,
    };
  }

  if (!ba && some && bb) {
    const aX = bb.x + (some.x - bb.x) * 2;
    const aY = bb.y + (some.y - bb.y) * 2;

    return {
      ba: { x: aX, y: aY },
      some,
      bb,
    };
  }

  if (!bb && some && ba) {
    const aX = ba.x + (some.x - ba.x) * 2;
    const aY = ba.y + (some.y - ba.y) * 2;

    return {
      bb: { x: aX, y: aY },
      some,
      ba,
    };
  }

  return null;
};

const basicSolver = (instrs: string[], positions: Record<string, Coord>) => {
  const used: Record<string, boolean> = {};

  while (true) {
    let lenBefore = Object.keys(used).length;

    const markFound = (i: number) => {
      used[i] = true;
    };

    for (let i = 0; i < instrs.length; i++) {
      const inn = instrs[i]!;

      const spl = inn.split(' ');

      const name = spl[0]!;

      // at
      if (spl[2] === 'at') {
        const coord = spl[3]!.split(',').map(Number);

        if (positions[name]) {
          continue;
        }

        positions[name] = { x: coord[0]!, y: coord[1]! };

        markFound(i);
        continue;
      }

      if (spl[2] === 'between') {
        const someName = spl[0]!;
        const baName = spl[3]!;
        const bbName = spl[5]!;

        const some = positions[someName];
        const ba = positions[baName];
        const bb = positions[bbName];

        const solve = solveBetween({ some, ba, bb });

        if (solve) {
          markFound(i);

          positions[someName] = solve.some;
          positions[baName] = solve.ba;
          positions[bbName] = solve.bb;
          continue;
        } else {
          continue;
        }
      }

      if (spl[3] === 'from') {
        const a = spl[0]!;
        const b = spl[4]!;

        const av = positions[a];
        const bv = positions[b];

        if ((av && bv) || (!av && !bv)) {
          continue;
        }

        const [pX, pY] = spl[2]!.split(',').map(Number);

        if (!pX || !pY || !Number.isFinite(pX) || !Number.isFinite(pY)) {
          console.log('wrong parse', spl);
          throw 'wrong parse';
        }

        if (!av && bv) {
          positions[a] = { x: bv.x + pX, y: bv.y + pY };
          markFound(i);

          continue;
        }

        if (!bv && av) {
          positions[b] = { x: av.x - pX, y: av.y - pY };
          markFound(i);
          continue;
        }
      }
    }

    let lenAfter = Object.keys(used).length;

    console.log('before', lenBefore, 'after', lenAfter);

    if (lenAfter == lenBefore) {
      break;
    }
  }
};

export function part1(input: string): number | string | bigint | undefined {
  const instrs = input.split('\n');

  const positions: Record<string, Coord> = {};

  basicSolver(instrs, positions);

  const s = positions['SHOVEL'];

  return `${s?.x},${s?.y}`;
}

export async function part2(input: string): Promise<string> {
  const instrs = input
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim());

  const { Context } = await init();
  const { Solver, Real, isRealVal } = new Context('main');
  const solver = new Solver();

  const point = (name: string) => ({
    x: Real.const(name + '-X'),
    y: Real.const(name + '-Y'),
  });

  for (const inn of instrs) {
    const spl = inn.trim().split(/\s+/);
    const some = point(spl[0]!);

    if (spl[2] === 'at') {
      const [x, y] = spl[3]!.split(',').map(Number);
      solver.add(some.x.eq(x!), some.y.eq(y!));
    }

    if (spl[2] === 'between') {
      const ba = point(spl[3]!);
      const bb = point(spl[5]!);

      solver.add(
        some.x.mul(2).eq(ba.x.add(bb.x)),
        some.y.mul(2).eq(ba.y.add(bb.y)),
      );
    }

    if (spl[3] === 'from') {
      const from = point(spl[4]!);
      const [x, y] = spl[2]!.split(',').map(Number);

      solver.add(some.x.eq(from.x.add(x!)), some.y.eq(from.y.add(y!)));
    }
  }

  await solver.check();

  const shovel = point('X');
  const model = solver.model();
  const x = model.eval(shovel.x);
  const y = model.eval(shovel.y);

  if (!isRealVal(x) || !isRealVal(y)) {
    throw new Error('notreal');
  }

  return `${x.asString()},${y.asString()}`;
}
