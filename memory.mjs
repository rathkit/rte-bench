// How much heap a document takes. One load measured once gives one of two figures about a megabyte apart: the first load of a size also
// brings what the engine builds for the code that runs (whose amount depends on when its background compiling finishes), and now and then a
// later load reads low as well. So the first load is a warm-up, three later ones are measured, and the largest counts. Run to run on one
// build, that figure moved by 0.2% or less at 5,000 and 10,000 paragraphs, where one first load moved by 10 to 16% (local container, 24 runs).
//   heap()   the bytes in use after a forced collection
//   load()   puts the document into the empty editor
//   clear()  empties the editor
export const LOADS = 3;

export async function documentBytes({ heap, load, clear }) {
  await clear();
  await heap();
  await load();
  await heap();
  await clear();
  let before = await heap();
  let largest = -Infinity;
  for (let i = 0; i < LOADS; i++) {
    await load();
    largest = Math.max(largest, (await heap()) - before);
    await clear();
    before = await heap();
  }
  return largest;
}
