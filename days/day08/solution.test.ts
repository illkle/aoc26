import { expect, test } from 'bun:test';
import { part1, part2, extend } from './solution.ts';

// Replace these with the examples and expected answers from the puzzle:
// test("part 1 example", () => expect(part1(`example`)).toBe(42));
// test("part 2 example", () => expect(part2(`example`)).toBe(42));
test.todo('part 1 example');
test.todo('part 2 example');

test('extend', () => {
  expect(extend('abcde', 1)).toBe('abcdea');
  expect(extend('abcdea', 2)).toBe('abcdeacb');
  expect(extend('abcdeacbedc', 4)).toBe('abcdeacbedccaed');
});
