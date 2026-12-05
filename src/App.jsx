import Feed from "./components/Feed.jsx";
import Header from "./components/Header.jsx";
import Notices from "./components/Notices.jsx";
import SendForm from "./components/SendForm.jsx";
import { useSend } from "./hooks/useSend.js";
import { useTransfers } from "./hooks/useTransfers.js";
import { useWallet } from "./hooks/useWallet.js";
import { isContractConfigured } from "./lib/chain.js";
import { CHAIN } from "./lib/config.js";

export default function App() {
  const wallet = useWallet();
  const feed = useTransfers();
  const sender = useSend({ onSuccess: feed.refresh });
  const configured = isContractConfigured();

  return (
    <div className="page">
      <Header wallet={wallet} />

      <section className="hero">
        <h1>
          Send ETH with a message, <span>recorded on-chain.</span>
        </h1>
        <p>
          Every transfer is paid and logged in a single transaction, so the record can't be faked. Runs on the free{" "}
          {CHAIN.name} test network: no real money, no sign-up.
        </p>
      </section>

      <Notices wallet={wallet} configured={configured} />

      <main className="layout">
        <SendForm wallet={wallet} sender={sender} configured={configured} />
        <Feed feed={feed} account={wallet.account} />
      </main>

      <footer className="footer">
        <span>
          Need test ETH? Try a{" "}
          <a href={CHAIN.faucets[0]} target="_blank" rel="noopener noreferrer">
            Sepolia faucet
          </a>
          .
        </span>
        <span>
          Built by{" "}
          <a href="https://github.com/mynk4121" target="_blank" rel="noopener noreferrer">
            mynk4121
          </a>{" "}
          ·{" "}
          <a href="https://github.com/mynk4121/EtherFlow" target="_blank" rel="noopener noreferrer">
            Source
          </a>
        </span>
      </footer>
    </div>
  );
}
