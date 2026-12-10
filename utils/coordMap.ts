export const formatMapKey = (y: number, x: number) => `${y}-${x}`;
export const deformatMapKey = (v: string) => {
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
        this.vals[formatMapKey(y, x)] = line[x]!;
      }
    }
  }

  clone() {
    const n = new CoordMap('');
    n.vals = { ...this.vals };

    return n;
  }

  getTwo(y: number, x: number) {
    return this.getRaw(formatMapKey(y, x));
  }

  get({ y, x }: { y: number; x: number }) {
    return this.getRaw(formatMapKey(y, x));
  }

  set({ y, x, value }: { y: number; x: number; value: string }) {
    return (this.vals[formatMapKey(y, x)] = value);
  }

  getRaw(key: string) {
    if (key in this.vals) {
      return this.vals[key] || null;
    }
    return null;
  }

  getAllCoords() {
    return Object.keys(this.vals).map(deformatMapKey);
  }

  print() {
    const allVals = Object.keys(this.vals).map(deformatMapKey);

    let minX = Infinity;
    let maxX = -Infinity;

    let minY = Infinity;
    let maxY = -Infinity;

    for (const v of allVals) {
      if (v.x > maxX) {
        maxX = v.x;
      }

      if (v.x < minX) {
        minX = v.x;
      }

      if (v.y > maxY) {
        maxY = v.y;
      }

      if (v.y < minY) {
        minY = v.y;
      }
    }

    for (let y = minY; y <= maxY; y++) {
      const v = [];

      for (let x = minX; x <= maxX; x++) {
        v.push(this.getTwo(y, x));
      }
      console.log(v.join(''));
    }
  }
}
