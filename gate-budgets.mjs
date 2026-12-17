// The budget half of the gate: reads the change's results (more than one run, comma separated) and fails only for a figure that is over
// its budget in every run. See overBudgetInEvery in budgets.mjs.
//   node gate-budgets.mjs head-1.json,head-2.json --limits DIR [--scale N]
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { overBudgetInEvery } from "./budgets.mjs";

const args = process.argv.slice(2);
const option = (name) => (args.indexOf(name) >= 0 ? args[args.indexOf(name) + 1] : undefined);
const files = args[0]?.split(",").filter(Boolean) ?? [];
const limits = option("--limits");
const scale = Number(option("--scale") ?? 1);
if (!files.length || !limits || !Number.isFinite(scale) || scale <= 0) { console.error("usage: gate-budgets.mjs a.json,b.json --limits DIR [--scale N]"); process.exit(2); }
const budgets = JSON.parse(readFileSync(join(limits, "budgets.json"), "utf8")).budgets;
const runs = files.map((f) => JSON.parse(readFileSync(f, "utf8")).results);
const over = overBudgetInEvery(runs, budgets, scale);
if (over.length) { console.log(`OVER BUDGET in all ${runs.length} runs\n  ${over.join("\n  ")}`); process.exit(1); }
console.log(`within every budget in at least one of ${runs.length} runs${scale === 1 ? "" : ` (scaled by ${scale})`}`);
