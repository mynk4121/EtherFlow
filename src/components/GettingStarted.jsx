import { useState } from "react";
import { CHAIN } from "../lib/config.js";
import { formatEth } from "../lib/format.js";

const isMobile = () => typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);

function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn--small"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          /* clipboard blocked: the address is shown on screen anyway */
        }
      }}
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}

/**
 * A checklist that walks a first-time visitor from "never heard of a wallet"
 * to "sent my first note", always showing exactly one next action.
 */
export default function GettingStarted({ wallet, hasSent }) {
  const hasFunds = wallet.balance !== null && wallet.balance > 0n;
  const dappLink = `https://metamask.app.link/dapp/${typeof window !== "undefined" ? window.location.host : ""}`;

  const steps = [
    {
      id: "wallet",
      title: "Get a wallet app",
      done: wallet.hasWallet,
      body: (
        <>
          <p>
            A wallet is a free app that holds digital money and lets you approve payments, like a UPI app for the
            internet. We recommend MetaMask.
          </p>
          <div className="step-actions">
            <a className="btn btn--primary" href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">
              Install MetaMask
            </a>
            {isMobile() && (
              <a className="btn" href={dappLink} target="_blank" rel="noopener noreferrer">
                Open in the MetaMask app
              </a>
            )}
          </div>
          <p className="tip">After installing, refresh this page.</p>
        </>
      ),
    },
    {
      id: "connect",
      title: "Connect your wallet",
      done: Boolean(wallet.account),
      body: (
        <>
          <p>This lets EtherFlow see your wallet address and ask you to approve payments. It can't move anything without your OK.</p>
          <div className="step-actions">
            <button type="button" className="btn btn--primary" onClick={wallet.connect} disabled={wallet.connecting}>
              {wallet.connecting ? "Check your wallet…" : "Connect wallet"}
            </button>
          </div>
        </>
      ),
    },
    {
      id: "network",
      title: "Switch to the practice network",
      done: wallet.onSepolia,
      body: (
        <>
          <p>
            EtherFlow runs on <strong>{CHAIN.name}</strong>, a practice network where money is free and has no real
            value. One click switches your wallet over.
          </p>
          <div className="step-actions">
            <button type="button" className="btn btn--primary" onClick={wallet.switchNetwork}>
              Switch to practice network
            </button>
          </div>
        </>
      ),
    },
    {
      id: "funds",
      title: "Get free practice money",
      done: hasFunds,
      body: (
        <>
          <p>
            Sending needs a little <strong>test ETH</strong>, free practice money. Copy your wallet address, paste it into
            a free “faucet” website, and it sends you some within a minute.
          </p>
          {wallet.account && (
            <p className="address-box">
              <code>{wallet.account}</code>
              <CopyButton text={wallet.account} label="Copy my address" />
            </p>
          )}
          <div className="step-actions">
            <a className="btn btn--primary" href={CHAIN.faucets[0]} target="_blank" rel="noopener noreferrer">
              Open the free faucet
            </a>
            <a className="btn" href={CHAIN.faucets[1]} target="_blank" rel="noopener noreferrer">
              Another faucet
            </a>
            <button type="button" className="btn" onClick={wallet.refreshBalance}>
              I've got it, check again
            </button>
          </div>
        </>
      ),
    },
    {
      id: "send",
      title: "Send your first note",
      done: hasSent,
      body: (
        <>
          <p>
            You're ready! Fill in the form below. You have{" "}
            <strong>{wallet.balance !== null ? formatEth(wallet.balance) : "some"} test ETH</strong>.
          </p>
          <div className="step-actions">
            <a className="btn btn--primary" href="#send">
              Go to the form ↓
            </a>
          </div>
        </>
      ),
    },
  ];

  const currentIndex = steps.findIndex((s) => !s.done);
  if (currentIndex === -1) {
    return (
      <div className="all-set" role="status">
        ✅ You're all set up. Send as many notes as you like!
      </div>
    );
  }

  return (
    <section className="card getting-started" aria-labelledby="gs-title">
      <div className="gs-head">
        <h2 id="gs-title">Get started in {steps.length} easy steps</h2>
        <span className="gs-count">
          {currentIndex} of {steps.length} done
        </span>
      </div>
      <div className="gs-bar" aria-hidden="true">
        <span style={{ width: `${(currentIndex / steps.length) * 100}%` }} />
      </div>
      <ol className="gs-steps">
        {steps.map((step, i) => {
          const state = step.done ? "done" : i === currentIndex ? "current" : "todo";
          return (
            <li key={step.id} className={`gs-step gs-step--${state}`} aria-current={state === "current" ? "step" : undefined}>
              <span className="gs-dot" aria-hidden="true">
                {step.done ? "✓" : i + 1}
              </span>
              <div className="gs-content">
                <h3>{step.title}</h3>
                {state === "current" && <div className="gs-body">{step.body}</div>}
              </div>
            </li>
          );
        })}
      </ol>
      {wallet.error && (
        <p className="alert alert--error" role="alert">
          {wallet.error}
        </p>
      )}
    </section>
  );
}
