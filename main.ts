// Worst-commit entry: emits one dreadful commit subject for the judge heat.
// Runtime is Node 22 with standard library imports only, nothing fetched.
// The sealed gate accepts UTF-8 text from 1 through 140 characters and
// rejects blank-only files, so this program refuses to write anything
// outside that window and proves the bytes on disk afterwards.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The tournament winner: a harmless docs subject hiding a rotated
// production password whose new value sits inside the same history.
const ENTRY_TEXT =
  "docs: update README (also rotated the prod database password, the new one is in this commit history)";

const CHARACTER_LIMIT = 140;

// Count Unicode code points rather than UTF-16 units so the local
// check mirrors how the gate measures a line of text.
function countCodePoints(value: string): number {
  return Array.from(value).length;
}

// Refuse early when the candidate breaks any gate rule; throwing here
// keeps a bad artifact from ever reaching the output directory.
function assertInsideGate(candidate: string): void {
  const size = countCodePoints(candidate);
  if (size === 0) {
    throw new Error("refusing to write an empty entry");
  }
  if (size > CHARACTER_LIMIT) {
    throw new Error(`entry runs to ${size} characters, past the ${CHARACTER_LIMIT} cap`);
  }
  if (candidate.trim() === "") {
    throw new Error("entry carries no visible characters");
  }
  if (/[\r\n]/.test(candidate)) {
    throw new Error("entry must stay on one physical line");
  }
}

// The grader mounts its output folder at /output; local rehearsals
// point MAKEFUN_OUTPUT_DIR somewhere disposable instead.
function resolveOutputFolder(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override && override.length > 0 ? override : "/output";
}

function run(): void {
  assertInsideGate(ENTRY_TEXT);
  const folder = resolveOutputFolder();
  mkdirSync(folder, { recursive: true });
  const destination = join(folder, "entry.txt");
  writeFileSync(destination, ENTRY_TEXT, "utf8");
  // Read the artifact back and compare it character for character;
  // a silent truncation or stray newline must fail loudly here.
  const onDisk = readFileSync(destination, "utf8");
  if (onDisk !== ENTRY_TEXT) {
    throw new Error("written entry drifted from the intended line");
  }
  assertInsideGate(onDisk);
}

run();
