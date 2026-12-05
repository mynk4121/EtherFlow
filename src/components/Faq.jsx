import { CHAIN } from "../lib/config.js";

const QUESTIONS = [
  {
    q: "What is EtherFlow, in simple words?",
    a: "It's a way to send a small amount of digital money together with a note. Both are saved on a public record that anyone can check and nobody can change or delete.",
  },
  {
    q: "Is this real money?",
    a: `No. EtherFlow only works on ${CHAIN.name}, a practice network used for learning and testing. Its money (called test ETH) is free and can't be exchanged for real money. The site refuses to send on any real network.`,
  },
  {
    q: "What's a wallet?",
    a: "A free app, like MetaMask, that holds your digital money and asks for your approval before anything is sent. Think of it as a UPI app for the internet. Your wallet address is like a UPI ID: it's safe to share.",
  },
  {
    q: "What's the 'public record' (blockchain)?",
    a: "A shared ledger kept by thousands of computers around the world. Once something is written there, it stays forever and anyone can look it up. That's what makes your note and payment impossible to fake.",
  },
  {
    q: "Why do I need test ETH if it's free?",
    a: "Every entry on the public record needs a tiny fee paid to the computers that keep it running. On the practice network you pay that fee with free test ETH, which you get from a 'faucet' website.",
  },
  {
    q: "Is it safe?",
    a: "Nothing moves without you pressing Confirm in your wallet, and only practice money is involved. Never share your wallet's 12-word Secret Recovery Phrase with anyone, including any website. EtherFlow will never ask for it.",
  },
  {
    q: "Can I delete or edit a note?",
    a: "No. That's the point of the public record: nothing can be changed afterwards. So keep notes friendly and don't include personal information.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Questions? We've got answers</h2>
      <div className="faq-list">
        {QUESTIONS.map(({ q, a }) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
