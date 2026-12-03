import { expect, test } from 'bun:test';
import { checkSquare, getCoords, getRawCoord, part1, part2 } from './solution.ts';
import { CoordMap } from '../../utils/coordMap.ts';

// Replace these with the examples and expected answers from the puzzle:
// test("part 1 example", () => expect(part1(`example`)).toBe(42));
// test("part 2 example", () => expect(part2(`example`)).toBe(42));
test.todo('part 1 example');
test.todo('part 2 example');

const m1 = `#...#
.....
.....
.....
#...#`;

const m2 = `.#...
....#
.....
#....
...#.`;

const m3 = `..#..
.....
#...#
.....
..#..`;

test('base 1`', () => {
  const m = new CoordMap(m1);

  const c = getCoords(m, 0, 0, 4, 0);
  const res = checkSquare(c);
  expect(res.square).toBeTrue();
});

test('rotated base 1`', () => {
  const m = new CoordMap(m2);

  const c = getCoords(m, 1, 0, 3, 1);
  console.log(getRawCoord(1, 0, 3, 1));
  console.log(c);
  const res = checkSquare(c);
  expect(res.square).toBeTrue();
});
