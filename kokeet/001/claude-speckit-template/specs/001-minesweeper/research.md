# Research: Minesweeper Game

**Branch**: `001-minesweeper` | **Date**: 2026-03-27

## Build Toolchain

**Decision**: TypeScript 5.x compiled directly with `tsc` to ES modules; no bundler.

**Rationale**: A single-page browser game with no dynamic imports does not need a
bundler. `tsc` produces importable `.js` files; `index.html` loads the entry point
with `<script type="module">`. This satisfies Constitution Principle I (Simplicity):
one compiler, zero bundler config.

**Alternatives considered**:
- esbuild: faster, but adds a dependency and config file for no user-facing gain.
- Vite: excellent DX, but React-era tooling for a no-framework game is overkill.
- Webpack: far too heavy; rejected outright.

---

## Test Runner

**Decision**: Vitest (Node mode) with `@vitest/coverage-v8`.

**Rationale**: Vitest runs TypeScript natively (via Vite's transform), requires zero
`ts-jest` configuration, and supports jsdom for any DOM integration tests. It is the
lightest option that handles TypeScript without a separate compilation step.

**Alternatives considered**:
- Jest + ts-jest: works, but requires extra config and is slower.
- Mocha + ts-node: more config boilerplate than Vitest.
- Browser-based test runners (Karma, Playwright): needed only if testing actual
  rendering; game logic can be tested in Node without a real browser.

---

## Seeded Pseudo-Random Number Generator

**Decision**: Inline `mulberry32` PRNG (~5 lines) — no external library.

**Rationale**: Tests require deterministic mine placement. A seed-based PRNG of this
size adds no dependency while satisfying Constitution Principle II (Correctness).
Production code passes `undefined` as seed, falling back to `Date.now()`.

```text
mulberry32(seed):
  return function():
    seed |= 0; seed = seed + 0x6D2B79F5 | 0
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
```

**Alternatives considered**:
- `seedrandom` npm package: more features, but adds a dependency for 5 lines of code.
- `Math.random()`: not seedable; deterministic tests impossible.

---

## Persistent Best Times

**Decision**: `localStorage` native browser API.

**Rationale**: localStorage is synchronous, zero-config, and universally supported in
modern desktop browsers. Storing three small JSON objects (one per preset) is well
within any quota limit. No library needed.

**Alternatives considered**:
- IndexedDB: asynchronous and more complex; unnecessary for three small records.
- sessionStorage: not persistent across reloads; violates FR-012.
- cookies: legacy and inappropriate for this use case.

**Failure handling**: Wrap all `localStorage` calls in try/catch; degrade to
in-memory-only best times when unavailable (satisfies FR-013).

---

## Project Type Decision

**Decision**: Single web project (no frontend/backend split).

**Rationale**: There is no backend. All logic is client-side. The source tree maps to
Option 1 (single project) from the plan template, adjusted for a browser target:
`src/` for TypeScript modules, `tests/` for Vitest tests, `public/` for
`index.html` and `style.css`.

---

## Summary of Resolved Unknowns

| Unknown | Resolution |
|---------|------------|
| Build tool | `tsc` (TypeScript compiler), no bundler |
| Test runner | Vitest + jsdom |
| Seeded random | Inline mulberry32 |
| Storage | Browser `localStorage` with try/catch fallback |
| Project type | Single web project |
