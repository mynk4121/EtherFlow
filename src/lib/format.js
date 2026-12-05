// Pure helpers for validation and display. No ethers dependency, so they're unit-tested with node:test.
import { MAX_KEYWORD_LENGTH, MAX_MESSAGE_LENGTH } from "./limits.js";

export const isAddress = (value) => typeof value === "string" && /^0x[0-9a-fA-F]{40}$/.test(value.trim());

export const shortAddress = (address) =>
  isAddress(address) ? `${address.slice(0, 6)}…${address.slice(-4)}` : String(address ?? "");

/** Convert wei (bigint) to a short ETH string, e.g. 1234500000000000000n → "1.2345". */
export function formatEth(wei, maxDecimals = 4) {
  const value = BigInt(wei);
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const whole = abs / 10n ** 18n;
  const fraction = (abs % 10n ** 18n).toString().padStart(18, "0").slice(0, maxDecimals).replace(/0+$/, "");
  if (whole === 0n && !fraction && abs > 0n) return `${negative ? "-" : ""}<0.${"0".repeat(maxDecimals - 1)}1`;
  return `${negative ? "-" : ""}${whole}${fraction ? "." + fraction : ""}`;
}

/** Parse a user-typed ETH amount into wei. Returns null if invalid. */
export function parseEthInput(text) {
  if (typeof text !== "string") return null;
  const trimmed = text.trim().replace(",", ".");
  const match = trimmed.match(/^(\d{0,18})(?:\.(\d{0,18}))?$/);
  if (!match || trimmed === "" || trimmed === ".") return null;
  const wei = BigInt(match[1] || "0") * 10n ** 18n + BigInt((match[2] ?? "").padEnd(18, "0") || "0");
  return wei;
}

/** Validate the send form. Returns { ok, errors, wei }. */
export function validateTransfer({ to, amount, message = "", keyword = "" }, { from } = {}) {
  const errors = {};
  if (!isAddress(to)) errors.to = "Enter a valid address: 0x followed by 40 letters or numbers.";
  else if (from && to.toLowerCase() === from.toLowerCase()) errors.to = "That's your own address. Pick someone else.";

  const wei = parseEthInput(amount);
  if (wei === null) errors.amount = "Enter an amount like 0.01";
  else if (wei === 0n) errors.amount = "Amount must be more than 0.";

  if (new TextEncoder().encode(message).length > MAX_MESSAGE_LENGTH) {
    errors.message = `Keep the message under ${MAX_MESSAGE_LENGTH} characters.`;
  }
  if (new TextEncoder().encode(keyword).length > MAX_KEYWORD_LENGTH) {
    errors.keyword = `Keep the keyword under ${MAX_KEYWORD_LENGTH} characters.`;
  }
  return { ok: Object.keys(errors).length === 0, errors, wei };
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function timeAgo(seconds, nowMs = Date.now()) {
  const diff = Math.round(Number(seconds) - nowMs / 1000);
  const abs = Math.abs(diff);
  if (abs < 60) return relative.format(diff, "second");
  if (abs < 3600) return relative.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return relative.format(Math.round(diff / 3600), "hour");
  return relative.format(Math.round(diff / 86400), "day");
}

/** Turn wallet / contract errors into a sentence a person can act on. */
export function friendlyError(error) {
  const code = error?.code ?? error?.info?.error?.code;
  const name = error?.revert?.name ?? error?.errorName;
  const text = String(error?.shortMessage ?? error?.message ?? error ?? "");

  if (code === "ACTION_REJECTED" || code === 4001 || /user (rejected|denied)/i.test(text)) {
    return "You cancelled the request in your wallet. Nothing was sent.";
  }
  if (code === "INSUFFICIENT_FUNDS" || /insufficient funds/i.test(text)) {
    return "Not enough test ETH to cover the amount plus gas. Get free Sepolia ETH from a faucet.";
  }
  if (code === "WRONG_NETWORK") {
    return "Your wallet is on the wrong network. Switch to Sepolia and try again.";
  }
  if (code === -32002 || /already pending/i.test(text)) {
    return "Your wallet already has a request open. Check the MetaMask window.";
  }
  const reverts = {
    InvalidRecipient: "That recipient can't receive transfers.",
    ZeroAmount: "Amount must be more than 0.",
    MessageTooLong: "The message is too long.",
    KeywordTooLong: "The keyword is too long.",
    PaymentFailed: "The recipient's address refused the ETH, so nothing was sent.",
  };
  if (name && reverts[name]) return reverts[name];
  if (code === "NETWORK_ERROR" || /network|failed to fetch|timeout/i.test(text)) {
    return "Couldn't reach the Sepolia network. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
