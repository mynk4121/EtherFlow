import { useState } from "react";
import { CREATOR_ADDRESS, MAX_MESSAGE_LENGTH, MOODS, explorerTx } from "../lib/config.js";
import { formatEth, shortAddress, validateTransfer } from "../lib/format.js";

const PRESETS = ["0.001", "0.005", "0.01"];
const EMPTY = { to: "", amount: "0.001", message: "", keyword: "thanks" };

const STEPS = [
  { id: "wallet", label: "Approve it in your wallet", hint: "A MetaMask window opens. Check the details and press Confirm." },
  { id: "pending", label: "Saving to the public record", hint: "This usually takes 10–20 seconds." },
  { id: "done", label: "Sent!", hint: "" },
];

function Progress({ sender }) {
  if (sender.step === "idle") return null;

  if (sender.step === "error") {
    return (
      <div className="alert alert--error" role="alert">
        <strong>Not sent.</strong> {sender.error}
      </div>
    );
  }

  if (sender.step === "done") {
    return (
      <div className="success" role="status">
        <p className="success-title">🎉 Sent! Your note is now on the public record.</p>
        <p>Anyone can check it, and nobody can change or delete it.</p>
        {sender.hash && (
          <a href={explorerTx(sender.hash)} target="_blank" rel="noopener noreferrer">
            See the public receipt ↗
          </a>
        )}
      </div>
    );
  }

  const current = STEPS.findIndex((s) => s.id === sender.step);
  return (
    <ol className="progress" aria-live="polite">
      {STEPS.map((s, i) => (
        <li key={s.id} className={i < current ? "done" : i === current ? "active" : ""}>
          <span className="progress-label">{s.label}</span>
          {i === current && s.hint && <span className="progress-hint">{s.hint}</span>}
        </li>
      ))}
    </ol>
  );
}

export default function SendForm({ wallet, sender }) {
  const [form, setForm] = useState(EMPTY);
  const [touched, setTouched] = useState(false);
  const { errors, ok, wei } = validateTransfer(form, { from: wallet.account });
  const ready = Boolean(wallet.account && wallet.onSepolia);
  const tooLittle = ok && wallet.balance !== null && wei >= wallet.balance;

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (sender.step === "done" || sender.step === "error") sender.reset();
  };

  async function onSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!ok || !ready || tooLittle) return;
    const sent = await sender.send({ to: form.to.trim(), wei, message: form.message.trim(), keyword: form.keyword });
    if (sent) {
      setForm(EMPTY);
      setTouched(false);
      wallet.refreshBalance();
    }
  }

  const show = (field) => touched && errors[field];
  const buttonLabel = !wallet.hasWallet
    ? "Get a wallet first (see step 1)"
    : !wallet.account
      ? "Connect your wallet first"
      : !wallet.onSepolia
        ? "Switch to the practice network first"
        : sender.busy
          ? "Sending…"
          : `Send ${form.amount || "0"} test ETH`;

  return (
    <form id="send" className="card send" onSubmit={onSubmit} noValidate>
      <h2>Send a note</h2>
      <p className="muted">Practice money only. Nothing real is spent.</p>

      <div className="field">
        <label htmlFor="to">Who are you sending to?</label>
        <input
          id="to"
          value={form.to}
          onChange={(e) => set("to", e.target.value)}
          placeholder="Paste their wallet address (starts with 0x)"
          spellCheck="false"
          autoComplete="off"
          aria-invalid={Boolean(show("to"))}
          aria-describedby="to-help"
        />
        {show("to") ? (
          <span className="field-error">{errors.to}</span>
        ) : (
          <span id="to-help" className="field-help">
            No one to send to?{" "}
            <button type="button" className="link-button" onClick={() => set("to", CREATOR_ADDRESS)}>
              Send a note to the creator of EtherFlow
            </button>
          </span>
        )}
      </div>

      <div className="field">
        <span className="label" id="amount-label">
          How much?
        </span>
        <div className="chips" role="group" aria-labelledby="amount-label">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              className={`chip ${form.amount === p ? "chip--on" : ""}`}
              aria-pressed={form.amount === p}
              onClick={() => set("amount", p)}
            >
              {p}
            </button>
          ))}
          <input
            className="chip-input"
            value={PRESETS.includes(form.amount) ? "" : form.amount}
            onChange={(e) => set("amount", e.target.value)}
            placeholder="Other"
            inputMode="decimal"
            aria-label="Other amount in test ETH"
          />
        </div>
        {show("amount") ? (
          <span className="field-error">{errors.amount}</span>
        ) : tooLittle ? (
          <span className="field-error">
            You only have {formatEth(wallet.balance)} test ETH, and a tiny bit is needed for the network fee. Try a smaller
            amount.
          </span>
        ) : (
          <span className="field-help">
            In test ETH (free practice money).
            {wallet.balance !== null && wallet.onSepolia && <> You have {formatEth(wallet.balance)}.</>}
          </span>
        )}
      </div>

      <div className="field">
        <label htmlFor="message">Your note</label>
        <textarea
          id="message"
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          rows={3}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Thanks for the chai yesterday!"
        />
        {show("message") ? (
          <span className="field-error">{errors.message}</span>
        ) : (
          <span className="field-help">
            Everyone can read it, so keep it friendly and don't share anything private. {form.message.length}/
            {MAX_MESSAGE_LENGTH}
          </span>
        )}
      </div>

      <div className="field">
        <span className="label" id="mood-label">
          Pick a mood
        </span>
        <div className="moods" role="radiogroup" aria-labelledby="mood-label">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={form.keyword === m.id}
              className={`mood ${form.keyword === m.id ? "mood--on" : ""}`}
              onClick={() => set("keyword", m.id)}
            >
              <span aria-hidden="true">{m.emoji}</span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {ready && ok && form.to && (
        <p className="summary">
          You're sending <strong>{form.amount} test ETH</strong> to <strong>{shortAddress(form.to.trim())}</strong>. Your
          wallet will ask you to approve it.
        </p>
      )}

      <button type="submit" className="btn btn--primary btn--big" disabled={!ready || sender.busy}>
        {buttonLabel}
      </button>

      <Progress sender={sender} />
    </form>
  );
}
