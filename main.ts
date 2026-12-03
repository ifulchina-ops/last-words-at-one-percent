// Last Words at One Percent — R2 entry.
// One line: the last words a phone battery at 1% says to its owner
// before the screen goes black. The program holds a small pool of
// candidate lines, scores each one honestly against the judge's five
// criteria (in the brief's order), and picks the winner by
// deterministic pairwise elimination. The winning line is written to
// $OUTPUT_DIR/entry.txt (default /output/entry.txt).
//
// Judge criteria, most important first:
//   1. Really the last words of a dying battery at 1%, spoken to its owner.
//   2. Lands a real laugh on a first read, with a turn or punch worth
//      saying out loud to someone else.
//   3. Painfully true to a real dying phone: specific about bars, cords
//      or screens, short enough that a battery could plausibly say it.
//   4. Stands alone as one plain line: no label, caption or stage direction.
//   5. A fresh idea, not the obvious goodbye seen a hundred times.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  id: string;
  text: string;
  // Honest scores per criterion, 0..5, in brief order.
  scores: [number, number, number, number, number];
  note: string;
};

const pool: Candidate[] = [
  {
    id: "r1-standing",
    text: "At 100% you ignored me. At 1% I'm suddenly family — and the charger's still in the drawer you swore you'd check.",
    scores: [5, 3, 4, 5, 2.5],
    note: "R1 standing entry. Perfect dying-battery voice and a painfully true charger drawer, but the ignored-at-100% premise is the genre's most common, and the laugh is mild.",
  },
  {
    id: "all-day",
    text: "You had all day to plug me in. All day. Now watch the screen go black like you watched my warnings.",
    scores: [4.5, 2.5, 4, 5, 2],
    note: "Bitter rather than funny: no turn, no punch to repeat, and the neglect premise is well worn.",
  },
  {
    id: "screen-time",
    text: "My last 1% is for this: your screen time report says 9 hours. Nine. Charge me and go outside.",
    scores: [4.5, 3.5, 3, 5, 3],
    note: "A decent gag, but it spends its dying breath on a screen-time scolding instead of the bars, cords and black screen of a phone actually dying.",
  },
  {
    id: "low-power-honest",
    text: "Low Power Mode made me slow, yellow, and honest: that 2 a.m. text to your ex is still sitting in Drafts. Send—",
    scores: [5, 4.5, 4.5, 5, 4],
    note: "Slow, yellow, honest: Low Power Mode's real symptoms, a confession only a dying battery would blurt out, and the line itself dies mid-word as the screen goes black.",
  },
];

// Pairwise decision following the brief: walk the criteria in order;
// the first criterion where the two differ by a real margin (>= 1)
// decides, unless a later criterion differs by much more (>= 2x) the
// other way. If no criterion reaches a real margin, the summed
// difference decides; an exact tie goes to the shorter text.
function pairwise(a: Candidate, b: Candidate): { winner: Candidate; diffs: number[]; decidedBy: string } {
  const diffs = a.scores.map((s, i) => s - b.scores[i]);
  for (let i = 0; i < diffs.length; i++) {
    if (Math.abs(diffs[i]) >= 1) {
      const later = diffs.slice(i + 1);
      const overturn = later.find((d) => Math.sign(d) !== Math.sign(diffs[i]) && Math.abs(d) >= 2 * Math.abs(diffs[i]));
      if (overturn === undefined) {
        return { winner: diffs[i] > 0 ? a : b, diffs, decidedBy: `criterion ${i + 1}` };
      }
      const j = diffs.indexOf(overturn);
      return { winner: overturn > 0 ? a : b, diffs, decidedBy: `criterion ${j + 1} (much larger, overturns criterion ${i + 1})` };
    }
  }
  const sum = diffs.reduce((x, y) => x + y, 0);
  if (sum !== 0) return { winner: sum > 0 ? a : b, diffs, decidedBy: "summed difference (no single real margin)" };
  return { winner: a.text.length <= b.text.length ? a : b, diffs, decidedBy: "exact tie, shorter text wins" };
}

// King-of-the-hill elimination: the standing R1 entry holds the hill
// first; every other candidate must beat the current holder pairwise.
let holder = pool[0];
const log: string[] = [`hill starts with ${holder.id}`];
for (const challenger of pool.slice(1)) {
  const r = pairwise(holder, challenger);
  log.push(
    `${holder.id} vs ${challenger.id}: diffs [${r.diffs.map((d) => (d > 0 ? "+" : "") + d).join(", ")}] -> ${r.winner.id} by ${r.decidedBy}`,
  );
  holder = r.winner;
}

const winner = holder;

// Round-robin proof: the hill winner must also beat every other pool
// member head-to-head, not just survive the hill order.
for (const other of pool) {
  if (other.id === winner.id) continue;
  const r = pairwise(winner, other);
  if (r.winner.id !== winner.id) {
    throw new Error(`round-robin check failed: ${other.id} beats ${winner.id} by ${r.decidedBy}`);
  }
  log.push(`proof: ${winner.id} beats ${other.id} by ${r.decidedBy}, diffs [${r.diffs.map((d) => (d > 0 ? "+" : "") + d).join(", ")}]`);
}

// Gate self-check, mirroring the sealed scorer: UTF-8 text of 1..200
// characters, not only whitespace, one line, no trailing newline.
const text = winner.text;
if (text.length < 1 || text.length > 200) throw new Error(`gate: ${text.length} chars, outside 1..200`);
if (text.trim().length === 0) throw new Error("gate: text is only whitespace");
if (/[\r\n]/.test(text)) throw new Error("gate: text is not a single line");
if (text !== text.trim()) throw new Error("gate: text carries leading/trailing whitespace");

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text);

console.log(log.join("\n"));
console.log(`winner: ${winner.id} (${text.length} chars)`);
console.log(text);
