import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatEth,
  friendlyError,
  isAddress,
  parseEthInput,
  shortAddress,
  timeAgo,
  validateTransfer,
} from "../src/lib/format.js";

const ALICE = "0x1111111111111111111111111111111111111111";
const BOB = "0x2222222222222222222222222222222222222222";
const WEI = 10n ** 18n;

test("isAddress / shortAddress", () => {
  assert.equal(isAddress(ALICE), true);
  assert.equal(isAddress(" " + ALICE + " "), true);
  assert.equal(isAddress("0x123"), false);
  assert.equal(isAddress("1111111111111111111111111111111111111111"), false);
  assert.equal(isAddress(undefined), false);
  assert.equal(shortAddress(ALICE), "0x1111…1111");
});

test("parseEthInput handles decimals, commas and bad input", () => {
  assert.equal(parseEthInput("1"), WEI);
  assert.equal(parseEthInput("0.5"), WEI / 2n);
  assert.equal(parseEthInput(".25"), WEI / 4n);
  assert.equal(parseEthInput("0,01"), WEI / 100n);
  assert.equal(parseEthInput("0.000000000000000001"), 1n);
  assert.equal(parseEthInput("0"), 0n);
  for (const bad of ["", ".", "abc", "1.2.3", "-1", "1e18", "0.0000000000000000001", undefined]) {
    assert.equal(parseEthInput(bad), null, `should reject ${bad}`);
  }
});

test("formatEth trims and keeps tiny amounts visible", () => {
  assert.equal(formatEth(WEI), "1");
  assert.equal(formatEth(1234500000000000000n), "1.2345");
  assert.equal(formatEth(1234567890000000000n), "1.2345");
  assert.equal(formatEth(10n ** 16n), "0.01");
  assert.equal(formatEth(1n), "<0.0001");
  assert.equal(formatEth(0n), "0");
});

test("validateTransfer reports every problem with a helpful message", () => {
  const ok = validateTransfer({ to: BOB, amount: "0.01", message: "hi", keyword: "chai" }, { from: ALICE });
  assert.equal(ok.ok, true);
  assert.equal(ok.wei, WEI / 100n);

  const bad = validateTransfer({ to: "0xnope", amount: "0", message: "x".repeat(281), keyword: "k".repeat(33) });
  assert.equal(bad.ok, false);
  assert.deepEqual(Object.keys(bad.errors).sort(), ["amount", "keyword", "message", "to"]);

  const self = validateTransfer({ to: ALICE.toUpperCase().replace("0X", "0x"), amount: "1" }, { from: ALICE });
  assert.match(self.errors.to, /your own address/);

  // Limits count bytes, like the contract: emoji take 4 bytes each
  const emoji = validateTransfer({ to: BOB, amount: "1", message: "☕".repeat(94) });
  assert.ok(emoji.errors.message, "94 × 3-byte chars = 282 bytes > 280");
});

test("timeAgo", () => {
  const now = Date.UTC(2026, 0, 1);
  assert.equal(timeAgo(now / 1000 - 30, now), "30 seconds ago");
  assert.equal(timeAgo(now / 1000 - 120, now), "2 minutes ago");
  assert.equal(timeAgo(now / 1000 - 7200, now), "2 hours ago");
  assert.equal(timeAgo(now / 1000 - 86400 * 3, now), "3 days ago");
});

test("friendlyError maps wallet and contract errors", () => {
  assert.match(friendlyError({ code: "ACTION_REJECTED" }), /cancelled/);
  assert.match(friendlyError({ code: 4001 }), /cancelled/);
  assert.match(friendlyError({ code: "INSUFFICIENT_FUNDS" }), /faucet/);
  assert.match(friendlyError({ code: "WRONG_NETWORK" }), /Sepolia/);
  assert.match(friendlyError({ code: -32002 }), /already has a request/);
  assert.match(friendlyError({ revert: { name: "PaymentFailed" } }), /refused/);
  assert.match(friendlyError(new Error("failed to fetch")), /Couldn't reach/);
  assert.equal(friendlyError(new Error("weird")), "Something went wrong. Please try again.");
});
