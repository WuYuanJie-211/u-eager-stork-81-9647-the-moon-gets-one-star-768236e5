// The Moon Gets One Star — one-line entry.
//
// The line is checked against the competition gate (non-blank, exactly
// one line, no leading or trailing whitespace, at most 120 characters
// counted as Unicode code points, valid UTF-8 round-trip) and written
// to /output/entry.txt. The file is forced to mode 0644 so the grader's
// output checker can read it even when the entrypoint runs under a
// strict umask, then read back and asserted: content, mode bits and
// byte length must all match. Any failure aborts before the file is
// left in a bad state and exits non-zero. Runs under plain node using
// only the node:fs module.

import { chmodSync, readFileSync, statSync, writeFileSync } from "node:fs";

const LINE =
  "The Moon got one star, so it took Tuesday off, and the wolves filed a complaint titled 'No Moon, No Howl'.";
const OUTPUT = "/output/entry.txt";
const LIMIT = 120;

function reject(reason) {
  console.error(`entry rejected: ${reason}`);
  process.exit(1);
}

const length = [...LINE].length;

if (LINE.trim().length === 0) reject("entry is blank");
if (LINE !== LINE.trim())
  reject("entry has leading or trailing whitespace");
if (LINE.includes("\n") || LINE.includes("\r"))
  reject("entry must be exactly one line");
if (length > LIMIT)
  reject(`entry is ${length} characters, limit is ${LIMIT}`);

const bytes = new TextEncoder().encode(LINE);
const roundTrip = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
if (roundTrip !== LINE) reject("entry is not valid UTF-8");

writeFileSync(OUTPUT, bytes);
chmodSync(OUTPUT, 0o644);

const onDisk = readFileSync(OUTPUT);
if (!onDisk.equals(bytes)) reject("read-back content mismatch");
if (onDisk.length !== bytes.length)
  reject(
    `read-back byte length is ${onDisk.length}, expected ${bytes.length}`,
  );

const bits = statSync(OUTPUT).mode & 0o777;
if (bits !== 0o644)
  reject(`output mode is ${bits.toString(8)}, expected 644`);

console.log(
  `wrote ${length} characters (${bytes.length} bytes) to ${OUTPUT} with mode 644`,
);
