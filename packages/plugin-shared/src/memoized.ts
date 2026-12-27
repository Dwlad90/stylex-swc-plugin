/** Works out an answer one time. This module imports nothing, so each other one can use it. */

/** The part of a `Map` or of a `WeakMap` that keeps the answers. */
interface Memo<Key, Answer> {
  get(key: Key): Answer | undefined;
  set(key: Key, answer: Answer): unknown;
}

/**
 * Reads `key` from `memo`. If the memo does not hold it, works the answer out
 * and stores it.
 *
 * The caller bounds the memo: it holds one answer for each different key.
 *
 * `Answer` holds no nullish value, because a stored `undefined` reads the same as a
 * key the memo does not hold, and the answer would be worked out every time.
 */
export function memoized<Key, Answer extends NonNullable<unknown>>(
  memo: Memo<Key, Answer>,
  key: Key,
  answer: (key: Key) => Answer
): Answer {
  const cached = memo.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const value = answer(key);

  memo.set(key, value);

  return value;
}
