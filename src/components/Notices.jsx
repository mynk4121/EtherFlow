import { CHAIN } from "../lib/config.js";

const isMobile = () => typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);

export default function Notices({ wallet, configured }) {
  const notices = [];

  if (!configured) {
    notices.push(
      <div key="cfg" className="notice notice--warn">
        <strong>Contract not connected yet.</strong> Deploy it with Remix (see <code>docs/DEPLOY_CONTRACT.md</code>) and
        set its address in <code>src/lib/config.js</code>.
      </div>,
    );
  }

  if (!wallet.hasWallet) {
    const dappLink = `https://metamask.app.link/dapp/${typeof window !== "undefined" ? window.location.host : ""}`;
    notices.push(
      <div key="nowallet" className="notice">
        <strong>Just browsing?</strong> You can see live transfers below without a wallet. To send, install{" "}
        <a href="https://metamask.io/download/" target="_blank" rel="noopener noreferrer">
          MetaMask
        </a>
        {isMobile() && (
          <>
            {" "}
            or{" "}
            <a href={dappLink} target="_blank" rel="noopener noreferrer">
              open this page in the MetaMask app
            </a>
          </>
        )}
        .
      </div>,
    );
  } else if (wallet.account && !wallet.onSepolia) {
    notices.push(
      <div key="network" className="notice notice--warn">
        <span>
          <strong>Your wallet is on another network.</strong> EtherFlow only uses the free {CHAIN.name} test network,
          so no real money is ever at risk.
        </span>
        <button type="button" className="btn btn--warn" onClick={wallet.switchNetwork}>
          Switch to {CHAIN.name}
        </button>
      </div>,
    );
  }

  if (wallet.error) {
    notices.push(
      <div key="err" className="notice notice--error" role="alert">
        {wallet.error}
      </div>,
    );
  }

  return notices.length ? <div className="notices">{notices}</div> : null;
}
