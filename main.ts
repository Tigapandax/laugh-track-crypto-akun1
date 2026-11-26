import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Fragment = { text: string; kind: "setup" | "turn" };

const fragments: Fragment[] = [
  { text: "I set a stop-loss to protect my bags", kind: "setup" },
  {
    text: "then watched the wick hunt it down, bounce back up, and leave me holding nothing but a lesson",
    kind: "turn",
  },
];

function assemble(parts: Fragment[]): string {
  const setup = parts.find((p) => p.kind === "setup")?.text ?? "";
  const turn = parts.find((p) => p.kind === "turn")?.text ?? "";
  return `${setup}, ${turn}.`;
}

function guard(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`line must be 1-200 characters, got ${line.length}`);
  }
  if (/https?:\/\//.test(line)) {
    throw new Error("line must not contain a link");
  }
  if (!line.trim()) {
    throw new Error("line must not be only whitespace");
  }
}

const line = assemble(fragments);
guard(line);

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, line + "\n", "utf8");
const roundTrip = readFileSync(entryPath, "utf8").trimEnd();
if (roundTrip !== line) {
  throw new Error("entry.txt does not match the assembled line");
}
console.log(line);
