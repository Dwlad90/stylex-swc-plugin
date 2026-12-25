//! Finds the largest block of memory that a test requests.
//!
//! A ceiling must refuse a value before the compiler builds it. A test that
//! reads a clock to prove this measures the load of the machine too, and fails
//! on a busy one. A string or an array that is built needs one block of its full
//! size, so the largest block shows if it was built.
//!
//! The largest block, and not the sum of all blocks: a refusal is a panic, and a
//! panic with `RUST_BACKTRACE` set requests 60 MB in many small blocks.

use std::{
  alloc::{GlobalAlloc, Layout, System},
  cell::Cell,
  hint::black_box,
};

thread_local! {
  /// The largest block that this thread requested, in bytes. Each test has its
  /// own thread, so tests that run at the same time do not see the blocks of
  /// each other.
  static LARGEST_BLOCK: Cell<usize> = const { Cell::new(0) };
}

/// The system allocator with a record of the largest block.
struct RecordingAllocator;

#[global_allocator]
static RECORDING_ALLOCATOR: RecordingAllocator = RecordingAllocator;

/// Keeps `bytes` if it is the largest block of this thread.
///
/// `try_with`, because a thread can allocate while it stops, after its locals
/// are gone. A panic in an allocator would abort the process.
fn record(bytes: usize) {
  let _ = LARGEST_BLOCK.try_with(|largest| largest.set(largest.get().max(bytes)));
}

// SAFETY: each method gives its arguments without a change to `System`, which
// holds the contract of `GlobalAlloc`. `record` does not allocate, because its
// thread-local value has a constant start value and no destructor.
unsafe impl GlobalAlloc for RecordingAllocator {
  unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
    record(layout.size());
    unsafe { System.alloc(layout) }
  }

  unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {
    record(layout.size());
    unsafe { System.alloc_zeroed(layout) }
  }

  unsafe fn realloc(&self, block: *mut u8, layout: Layout, new_size: usize) -> *mut u8 {
    record(new_size);
    unsafe { System.realloc(block, layout, new_size) }
  }

  unsafe fn dealloc(&self, block: *mut u8, layout: Layout) {
    unsafe { System.dealloc(block, layout) }
  }
}

/// Runs `work` and gives its answer with the largest block that it requested on
/// this thread, in bytes.
fn largest_block_of<T>(work: impl FnOnce() -> T) -> (T, usize) {
  let before = LARGEST_BLOCK.replace(0);
  let answer = work();
  let largest = LARGEST_BLOCK.get();

  // An outer measurement also has the blocks from before this one.
  record(before);

  (answer, largest)
}

/// Runs `work` and gives its answer. Fails if `work` requests a block of a
/// quarter or more of `value_bytes`, the size of a value that it must not build.
///
/// The limit is a quarter, so that a value that is built in part also fails.
///
/// `work` must copy `input`. Without a block of that size, the record did not see the
/// work, and the assertion would prove nothing.
#[track_caller]
pub(crate) fn assert_does_not_build<T>(
  input: &str,
  value_bytes: usize,
  work: impl FnOnce() -> T,
) -> T {
  let (answer, largest) = largest_block_of(work);
  let limit = value_bytes / 4;
  let input_bytes = input.len();

  assert!(
    largest >= input_bytes,
    "expected a copy of the input of {input_bytes} bytes, but the largest block has {largest} bytes"
  );
  assert!(
    largest < limit,
    "expected no value of {value_bytes} bytes, but the work requested a block of {largest} bytes \
     (limit {limit})"
  );

  answer
}

#[test]
#[should_panic(expected = "expected no value of 1000 bytes")]
fn a_value_that_is_built_fails_the_assertion() {
  assert_does_not_build("ten bytes.", 1_000, || black_box(vec![1_u8; 1_000]));
}

#[test]
#[should_panic(expected = "expected a copy of the input of 10 bytes")]
fn work_that_the_record_does_not_see_fails_the_assertion() {
  assert_does_not_build("ten bytes.", 1_000, || ());
}

#[test]
fn the_largest_block_is_found_for_each_form_of_a_request() {
  let new = largest_block_of(|| drop(black_box(Vec::<u8>::with_capacity(1_000))));
  let zeroed = largest_block_of(|| drop(black_box(vec![0_u8; 2_000])));
  let grown = largest_block_of(|| {
    let mut bytes = black_box(Vec::<u8>::with_capacity(1_000));
    bytes.reserve_exact(3_000);
    drop(black_box(bytes));
  });

  assert_eq!((new.1, zeroed.1, grown.1), (1_000, 2_000, 3_000));
}

#[test]
fn the_largest_block_is_not_the_sum_and_not_an_earlier_one() {
  drop(black_box(vec![1_u8; 9_000]));

  let ((), largest) = largest_block_of(|| {
    for _ in 0..100 {
      drop(black_box(vec![1_u8; 500]));
    }
  });

  assert_eq!(largest, 500);
}

#[test]
fn a_nested_measurement_keeps_the_largest_block_of_the_outer_one() {
  let (inner, outer) = largest_block_of(|| {
    drop(black_box(vec![1_u8; 9_000]));
    largest_block_of(|| drop(black_box(vec![1_u8; 500]))).1
  });
  let (_, outer_of_larger) =
    largest_block_of(|| largest_block_of(|| drop(black_box(vec![1_u8; 9_000]))).1);

  assert_eq!((inner, outer, outer_of_larger), (500, 9_000, 9_000));
}

#[test]
fn the_block_of_another_thread_is_not_found() {
  let (other, largest) = largest_block_of(|| {
    std::thread::scope(|scope| {
      scope
        .spawn(|| largest_block_of(|| drop(black_box(vec![1_u8; 10_000_000]))).1)
        .join()
    })
  });

  assert!(matches!(other, Ok(10_000_000)), "got {other:?}");
  assert!(largest < 1_000_000, "found a block of {largest} bytes");
}
