import { expect, test } from 'bun:test';
import { compute, octal, part1, part2, transform } from './solution.ts';

// Replace these with the examples and expected answers from the puzzle:
// test("part 1 example", () => expect(part1(`example`)).toBe(42));
// test("part 2 example", () => expect(part2(`example`)).toBe(42));
test.todo('part 1 example');
test.todo('part 2 example');

test('maybe', () => {
  expect(transform('0', '[3]')).toBe('3');
  expect(transform('3', '[3]')).toBe('33');
  expect(transform('0', '[*11]')).toBe('0');
  expect(transform('123', '[*11]')).toBe('1353');
  expect(transform('118', '[/7]')).toBe('16');
  expect(transform('16', '[/7]')).toBe('2');
  expect(transform('101', '[1->8]')).toBe('808');
  expect(transform('173', '[oct]')).toBe('255');
  expect(transform('123', '[oct]')).toBe('173');
  expect(transform('26', '[bksp]')).toBe('2');
  expect(transform('2', '[bksp]')).toBe('0');
  expect(transform('9', '[/2]')).toBe('4');
});

test('hmm', () => {
  expect(compute('[9] [*9] [9]', '0')).toBe('819');

  // expect(transform('9', '[*9]')).toBe('81');
});

test('octal', () => {
  expect(octal('9')).toBe('11');
});

test('compute', () => {
  expect(compute('[9] [oct] [bksp]', '0')).toBe('1');
});
