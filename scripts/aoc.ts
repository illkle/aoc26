import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import config from "../aoc.config.ts";

const root = join(import.meta.dir, "..");
const usage = `Usage:
  bun run new <day>                       Create files and download the puzzle/input
  bun run new <day> --offline             Create files only
  bun run download <day>                  Download missing puzzle/input
  bun run download <day> --refresh        Refresh puzzle (e.g. after part 1)
  bun run solve <day> [--example] [--part 1|2]
  bun run watch <day> [--example] [--part 1|2]
  bun run submit <day> <part> [answer]     Solve and submit (or use an explicit answer)

Year: ${config.year} (aoc.config.ts). Days live in days/day01, days/day02, ...`;

async function scaffold(directory: string) {
  await mkdir(directory, { recursive: true });
  for (const [target, template] of [
    ["solution.ts", "solution.ts"],
    ["solution.test.ts", "solution.test.ts.txt"],
    ["example.txt", null],
  ] as const) {
    const file = Bun.file(join(directory, target));
    if (!(await file.exists())) {
      await Bun.write(file, template ? await Bun.file(join(root, "templates", template)).text() : "");
    }
  }
}

async function aoc(day: number, args: string[], capture = false) {
  const executable = Bun.which("aoc");
  if (!executable) throw new Error("aoc-cli is missing. Run: brew install scarvalhojr/tap/aoc-cli");
  const child = Bun.spawn(
    [executable, "--year", String(config.year), "--day", String(day), ...args],
    { cwd: root, stdin: "inherit", stdout: capture ? "pipe" : "inherit", stderr: "inherit" },
  );
  const output = capture ? await new Response(child.stdout).text() : "";
  if (output) process.stdout.write(output);
  const result = await child.exited;
  if (result !== 0) throw new Error(`aoc-cli exited with code ${result}. Check the session and puzzle unlock date.`);
  return output;
}

async function download(day: number, directory: string, refresh: boolean) {
  const input = join(directory, "input.txt");
  const puzzle = join(directory, "puzzle.md");
  if (!(await Bun.file(input).exists())) {
    await aoc(day, ["download", "--input-only", "--input-file", input]);
  }
  if (refresh || !(await Bun.file(puzzle).exists())) {
    await aoc(day, ["download", "--puzzle-only", "--puzzle-file", puzzle, ...(refresh ? ["--overwrite"] : [])]);
  }
}

async function loadSolution(day: number, directory: string, example = false) {
  const solutionPath = join(directory, "solution.ts");
  if (!(await Bun.file(solutionPath).exists())) throw new Error(`Create the day first: bun run new ${day}`);
  const inputPath = join(directory, example ? "example.txt" : "input.txt");
  if (!(await Bun.file(inputPath).exists())) throw new Error(`Missing ${inputPath}. Run: bun run download ${day}`);
  const raw = await Bun.file(inputPath).text();
  if (!raw.length) throw new Error(`${inputPath} is empty. Paste a puzzle example or download your input.`);
  return {
    input: raw.replace(/\r\n/g, "\n").replace(/\n$/, ""),
    solution: await import(pathToFileURL(solutionPath).href),
  };
}

async function solvePart(solution: Record<string, unknown>, input: string, part: string) {
  const solve = solution[`part${part}`];
  if (typeof solve !== "function") throw new Error(`solution.ts must export part${part}(input: string).`);
  return await solve(input);
}

async function main() {
  const [command, dayArgument, ...args] = Bun.argv.slice(2);
  if (!command || Bun.argv.slice(2).some(arg => arg === "--help" || arg === "-h")) {
    console.log(usage);
    return;
  }
  if (!["new", "download", "solve", "submit"].includes(command)) throw new Error(usage);
  if (!dayArgument || !/^\d{1,2}$/.test(dayArgument)) throw new Error(`Provide a day number.\n${usage}`);
  const day = Number(dayArgument);
  if (day < 1 || day > 25) throw new Error("Day must be between 1 and 25.");
  const directory = join(root, "days", `day${String(day).padStart(2, "0")}`);

  if (command === "new" || command === "download") {
    const allowed = command === "new" ? ["--offline"] : ["--refresh"];
    if (args.some(arg => !allowed.includes(arg))) throw new Error(usage);
    await scaffold(directory);
    if (!args.includes("--offline")) await download(day, directory, args.includes("--refresh"));
    console.log(`Ready: days/day${String(day).padStart(2, "0")}/solution.ts`);
    return;
  }

  if (command === "submit") {
    const [part, explicitAnswer] = args;
    if (args.length < 1 || args.length > 2 || (part !== "1" && part !== "2")) throw new Error(usage);
    let answer: unknown = explicitAnswer;
    if (answer === undefined) {
      const { solution, input } = await loadSolution(day, directory);
      answer = await solvePart(solution, input, part);
    }
    if (
      !["string", "number", "bigint"].includes(typeof answer) ||
      (typeof answer === "number" && !Number.isFinite(answer)) ||
      !String(answer).trim() || /[\r\n]/.test(String(answer))
    ) throw new Error(`Part ${part} must return a non-empty string, finite number or bigint before submitting.`);
    console.log(`Submitting ${config.year}, day ${day}, part ${part}: ${String(answer)}`);
    const outcome = await aoc(day, ["submit", part, String(answer)], true);
    if (part === "1" && /That's\s+the\s+right\s+answer/.test(outcome)) {
      await download(day, directory, true);
      console.log(`Part 2 puzzle saved to days/day${String(day).padStart(2, "0")}/puzzle.md`);
    }
    return;
  }

  let example = false;
  let selectedPart: string | undefined;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--example") example = true;
    else if (args[i] === "--part" && ["1", "2"].includes(args[i + 1] ?? "")) selectedPart = args[++i];
    else throw new Error(usage);
  }
  const { solution, input } = await loadSolution(day, directory, example);
  console.log(`${config.year}, day ${day} (${example ? "example" : "input"})`);
  for (const part of selectedPart ? [selectedPart] : ["1", "2"]) {
    const start = performance.now();
    const answer = await solvePart(solution, input, part);
    const elapsed = (performance.now() - start).toFixed(2);
    console.log(`Part ${part}: ${answer === undefined ? "TODO" : String(answer)} (${elapsed} ms)`);
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
