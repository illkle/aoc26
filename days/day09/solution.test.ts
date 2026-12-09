import { expect, test } from 'bun:test';
import { findValue, fullCost, hasShortCycle, part1, part2 } from './solution.ts';
import { CoordMap } from '../../utils/coordMap.ts';

// Replace these with the examples and expected answers from the puzzle:
// test("part 1 example", () => expect(part1(`example`)).toBe(42));
// test("part 2 example", () => expect(part2(`example`)).toBe(42));
test('part 1 small example', () => {
  expect(part1('...#..\n......\nF...F.\nL..7..\n......\n...#..')).toBe(290521);
});

test('part 1 large example', async () => {
  const input = await Bun.file(`${import.meta.dir}/example.txt`).text();
  expect(part1(input)).toBe(1853455);
});
test('part 2 small example', () => {
  expect(part2('...#..\n......\nF...F.\nL..7..\n......\n...#..')).toBe(662985);
});

test('part 2 large example', async () => {
  const input = await Bun.file(`${import.meta.dir}/example.txt`).text();
  expect(part2(input)).toBe(2663193);
});

test('cnt', () => {
  const ex = `F-7
|#|
L-J
`;

  const m = new CoordMap(ex);

  expect(fullCost(m)).toBe(50104);
});

test('candidates preserve the required connection', () => {
  const m = new CoordMap('...\n-.#\n...');

  expect(findValue(m, 1, 1).sort()).toEqual(['7', 'J']);
});

test('a trace needs at least two available sides', () => {
  const m = new CoordMap('###\n#..\n###');

  expect(() => findValue(m, 1, 1)).toThrow();
});

test('a cycle through all trace cells is allowed', () => {
  expect(hasShortCycle(new CoordMap('F-7\n|#|\nL-J'))).toBe(false);
});

test('a cycle with damaged cells outside is too short', () => {
  expect(hasShortCycle(new CoordMap('F7.\nLJ.'))).toBe(true);
});

test('two separate cycles are rejected', () => {
  expect(hasShortCycle(new CoordMap('F7F7\nLJLJ'))).toBe(true);
});

test('an open trace is not a cycle', () => {
  expect(hasShortCycle(new CoordMap('F-7\n|#|\nL-.'))).toBe(false);
});

test('touching tiles without mutual connections do not form a cycle', () => {
  expect(hasShortCycle(new CoordMap('F7.\nLL.'))).toBe(false);
});
