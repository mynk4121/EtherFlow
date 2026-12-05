import Faq from "./components/Faq.jsx";
import Feed from "./components/Feed.jsx";
import GettingStarted from "./components/GettingStarted.jsx";
import Header from "./components/Header.jsx";
import SendForm from "./components/SendForm.jsx";
import { useSend } from "./hooks/useSend.js";
import { useTransfers } from "./hooks/useTransfers.js";
import { useWallet } from "./hooks/useWallet.js";

const HOW = [
  { emoji: "👛", title: "Connect a wallet", text: "A free app that holds your digital money." },
  { emoji: "💌", title: "Write a note", text: "Add a little practice money and a message." },
  { emoji: "📜", title: "It's on the record", text: "Saved publicly, forever. Nobody can fake or change it." },
];

export default function App() {
  const wallet = useWallet();
  const feed = useTransfers();
  const sender = useSend({ onSuccess: feed.refresh });
  const me = wallet.account?.toLowerCase();
  const hasSent = Boolean(me && feed.transfers.some((t) => t.from.toLowerCase() === me));

  return (
    <div className="page">
      <Header wallet={wallet} />

      <section className="hero">
        <p className="hero-badge">🧪 Practice mode: no real money involved</p>
        <h1>Send a thank-you note with a little digital money</h1>
        <p className="hero-text">
          Your note and payment are saved together on a public record that anyone can check and nobody can change. It's
          a hands-on way to try out how blockchain payments work, completely free.
        </p>
      </section>

      <section id="how" className="how" aria-label="How it works">
        {HOW.map((step, i) => (
          <div key={step.title} className="how-step">
            <span className="how-emoji" aria-hidden="true">
              {step.emoji}
            </span>
            <div>
              <h3>
                {i + 1}. {step.title}
              </h3>
              <p>{step.text}</p>
            </div>
          </div>
        ))}
      </section>

      <GettingStarted wallet={wallet} hasSent={hasSent} />

      <main className="layout">
        <SendForm wallet={wallet} sender={sender} />
        <Feed feed={feed} account={wallet.account} />
      </main>

      <Faq />

      <footer className="footer">
        <span>Made by <a href="https://github.com/mynk4121" target="_blank" rel="noopener noreferrer">mynk4121</a></span>
        <span>
          <a href="https://github.com/mynk4121/EtherFlow" target="_blank" rel="noopener noreferrer">
            Source code
          </a>{" "}
          ·{" "}
          <a
            href="https://sepolia.etherscan.io/address/0xe3B127F6126Dc30B9b0B3dCd440Cbec4aedbA271"
            target="_blank"
            rel="noopener noreferrer"
          >
            Smart contract
          </a>
        </span>
      </footer>
    </div>
  );
}
