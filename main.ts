// Fastest Nested JSON Flattener to Dotted CSV — make.fun entry.
// Reads the single JSON file in /input, flattens nested plain objects into
// dotted column names, keeps arrays as compact JSON text, sorts the column
// names in JavaScript's default string order, and writes an RFC-4180-style
// CSV (LF line ends, quotes only where a field holds , " LF or CR) to
// /output. Pure Node standard library, deterministic, no clock, no random.
//
// Speed notes: one JSON.parse, one walk per row. Column names and their
// discovery indexes are cached per (prefix, key) pair in null-prototype
// objects, so repeated shapes never rebuild or re-hash a dotted name; a
// dotted key and the same nested path still merge through one registry.
// Each row is kept as a flat [columnIndex, cellText, ...] list with cells
// already CSV-escaped. Sparse rows are written by sorting their few pairs
// and filling the gaps with prebuilt comma runs; dense rows fill a
// pre-sized array and join it. The whole output is one joined string.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const NEEDS_QUOTES = /[",\n\r]/;

function escapeField(s) {
  return NEEDS_QUOTES.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}

const inputName = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + inputName, 'utf8'));

const registry = Object.create(null); // column name -> discovery index
const columns = []; // discovery index -> column name
const nameCache = Object.create(null); // prefix -> key -> { n: name, i: index }
const flatRows = new Array(rows.length);

function walk(obj, prefix, flat) {
  let sub = nameCache[prefix];
  if (sub === undefined) sub = nameCache[prefix] = Object.create(null);
  for (const key in obj) {
    let leaf = sub[key];
    if (leaf === undefined) {
      leaf = sub[key] = { n: prefix ? prefix + '.' + key : key, i: -2 };
    }
    const value = obj[key];
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      walk(value, leaf.n, flat);
      continue;
    }
    let index = leaf.i;
    if (index === -2) {
      index = registry[leaf.n];
      if (index === undefined) {
        index = columns.length;
        registry[leaf.n] = index;
        columns.push(leaf.n);
      }
      leaf.i = index;
    }
    const type = typeof value;
    flat.push(
      index,
      type === 'string'
        ? escapeField(value)
        : type === 'number'
          ? '' + value
          : type === 'boolean'
            ? value
              ? 'true'
              : 'false'
            : value === null
              ? ''
              : escapeField(JSON.stringify(value)),
    );
  }
}

for (let i = 0; i < rows.length; i++) {
  const flat = [];
  walk(rows[i], '', flat);
  flatRows[i] = flat;
}

// Sort column names in JavaScript's default (UTF-16 code unit) order and
// remap discovery indexes to header positions.
const order = columns.map((_, i) => i).sort((a, b) => (columns[a] < columns[b] ? -1 : 1));
const sorted = order.map((i) => columns[i]);
const remap = new Int32Array(columns.length);
for (let pos = 0; pos < order.length; pos++) remap[order[pos]] = pos;
const width = columns.length;

const commas = [''];
for (let i = 1; i <= width; i++) commas.push(commas[i - 1] + ',');

const parts = [sorted.map(escapeField).join(','), '\n'];
for (const flat of flatRows) {
  if (flat.length * 2 < width) {
    // Sparse row: sort its few cells into header order, fill gaps with
    // comma runs instead of materialising a mostly-empty array.
    const pairs = [];
    for (let j = 0; j < flat.length; j += 2) pairs.push([remap[flat[j]], flat[j + 1]]);
    pairs.sort((a, b) => a[0] - b[0]);
    let cur = 0;
    let line = '';
    for (const [pos, cellText] of pairs) {
      line += commas[pos - cur + (cur > 0 ? 1 : 0)] + cellText;
      cur = pos + 1;
    }
    line += (cur > 0 ? commas[width - cur] : commas[Math.max(0, width - 1)]) + '\n';
    parts.push(line);
  } else {
    const cells = new Array(width).fill('');
    for (let j = 0; j < flat.length; j += 2) cells[remap[flat[j]]] = flat[j + 1];
    parts.push(cells.join(','), '\n');
  }
}

writeFileSync('/output/' + inputName.replace(/\.in$/, '.out'), parts.join(''));
