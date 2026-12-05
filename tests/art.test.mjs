import assert from "node:assert/strict";
import { test } from "node:test";
import { artFor, hash } from "../src/lib/art.js";

test("hash is stable and spreads values", () => {
  assert.equal(hash("chai"), hash("chai"));
  assert.notEqual(hash("chai"), hash("chaj"));
  assert.ok(hash("") >= 0 && hash("x") < 2 ** 32);
});

test("artFor is deterministic and well-formed", () => {
  const a = artFor("pizza|0xabc|123");
  assert.deepEqual(a, artFor("pizza|0xabc|123"));
  assert.notDeepEqual(a, artFor("pasta|0xabc|123"));
  assert.match(a.from, /^hsl\(\d+ 85% 62%\)$/);
  assert.equal(a.circles.length, 4);
  for (const c of a.circles) {
    assert.ok(c.cx >= 0 && c.cx <= 100 && c.cy >= 0 && c.cy <= 100);
    assert.ok(c.r >= 18 && c.r <= 52);
    assert.ok(c.opacity >= 0.25 && c.opacity <= 0.6);
  }
});

test("empty seed still produces art", () => {
  assert.equal(artFor("").circles.length, 4);
  assert.deepEqual(artFor(""), artFor(undefined));
});
