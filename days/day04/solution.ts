function generatePermutations(chars: string[], length: number) {
  const result: string[] = [];

  function backtrack(str: string) {
    if (str.length === length) {
      result.push(str);
      return;
    }

    for (const char of chars) {
      backtrack(str + char);
    }
  }

  backtrack('');
  return result;
}

export const fitsPattern = (target: string, pattern: string) => {
  let pp = -1;

  for (let t = 0; t < target.length; t++) {
    pp++;

    if (pp >= pattern.length) {
      pp = 0;
    }
    if (target[t] == '?' || pattern[pp] == '?') {
      continue;
    }
    if (target[t] != pattern[pp]) {
      return false;
    }
  }
  return true;
};

export const findPattern = (target: string) => {
  const possibleLetters = Array.from(new Set(target.split(''))).filter(
    (v) => v != '?',
  );

  if (possibleLetters.length == 0) {
    possibleLetters.push('r');
  }

  for (let i = 1; i <= target.length; i++) {
    const perms = generatePermutations(possibleLetters, i);

    const fitAny = perms.find((v) => fitsPattern(target, v));

    if (fitAny) {
      return fitAny.length;
    }
  }

  return null;
};

export function part1(input: string): number | string | bigint | undefined {
  const nums = input.split('\n').map(findPattern);

  return nums.reduce((a, b) => (a || 0) + (b || 0), 0) as number;
}

export const canFitLen = (target: string, len: number) => {
  const sets = Array(len)
    .fill(0)
    .map((_) => new Set());

  let pp = 0;
  for (let t = 0; t < target.length; t++) {
    const vv = target[t];

    if (vv != '?') {
      sets[pp]?.add(vv);
    }

    pp++;

    if (pp >= len) {
      pp = 0;
    }
  }

  return sets.every((v) => v.size < 2);
};

export const findPatternV2 = (target: string) => {
  for (let i = 1; i <= target.length; i++) {
    if (canFitLen(target, i)) {
      return i;
    }
  }

  return null;
};

export function part2(input: string): number | string | bigint | undefined {
  const raw = input.split('\n').join('');

  return findPatternV2(raw) as number;
}
