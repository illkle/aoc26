advent of code 2026. ts.

was mega tired by the mid december, used gpt to write code on 9(partial), 11(partial), 12(fully)

---

```sh
brew install scarvalhojr/tap/aoc-cli
bun install
```

`session` cookie in `~/.adventofcode.session`.

```sh
bun run new 1                  # create a day and download the puzzle/input
bun run solve 1                # run both parts
bun run solve 1 --part 1       # run one part
bun run watch 1 --example      # rerun with example input on changes
bun test days/day01            # run the day's tests
bun run check                  # check types
bun run submit 1 1             # solve and submit part 1, then download part 2
bun run submit 1 2             # solve and submit part 2
bun run download 1 --refresh   # refresh the puzzle statement
```
