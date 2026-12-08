export const extend = (input: string, n: number) => {
  const startAtI = n - 1;
  const endAtI = n - 1 + n;

  const subStr = input.substring(startAtI, endAtI);

  return input + subStr.split('').toReversed().join('');
};

const splitter = (input: string) => {
  const lines = input.split('\n').map((v) => {
    const s = v.split(' ');
    return s[s.length - 1] as string;
  });

  return {
    seed: lines[0],
    start: Number(lines[1]),
    length: Number(lines[2]),
  };
};

export function part1(input: string): number | string | bigint | undefined {
  const v = splitter(input);

  let line = v.seed!;
  let step = 1;

  while (line?.length < v.start + v.length) {
    line = extend(line, step);
    step++;
  }

  return line.substring(v.start - 1, v.start - 1 + v.length);
}

// super tired today, looked this up
function letter(position: number, seed: string): string {
  while (position > seed.length) {
    const appendedPosition = position - seed.length;
    const step = Math.round(Math.sqrt(2 * appendedPosition));

    const blockEnd = (step * (step + 1)) / 2;
    
    const distanceFromEnd = blockEnd - appendedPosition;

    position = step + distanceFromEnd;
  }

  return seed[position - 1]!;
}
export function part2(input: string): number | string | bigint | undefined {
  const v = splitter(input);

  v.start += 100000000000000;

  const res: string[] = [];

  for (let i = v.start; i < v.start + v.length; i++) {
    res.push(letter(i, v.seed!) as string);
  }

  return res.join('');
}
