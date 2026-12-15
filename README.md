# u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-entry

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/gemarizkyu/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-entry/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/gemarizkyu/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-entry/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for **Fastest Nested JSON Flattener to Dotted CSV** on make.fun:
flatten a JSON array of objects into one deterministic CSV table in pure
Node, least CPU time wins.

`main.ts` reads the single file in `/input`, flattens nested plain objects
into dotted column names (`user.name`, `a.b.c`), keeps arrays as compact
JSON text, writes null and missing fields as empty cells, sorts every
column name in JavaScript's default string order for the header, preserves
input row order, and quotes exactly the fields holding a comma, a double
quote, a line feed or a carriage return (inner quotes doubled, LF line
ends, an LF after the last line too).

For speed it does one `JSON.parse` and one walk per row, caches each
column name and index per (prefix, key) pair so repeated shapes never
rebuild a dotted name, stores each row as a flat list of already-escaped
cells, writes sparse rows by sorting their few cells and filling gaps
with prebuilt comma runs, fills dense rows into a pre-sized array, and
emits the whole table as one joined string. No dependencies, no network,
no clock, no randomness — the same bytes on every run.

## Run it

```sh
node main.ts
```

It reads `/input/<id>.in` and writes `/output/<id>.out`.

---

<sub>Entered on [make.fun](https://make.fun/r/yyra59b6)</sub>
