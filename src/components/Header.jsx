import { CHAIN, explorerAddress } from "../lib/config.js";
import { shortAddress } from "../lib/format.js";

export default function Header({ wallet }) {
  const { hasWallet, account, onSepolia, connecting, connect, switchNetwork } = wallet;

  return (
    <header className="header">
      <a className="brand" href="/">
        <img src="/logo.svg" alt="" width="36" height="36" />
        <span>EtherFlow</span>
      </a>

      <div className="header-actions">
        <span className={`network ${account && !onSepolia ? "network--bad" : ""}`}>
          <span className="dot" aria-hidden="true" />
          {account && !onSepolia ? "Wrong network" : `${CHAIN.name} testnet`}
        </span>

        {!hasWallet ? null : !account ? (
          <button type="button" className="btn btn--primary" onClick={connect} disabled={connecting}>
            {connecting ? "Connecting…" : "Connect wallet"}
          </button>
        ) : !onSepolia ? (
          <button type="button" className="btn btn--warn" onClick={switchNetwork}>
            Switch to {CHAIN.name}
          </button>
        ) : (
          <a className="account" href={explorerAddress(account)} target="_blank" rel="noopener noreferrer">
            {shortAddress(account)}
          </a>
        )}
      </div>
    </header>
  );
}
