import assert from "node:assert/strict";
import { test } from "node:test";
import { figures } from "./compare.mjs";
import { documentFigures } from "./memory.mjs";

// A page whose heap is 100, plus 50 once any document has been loaded (compiled code and the like, which stays), plus the document.
// `sizes` is what the document takes on each load; an engine can give a smaller reading on some of them.
function page(sizes) {
  let used = 100, loaded = 0, loads = 0;
  const calls = [];
  return {
    calls,
    heap: async () => used + loaded,
    load: async () => { calls.push("load"); used = 150; loaded = sizes[loads++] ?? sizes.at(-1); },
    clear: async () => { calls.push("clear"); loaded = 0; },
  };
}

test("what only the first load brings is not counted as the document", async () => {
  assert.equal((await documentFigures(page([1000, 1000, 1000, 1000]))).document, 1000);
});

test("a low reading on some loads does not set the figure", async () => {
  assert.equal((await documentFigures(page([1000, 820, 820, 1000]))).document, 1000);
  assert.equal((await documentFigures(page([1000, 1000, 820, 820]))).document, 1000);
});

test("the first load is not measured, three later ones are, and the page is left empty", async () => {
  const p = page([5000, 1000, 1000, 1000]);
  assert.equal((await documentFigures(p)).document, 1000);
  assert.deepEqual(p.calls, ["clear", "load", "clear", "load", "clear", "load", "clear", "load", "clear"]);
});

test("what the first load leaves behind after the editor is emptied is its own figure", async () => {
  assert.equal((await documentFigures(page([5000, 1000, 1000, 1000]))).left, 50);
});

test("the gate compares what is left behind as a size", () => {
  assert.deepEqual(figures({ mem: { firstLoadLeft5000Bytes: 780000 } }), { "mem.firstLoadLeft5000Bytes": { kind: "bytes", value: 780000 } });
});
