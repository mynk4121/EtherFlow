# EtherFlow 💸

**Send test ETH to anyone with a short message. The payment and its on-chain record happen in one transaction, so the record can't be faked.**

React + ethers v6 frontend on Netlify, a Solidity smart contract on the Sepolia test network, and **no API keys anywhere**.

[![Tests](https://github.com/mynk4121/EtherFlow/actions/workflows/test.yml/badge.svg)](https://github.com/mynk4121/EtherFlow/actions/workflows/test.yml)

[![Live demo](https://img.shields.io/badge/live%20demo-etherflow--mynk.netlify.app-00C7B7?logo=netlify&logoColor=white)](https://etherflow-mynk.netlify.app)

### 🔗 Live demo: [etherflow-mynk.netlify.app](https://etherflow-mynk.netlify.app)

<p align="center">
  <a href="https://etherflow-mynk.netlify.app">
    <img src="docs/demo.gif" alt="EtherFlow demo: writing a thank-you note, choosing an amount and a mood, approving it, and seeing it appear in the live feed" width="900" />
  </a>
</p>
<p align="center"><sub>Demo animation with sample data. Open the live site and connect MetaMask to send a real note on the Sepolia test network.</sub></p>

📜 **Contract on Sepolia:** [`0xe3B127F6126Dc30B9b0B3dCd440Cbec4aedbA271`](https://sepolia.etherscan.io/address/0xe3B127F6126Dc30B9b0B3dCd440Cbec4aedbA271)

---

## Features

- **One-click transfers:** a single MetaMask confirmation sends the ETH **and** records it with your message.
- **Honest records:** the contract records the amount actually sent (`msg.value`), not a number typed by the user.
- **Live public feed:** recent transfers load through free public RPC endpoints, so visitors without a wallet can still browse.
- **Safe by default:** the app detects the wallet's network and only works on the Sepolia testnet, so real ETH can never be sent by mistake.
- **Clear progress and errors:** *Confirm in wallet → Waiting for the network → Confirmed*, with an Etherscan link and plain-language error messages.
- **Generated artwork:** every transfer gets unique art generated from its keyword, with no external image API.
- **Responsive and accessible:** works on mobile, including opening the page in the MetaMask app.

## How it works

```mermaid
flowchart LR
    V[Visitor's browser<br/>React + ethers v6] -->|read: getLatest, transferCount| R[Free public<br/>Sepolia RPC]
    V -->|write: sendEth + ETH| W[MetaMask]
    W --> C[EtherFlow contract<br/>Sepolia]
    R --> C
    C -->|forwards ETH| B[Recipient]
    N[Netlify] -.serves static site.- V
```

There's no backend server: Netlify serves static files, reads go through public RPC endpoints, and every write is signed by the visitor's own wallet.

## Smart contract

[`contracts/contracts/EtherFlow.sol`](contracts/contracts/EtherFlow.sol)

| Function | What it does |
| --- | --- |
| `sendEth(to, message, keyword)` *payable* | Forwards `msg.value` to `to` and records the transfer. Reverts the whole thing if the payment fails |
| `getLatest(offset, limit)` | Recent transfers, newest first, paginated (max 50 per page) |
| `transferCount()` | Total number of transfers |

Design decisions:
- **Atomic payment and record:** the old version sent ETH and recorded it in two separate transactions, so a cancelled second step left a payment with no record.
- **Checks-effects-interactions:** state is updated before ETH is sent, and failures revert with custom errors (`ZeroAmount`, `InvalidRecipient`, `MessageTooLong`, `KeywordTooLong`, `PaymentFailed`).
- **Bounded inputs and paginated reads**, so storage and response sizes stay predictable.

## Testing

| Suite | Runs with | Covers |
| --- | --- | --- |
| Contract | Hardhat (`contracts/test`) | Transfers, balances, events, every revert case, pagination, ABI kept in sync with the frontend |
| Frontend | `node:test` (`tests/`) | Address and amount validation, ETH formatting, error messages, artwork generation |

Both run in GitHub Actions on every push, together with a production build.

```bash
npm test                        # frontend unit tests
cd contracts && npm install && npx hardhat test   # contract tests
```

## Run locally

```bash
git clone https://github.com/mynk4121/EtherFlow.git
cd EtherFlow
npm install
npm run dev
```

## Deploy

1. **Contract:** deploy once with Remix and MetaMask, following the step-by-step guide in [`docs/DEPLOY_CONTRACT.md`](docs/DEPLOY_CONTRACT.md). No private keys in files. Then paste the address into [`src/lib/config.js`](src/lib/config.js).
2. **Website:** in Netlify, import this repository and click Deploy. `netlify.toml` sets everything, and there are no environment variables to add.

## Project structure

```
├── contracts/              # Hardhat project: EtherFlow.sol + tests
├── docs/DEPLOY_CONTRACT.md # Remix deployment guide
├── src/
│   ├── components/         # Header, Notices, SendForm, Feed, Art
│   ├── hooks/              # useWallet, useTransfers, useSend
│   └── lib/                # chain access, ABI, config, validation, artwork
├── tests/                  # frontend unit tests
└── netlify.toml
```

## Tech stack

Solidity 0.8.24 · Hardhat · React 18 · Vite · ethers v6 · MetaMask (EIP-1193) · Netlify · GitHub Actions

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, adding a mood in 1 line and how contract
changes work, and the [good first issues](https://github.com/mynk4121/EtherFlow/labels/good%20first%20issue) to get started.

## License

[MIT](LICENSE)

---

<p align="center"><strong>If EtherFlow helped you understand Ethereum, a ⭐ helps others find it.</strong></p>
