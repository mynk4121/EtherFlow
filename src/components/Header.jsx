import { explorerAddress } from "../lib/config.js";
import { formatEth, shortAddress } from "../lib/format.js";
import Art from "./Art.jsx";

export default function Header({ wallet }) {
  const { hasWallet, account, onSepolia, balance, connecting, connect, switchNetwork } = wallet;

  return (
    <header className="header">
      <a className="brand" href="/">
        <img src="/logo.svg" alt="" width="34" height="34" />
        <span>EtherFlow</span>
      </a>

      <nav className="header-nav" aria-label="Main">
        <a href="#how">How it works</a>
        <a href="#faq">FAQ</a>
      </nav>

      <div className="header-wallet">
        {!hasWallet ? null : !account ? (
          <button type="button" className="btn btn--primary btn--small" onClick={connect} disabled={connecting}>
            {connecting ? "Check your wallet…" : "Connect wallet"}
          </button>
        ) : !onSepolia ? (
          <button type="button" className="btn btn--warn btn--small" onClick={switchNetwork}>
            Switch to practice network
          </button>
        ) : (
          <a className="wallet-chip" href={explorerAddress(account)} target="_blank" rel="noopener noreferrer" title={account}>
            <Art seed={account.toLowerCase()} className="avatar" />
            <span>
              <span className="wallet-chip-address">{shortAddress(account)}</span>
              {balance !== null && <span className="wallet-chip-balance">{formatEth(balance)} test ETH</span>}
            </span>
          </a>
        )}
      </div>
    </header>
  );
}
