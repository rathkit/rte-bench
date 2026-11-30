// How much heap a document takes. Measured once, over the first load of each size, the figure for one build read two values about a megabyte
// apart (in CI at 5,000 paragraphs, in a local container at 10,000, where 24 runs moved by 10 to 16%). So the first load is a warm-up, three
// later ones are measured, and the largest counts. In the local container (24 runs of each of two builds) that moved by 0.2% or less at 5,000
// and 10,000 paragraphs. On CI runners (three gate runs) 5,000 read the same every time and 10,000 moved by up to 2.6%; 1,000 still reads one
// of two values 0.2 MB apart, which is under the 300 KB floor in compare.mjs.
// Why a reading has two values is not established. The engine's settings change which one comes up, and they are left as a browser has them.
// What the first load leaves behind after the editor is emptied is not part of the document's figure. It is a figure of its own, "left". In a
// local container probe that took 1,000, 5,000 and 10,000 paragraphs in turn on one page, it read between 0.4 and 1.0 MB, and for one build
// and size it moved by under 40 KB in 24 runs.
//   heap()   the bytes in use after a forced collection
//   load()   puts the document into the empty editor
//   clear()  empties the editor
export const LOADS = 3;

export async function documentFigures({ heap, load, clear }) {
  await clear();
  const empty = await heap();
  await load();
  await heap();
  await clear();
  let before = await heap();
  const left = before - empty;
  let largest = -Infinity;
  for (let i = 0; i < LOADS; i++) {
    await load();
    largest = Math.max(largest, (await heap()) - before);
    await clear();
    before = await heap();
  }
  return { document: largest, left };
}
