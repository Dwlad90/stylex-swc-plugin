/** Runs `task` on each item, with at most `limit` tasks at one time. */
export async function mapWithLimit(items, limit, task) {
  const results = [];
  const queue = items.entries();

  const worker = async () => {
    for (const [index, item] of queue) results[index] = await task(item);
  };

  await Promise.all(Array.from({ length: limit }, worker));

  return results;
}
