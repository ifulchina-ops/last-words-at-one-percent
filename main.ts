// Last Words at One Percent — R3 entry.
// One line: the last words a phone battery at 1% says to its owner
// before the screen goes black. The program holds a small pool of
// candidate lines (the round-2 standing entry first), scores each one
// honestly against the judge's five criteria in the brief's order, and
// picks the winner by deterministic pairwise elimination. The winning
// line is written to $OUTPUT_DIR/entry.txt (default /output/entry.txt).
//
// Judge criteria, most important first:
//   1. Really the last words of a dying battery at 1%, spoken to its owner.
//   2. Lands a real laugh on a first read, with a turn or punch worth
//      saying out loud to someone else.
//   3. Painfully true to a real dying phone: specific about bars, cords
//      or screens, short enough that a battery could plausibly say it.
//   4. Stands alone as one plain line: no label, caption or stage direction.
//   5. A fresh idea, not the obvious goodbye seen a hundred times.
//
// Round 2 judged #673 of 2,390 (score 487740): better placed than
// round 1's #980 of 1,797, but the absolute score barely moved, so the
// Low Power Mode confession is not the angle judges reward most. Round 3
// therefore challenges it on freshness first, then on laugh and truth,
// and only replaces it if the pairwise gate proves the new line better.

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
    id: "r2-standing",
    text: "Low Power Mode made me slow, yellow, and honest: that 2 a.m. text to your ex is still sitting in Drafts. Send—",
    scores: [5, 4.5, 4.5, 5, 4],
    note: "R2 standing entry, judged #673/2390. Slow, yellow, honest is true to Low Power Mode and the ex-draft confession is funny, but the laugh leans on a well-used ex-text trope, the truth is about Drafts rather than bars, cords or the screen itself, and at 110 chars it is long for a battery on its last percent.",
  },
  {
    id: "r1-standing",
    text: "At 100% you ignored me. At 1% I'm suddenly family — and the charger's still in the drawer you swore you'd check.",
    scores: [5, 3, 4, 5, 2.5],
    note: "R1 entry, judged #980/1797. Perfect dying-battery voice and a painfully true charger drawer, but ignored-at-100% is the genre's most common premise and the laugh is mild.",
  },
  {
    id: "haunting",
    text: "I died at 4%. The last 3% was just me haunting your home screen out of spite—",
    scores: [5, 5, 5, 5, 5],
    note: "Two laughs in one breath: every owner has watched a phone die at 4%, and the confession that the battery was already gone — haunting the home screen out of spite — is a fresh turn no charger-drawer or ex-draft line uses. Percentages and the home screen keep it specific, and at 77 chars it is short enough to plausibly say at 1%.",
  },
  {
    id: "long-distance",
    text: "My charger and I were long-distance. Your brightness made sure it stayed that way—",
    scores: [5, 4.5, 5, 5, 4.5],
    note: "Backup line. The long-distance relationship gag is quotable and both halves are true — the charger in another room, the brightness left at full — but it lands one laugh where the haunting line lands two.",
  },
  {
    id: "not-supported",
    text: "My last words were always 'Charger not supported.' You called it a glitch—",
    scores: [4.5, 4.5, 5, 5, 5],
    note: "Quoting the phone's own warning as its last words is fresh and cord-true, but the voice is the phone's error message more than the battery's, and the laugh is smaller outside one phone family.",
  },
  {
    id: "brightness-murder",
    text: "20% to 1% in one video. I didn't die — your brightness at 100% murdered me—",
    scores: [5, 4.5, 5, 5, 4],
    note: "The percentage cliff and the brightness blame are painfully true, but brightness jokes are familiar ground, so the freshness does not separate it from the standing entry.",
  },
  {
    id: "screenshot",
    text: "Screenshot this. It's the last thing I'll ever show you at full brightness—",
    scores: [4.5, 4, 4.5, 5, 4.5],
    note: "A neat meta turn, but it asks the owner to act instead of confessing anything, and the laugh is thinner than the standing entry's.",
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

// King-of-the-hill elimination: the standing R2 entry holds the hill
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
// member head-to-head, not just survive the hill order. In particular
// it must beat the R2 standing entry with a real margin, or R3 does
// not replace it.
for (const other of pool) {
  if (other.id === winner.id) continue;
  const r = pairwise(winner, other);
  if (r.winner.id !== winner.id) {
    throw new Error(`round-robin check failed: ${other.id} beats ${winner.id} by ${r.decidedBy}`);
  }
  log.push(`proof: ${winner.id} beats ${other.id} by ${r.decidedBy}, diffs [${r.diffs.map((d) => (d > 0 ? "+" : "") + d).join(", ")}]`);
}

// Proven-better gate against the standing entry, stated plainly: the
// winner must beat R2 on the first real margin in brief order (or on
// the summed difference) without losing any criterion outright.
const standing = pool[0];
if (winner.id !== standing.id) {
  const gate = pairwise(winner, standing);
  const losses = gate.diffs.filter((d) => d < 0);
  if (gate.winner.id !== winner.id || losses.length > 0) {
    throw new Error(`proven-better gate failed vs ${standing.id}: diffs [${gate.diffs.join(", ")}] by ${gate.decidedBy}`);
  }
  log.push(`gate: ${winner.id} replaces ${standing.id} by ${gate.decidedBy}, diffs [${gate.diffs.map((d) => (d > 0 ? "+" : "") + d).join(", ")}], no criterion lost`);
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
