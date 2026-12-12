type Point = { x: number; y: number };
type Route = { from: Point; to: Point; steps: number };
type Room = { size: number; routes: Route[] };

const key = (p: Point) => `${p.x},${p.y}`;

function neighbors({ x, y }: Point) {
  return [
    { x: x - 1, y },
    { x: x + 1, y },
    { x, y: y - 1 },
    { x, y: y + 1 },
  ];
}

function onBorder({ x, y }: Point, size: number) {
  return x === 0 || y === 0 || x === size - 1 || y === size - 1;
}

function ordinaryRoom(grid: string[]): Room {
  const size = grid.length;
  const doors: Point[] = [];
  const routes: Route[] = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (grid[y]![x] === '.' && onBorder({ x, y }, size)) doors.push({ x, y });
    }
  }

  for (const from of doors) {
    const queue = [{ point: from, steps: 0 }];
    const visited = new Set([key(from)]);

    for (const { point, steps } of queue) {
      if (steps > 0 && onBorder(point, size)) {
        routes.push({ from, to: point, steps });
      }

      for (const next of neighbors(point)) {
        if (grid[next.y]?.[next.x] !== '.' || visited.has(key(next))) continue;
        visited.add(key(next));
        queue.push({ point: next, steps: steps + 1 });
      }
    }
  }

  return { size, routes };
}

type Door = Point & { edges: { to: Door; steps: number }[] };

function shortestRoutes(from: Door, size: number): Route[] {
  const routes: Route[] = [];
  const best = new Map([[from, 0]]);
  const queue = [{ door: from, steps: 0 }];

  while (queue.length) {
    queue.sort((a, b) => b.steps - a.steps);
    const { door, steps } = queue.pop()!;
    if (steps !== best.get(door)) continue;

    if (door !== from && onBorder(door, size)) {
      routes.push({
        from: { x: from.x, y: from.y },
        to: { x: door.x, y: door.y },
        steps,
      });
    }

    for (const edge of door.edges) {
      const total = steps + edge.steps;
      if (total >= (best.get(edge.to) ?? Infinity)) continue;
      best.set(edge.to, total);
      queue.push({ door: edge.to, steps: total });
    }
  }

  return routes;
}

function combine(rooms: Room[][]): Room {
  const childSize = rooms[0]![0]!.size;
  const size = rooms.length * childSize;
  const doors = new Map<string, Door>();

  function getDoor(x: number, y: number): Door {
    const id = key({ x, y });
    let door = doors.get(id);
    if (!door) {
      door = { x, y, edges: [] };
      doors.set(id, door);
    }
    return door;
  }

  rooms.forEach((row, y) => {
    row.forEach((room, x) => {
      const place = (p: Point) =>
        getDoor(x * childSize + p.x, y * childSize + p.y);
      for (const { from, to, steps } of room.routes) {
        place(from).edges.push({ to: place(to), steps });
      }
    });
  });

  for (const door of doors.values()) {
    for (const point of neighbors(door)) {
      const other = doors.get(key(point));
      if (other) door.edges.push({ to: other, steps: 1 });
    }
  }

  const routes: Route[] = [];
  for (const door of doors.values()) {
    if (onBorder(door, size)) routes.push(...shortestRoutes(door, size));
  }
  return { size, routes };
}

export function solve(input: string, expansions: number): number {
  const templates = new Map<string, string[]>();
  const cache = new Map<string, Room>();

  for (const block of input
    .trim()
    .replaceAll('\r', '')
    .split(/\n{2,}(?=Room )/)) {
    const [header, template, grid] = block.split('\n\n');
    const name = header!.split('"')[1]!;
    templates.set(name, template!.split('\n'));
    cache.set(`${name}:0`, ordinaryRoom(grid!.split('\n')));
  }

  function build(name: string, depth: number): Room {
    const id = `${name}:${depth}`;
    const cached = cache.get(id);
    if (cached) return cached;

    const template = templates.get(name)!;
    const children = template.map((row) =>
      [...row].map((letter) => build(letter, depth - 1)),
    );
    const room = combine(children);
    cache.set(id, room);
    return room;
  }

  const workshop = build('T', expansions + 1);
  let answer = Infinity;
  for (const { from, to, steps } of workshop.routes) {
    if (from.x === 0 && to.x === workshop.size - 1)
      answer = Math.min(answer, steps);
  }
  return answer;
}

export function part1(input: string) {
  return solve(input, 8);
}

export function part2(_input: string) {
  return undefined;
}
