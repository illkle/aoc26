export const octal = (n: string): string => {
  return Number(n).toString(8);
};

export const transform = (value: string, token: string): string => {
  token = token.replace('[', '').replace(']', '');

  if (token === 'bksp') {
    const nv = value.substring(0, value.length - 1);

    return nv ? nv : '0';
  }

  if (token === 'oct') {
    return octal(value);
  }

  if (token.includes('->')) {
    const [a, b] = token.split('->');

    return value.replaceAll(a!, b!);
  }

  if (token.startsWith('/')) {
    const div = token.substring(1, token.length);

    if (Number(value) === 0) {
      return '0';
    }

    const raw = Number(value) / Number(div);

    return String(Math.floor(raw));
  }

  if (token.startsWith('*')) {
    const mult = token.substring(1, token.length);

    return String(Number(value) * Number(mult));
  }

  return value !== '0' ? value + token : token;
};

export const compute = (presses: string, start: string) => {
  let v = start;

  for (const press of presses.split(' ')) {
    let vBefore = v;

    v = transform(v, press);

    const nn = Number(v);
    if (!Number.isFinite(nn)) {
      console.log('err', vBefore, press, v);
    }
  }

  return v;
};

const findPossible = (buttons: string[], limit: number) => {
  const options: string[] = [...buttons];

  const numberSet = new Set();

  numberSet.add('0');

  while (options.length) {
    const v = options.pop()!;

    const computation = compute(v, '0');

    numberSet.add(computation);

    if (v.split(' ').length < limit) {
      for (const nb of buttons) {
        options.push(`${v} ${nb}`);
      }
    }
  }

  return numberSet;
};

export function part1(input: string): number | string | bigint | undefined {
  const possible = findPossible(input.split(' '), 3);

  return Array.from(possible)
    .map(Number)
    .reduce((a, b) => a + b);
}

const findPossible2 = (buttons: string[]) => {
  const options: string[] = [...buttons];

  const numberSet = new Set();

  numberSet.add('0');

  while (options.length) {
    console.log(options.length);
    const v = options.pop()!;

    const computation = compute(v, '0');

    if (computation.length > 4) {
      continue;
    }

    if (numberSet.has(computation)) {
      continue;
    }

    numberSet.add(computation);

    for (const nb of buttons) {
      options.push(`${v} ${nb}`);
    }
  }

  return numberSet;
};

export function part2(input: string): number | string | bigint | undefined {
  const possible = findPossible2(input.split(' '));

  return Array.from(possible)
    .map(Number)
    .reduce((a, b) => a + b);
}
