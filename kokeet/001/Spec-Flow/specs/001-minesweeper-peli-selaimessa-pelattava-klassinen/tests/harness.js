/**
 * harness.js - Shared test utility for all Minesweeper test files.
 * Works in both browser (console) and Node.js (process.exit).
 */

let passed = 0;
let failed = 0;

/**
 * Assert a condition and log pass/fail.
 * @param {boolean} condition
 * @param {string} message
 */
function assert(condition, message) {
  if (condition) {
    passed++;
    console.log("PASS " + message);
  } else {
    failed++;
    console.error("FAIL " + message);
  }
}

/**
 * Print totals. Returns false if any failures.
 * @returns {boolean}
 */
function summary() {
  console.log("\n" + passed + " passed, " + failed + " failed");
  return failed === 0;
}

export { assert, summary, passed, failed };
