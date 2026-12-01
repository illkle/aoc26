import { afterEach, beforeEach, expect, test } from "bun:test";
import { chmod, copyFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

let directory: string;
let day: string;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "aoc-submit-"));
  day = join(directory, "days/day01");
  await Promise.all([
    mkdir(join(directory, "scripts")),
    mkdir(join(directory, "bin")),
    mkdir(day, { recursive: true }),
  ]);
  await copyFile(join(import.meta.dir, "aoc.ts"), join(directory, "scripts/aoc.ts"));
  await Bun.write(join(directory, "aoc.config.ts"), "export default { year: 2026 };");
  await Bun.write(join(day, "input.txt"), "9007199254740993\r\n");
  await Bun.write(join(day, "puzzle.md"), "original puzzle");
  await Bun.write(join(day, "solution.ts"), `
    export const part1 = async (input: string) => BigInt(input);
    export const part2 = () => { throw new Error("Wrong part called"); };
  `);
  const executable = join(directory, "bin/aoc");
  await Bun.write(executable, `#!${process.execPath}
    import { appendFileSync } from "node:fs";
    const args = Bun.argv.slice(2);
    appendFileSync(process.env.CALL_LOG, JSON.stringify(args) + "\\n");
    if (args.includes("submit")) {
      console.log(process.env.OUTCOME);
      process.exit(Number(process.env.SUBMIT_EXIT ?? 0));
    }
    const puzzleIndex = args.indexOf("--puzzle-file");
    if (puzzleIndex >= 0) await Bun.write(args[puzzleIndex + 1], "part two puzzle");
  `);
  await chmod(executable, 0o755);
});

afterEach(async () => {
  await rm(directory, { recursive: true, force: true });
});

async function submit(args: string[], outcome = "That's the right answer!", exit = 0) {
  const child = Bun.spawn([process.execPath, "scripts/aoc.ts", "submit", "1", ...args], {
    cwd: directory,
    env: {
      ...process.env,
      PATH: `${join(directory, "bin")}:${process.env.PATH}`,
      CALL_LOG: join(directory, "calls.jsonl"),
      OUTCOME: outcome,
      SUBMIT_EXIT: String(exit),
    },
    stdout: "pipe",
    stderr: "pipe",
  });
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited,
  ]);
  const log = Bun.file(join(directory, "calls.jsonl"));
  const calls: string[][] = await log.exists()
    ? (await log.text()).trim().split("\n").map(line => JSON.parse(line)) : [];
  return { code, stdout, stderr, calls };
}

test("computes part 1, submits the exact bigint and refreshes the puzzle after acceptance", async () => {
  const result = await submit(["1"], "That's the right\nanswer!");
  expect(result.code).toBe(0);
  expect(result.calls).toHaveLength(2);
  expect(result.calls[0]?.slice(4)).toEqual(["submit", "1", "9007199254740993"]);
  expect(result.calls[1]).toContain("--puzzle-only");
  expect(result.calls[1]).toContain("--overwrite");
  expect(await Bun.file(join(day, "puzzle.md")).text()).toBe("part two puzzle");
  expect(await Bun.file(join(day, "input.txt")).text()).toBe("9007199254740993\r\n");
});

test.each([
  "That's not the right answer.",
  "You gave an answer too recently.",
  "You don't seem to be solving the right level.",
])("does not refresh for: %s", async outcome => {
  const result = await submit(["1"], outcome);
  expect(result.calls).toHaveLength(1);
  expect(result.stdout).toContain(outcome);
  expect(await Bun.file(join(day, "puzzle.md")).text()).toBe("original puzzle");
});

test("submits part 2 without calling part 1 or refreshing", async () => {
  await Bun.write(join(day, "solution.ts"), `
    export const part1 = () => { throw new Error("Wrong part called"); };
    export const part2 = () => 42;
  `);
  const result = await submit(["2"]);
  expect(result.code).toBe(0);
  expect(result.calls).toHaveLength(1);
  expect(result.calls[0]?.slice(4)).toEqual(["submit", "2", "42"]);
});

test("keeps support for explicit answers without running the solution", async () => {
  await rm(join(day, "solution.ts"));
  const result = await submit(["1", "12345"]);
  expect(result.code).toBe(0);
  expect(result.calls[0]?.slice(4)).toEqual(["submit", "1", "12345"]);
});

test.each(["undefined", "NaN", "Infinity", '""'])("does not submit an invalid result: %s", async value => {
  await Bun.write(join(day, "solution.ts"), `export const part1 = () => ${value};`);
  const result = await submit(["1"]);
  expect(result.code).toBe(1);
  expect(result.calls).toHaveLength(0);
});

test("does not refresh after a CLI failure", async () => {
  const result = await submit(["1"], "Network error", 1);
  expect(result.code).toBe(1);
  expect(result.calls).toHaveLength(1);
  expect(await Bun.file(join(day, "puzzle.md")).text()).toBe("original puzzle");
});
