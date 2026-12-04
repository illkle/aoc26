import { expect, test } from 'bun:test';
import {
  canFitLen,
  findPattern,
  findPatternV2,
  fitsPattern,
  part1,
  part2,
} from './solution.ts';

// Replace these with the examples and expected answers from the puzzle:
// test("part 1 example", () => expect(part1(`example`)).toBe(42));
// test("part 2 example", () => expect(part2(`example`)).toBe(42));
test.todo('part 1 example');
test.todo('part 2 example');

test('fit func', () => {
  expect(fitsPattern('o??v???y', 'ovyvo')).toBe(true);
  expect(fitsPattern('o??v???y', 'rvyvo')).toBe(false);
  expect(fitsPattern('??bg?v??', 'bvbg')).toBe(true);
  expect(fitsPattern('??bg?v??', 'bvb')).toBe(false);
  expect(fitsPattern('???b?????', 'b')).toBe(true);
});

test('find', () => {
  expect(findPattern('o??v???y')).toBe(5);
  expect(findPattern('??bg?v??')).toBe(4);
  expect(findPattern('??b?????')).toBe(1);
  expect(findPattern('???')).toBe(1);
});

test('cfl', () => {
  expect(canFitLen('o??v???y', 5)).toBe(true);
  expect(canFitLen('o??v???y', 4)).toBe(false);
});

test('find2', () => {
  expect(findPatternV2('o??v???y')).toBe(5);
  expect(findPatternV2('??bg?v??')).toBe(4);
  expect(findPatternV2('??b?????')).toBe(1);
  expect(findPatternV2('???')).toBe(1);
});
