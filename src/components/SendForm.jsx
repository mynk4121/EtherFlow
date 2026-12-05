import { useState } from "react";
import { CHAIN, MAX_KEYWORD_LENGTH, MAX_MESSAGE_LENGTH, explorerTx } from "../lib/config.js";
import { validateTransfer } from "../lib/format.js";

const EMPTY = { to: "", amount: "", message: "", keyword: "" };

const STEPS = [
  { id: "wallet", label: "Confirm in wallet" },
  { id: "pending", label: "Waiting for the network" },
  { id: "done", label: "Confirmed" },
];

function Progress({ sender }) {
  if (sender.step === "idle") return null;
  const current = STEPS.findIndex((s) => s.id === sender.step);

  return (
    <div className="progress" aria-live="polite">
      {sender.step !== "error" && (
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.id} className={i < current || sender.step === "done" ? "done" : i === current ? "active" : ""}>
              {s.label}
            </li>
          ))}
        </ol>
      )}
      {sender.step === "error" && <p className="form-error">{sender.error}</p>}
      {sender.hash && (
        <a href={explorerTx(sender.hash)} target="_blank" rel="noopener noreferrer" className="tx-link">
          View transaction on Etherscan ↗
        </a>
      )}
    </div>
  );
}

export default function SendForm({ wallet, sender, configured }) {
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState(false);
  const { errors, ok, wei } = validateTransfer(form, { from: wallet.account });
  const ready = configured && wallet.account && wallet.onSepolia;

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (sender.step === "done" || sender.step === "error") sender.reset();
  };

  async function onSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!ok || !ready) return;
    const sent = await sender.send({ to: form.to.trim(), wei, message: form.message.trim(), keyword: form.keyword.trim() });
    if (sent) {
      setForm(EMPTY);
      setTouched(false);
    }
  }

  const show = (field) => touched && errors[field];

  return (
    <form className="panel send" onSubmit={onSubmit} noValidate>
      <h2>Send test ETH</h2>
      <p className="muted">
        One confirmation in your wallet sends the ETH and records it on-chain together. Uses {CHAIN.name} test ETH only.
      </p>

      <label>
        Recipient address
        <input
          value={form.to}
          onChange={update("to")}
          placeholder="0x…"
          spellCheck="false"
          autoComplete="off"
          aria-invalid={Boolean(show("to"))}
        />
        {show("to") && <span className="field-error">{errors.to}</span>}
      </label>

      <label>
        Amount (ETH)
        <input
          value={form.amount}
          onChange={update("amount")}
          placeholder="0.001"
          inputMode="decimal"
          aria-invalid={Boolean(show("amount"))}
        />
        {show("amount") && <span className="field-error">{errors.amount}</span>}
      </label>

      <label>
        Message <span className="hint">optional</span>
        <textarea
          value={form.message}
          onChange={update("message")}
          rows={2}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Thanks for the chai ☕"
        />
        {show("message") && <span className="field-error">{errors.message}</span>}
      </label>

      <label>
        Keyword <span className="hint">optional, styles the artwork</span>
        <input value={form.keyword} onChange={update("keyword")} maxLength={MAX_KEYWORD_LENGTH} placeholder="chai" />
        {show("keyword") && <span className="field-error">{errors.keyword}</span>}
      </label>

      <button type="submit" className="btn btn--primary btn--block" disabled={!ready || sender.busy}>
        {!configured
          ? "Contract not connected yet"
          : !wallet.hasWallet
            ? "Install a wallet to send"
            : !wallet.account
              ? "Connect your wallet first"
              : !wallet.onSepolia
                ? `Switch to ${CHAIN.name} first`
                : sender.busy
                  ? "Sending…"
                  : "Send"}
      </button>

      <Progress sender={sender} />
    </form>
  );
}
