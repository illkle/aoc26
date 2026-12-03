const format = (y: number, x: number) => `${y}-${x}`;
const deformat = (v: string) => {
  const [y, x] = v.split('-').map(Number);
  return { y, x } as { y: number; x: number };
};

export class CoordMap {
  vals: Record<string, string>;

  constructor(rawlines: string) {
    this.vals = {};

    const lines = rawlines.split('\n');

    for (let y = 0; y < lines.length; y++) {
      const line = lines[y]!;

      for (let x = 0; x < line.length; x++) {
        this.vals[format(y, x)] = line[x]!;
      }
    }
  }

  get(y: number, x: number) {
    return this.getRaw(format(y, x));
  }

  getRaw(key: string) {
    if (key in this.vals) {
      return this.vals[key];
    }
    return null;
  }

  getAllCoords() {
    return Object.keys(this.vals).map(deformat);
  }
}
