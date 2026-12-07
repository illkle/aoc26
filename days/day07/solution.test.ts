import { expect, test } from 'bun:test';
import { part1, part2, solveBetween } from './solution.ts';

// Replace these with the examples and expected answers from the puzzle:
// test("part 1 example", () => expect(part1(`example`)).toBe(42));
// test("part 2 example", () => expect(part2(`example`)).toBe(42));
test.todo('part 1 example');

test('solve between', () => {
  const one = {
    some: { x: 10501, y: 13717 },
    ba: { x: 10623, y: 13546 },
    bb: { x: 10379, y: 13888 },
  };

  expect(solveBetween({ some: undefined, ba: one.ba, bb: one.bb })).toEqual(
    one,
  );

  expect(solveBetween({ some: one.some, ba: one.ba, bb: undefined })).toEqual(
    one,
  );

  expect(solveBetween({ some: one.some, ba: undefined, bb: one.bb })).toEqual(
    one,
  );
});

test('part 2 example', async () => {
  const input = await Bun.file(new URL('./example.txt', import.meta.url)).text();
  expect(await part2(input)).toBe('10185,13797');
});

test('part 2 solves simultaneous constraints with zero offsets', async () => {
  expect(await part2(`A is between SHOVEL and B
B is +6,-4 from SHOVEL
A is at 10,20
C is +0,-0 from SHOVEL
`)).toBe('7,22');
});

test('part 2 preserves fractional coordinates', async () => {
  expect(await part2(`A is at 0,0
B is at 1,-1
SHOVEL is between A and B`)).toBe('1/2,-1/2');
});

test('part 2 rejects contradictory constraints', async () => {
  await expect(part2(`SHOVEL is at 0,0
SHOVEL is at 1,1`)).rejects.toThrow('unsat');
});
