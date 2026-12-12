import { expect, test } from 'bun:test';
import { part1, solve } from './solution.ts';

const example = await Bun.file(`${import.meta.dir}/example.txt`).text();

test('initial layout of T without extra expansions', () => {
  expect(solve(example, 0)).toBe(40);
});

test('eight recursive expansions', () => {
  expect(part1(example)).toBe(19_472_200);
});

test('extra blank lines between rooms do not affect their size', () => {
  expect(solve(example.replaceAll('\n\nRoom', '\n\n\nRoom'), 0)).toBe(40);
});
