# Contributing to EtherFlow

Thanks for helping! Look for issues labelled
[**good first issue**](https://github.com/mynk4121/EtherFlow/labels/good%20first%20issue) to get started.

## Set up

```bash
git clone https://github.com/<your-username>/EtherFlow.git
cd EtherFlow
npm install
npm test          # frontend unit tests
npm run dev       # website at http://localhost:5173

cd contracts
npm install
npx hardhat test  # smart contract tests
```

The website reads the live contract on the Sepolia test network through free public RPCs, so it works locally with
no keys. To send notes you need MetaMask on Sepolia with free test ETH from a faucet.

## Add a mood in 1 line

Moods are listed in `MOODS` in [`src/lib/config.js`](src/lib/config.js):

```js
{ id: "coffee", emoji: "☕", label: "Coffee" },
```

Keep the `id` short, lower-case and in plain letters: it's stored on-chain with each note (the contract allows up to 32
bytes), and short ids keep the gas cost low.

## Changing the smart contract

The contract is in [`contracts/contracts/EtherFlow.sol`](contracts/contracts/EtherFlow.sol), with tests in
[`contracts/test`](contracts/test). Please keep in mind:

- The live site uses a contract that is **already deployed** on Sepolia. A contract change only goes live after a new
  deployment, following [`docs/DEPLOY_CONTRACT.md`](docs/DEPLOY_CONTRACT.md), and an update to the address in
  `src/lib/config.js`.
- The website's ABI in [`src/lib/abi.js`](src/lib/abi.js) must match the contract. A contract test checks this.
- Every new behaviour or error needs a test.

## Safety rules

- **Never commit a private key, seed phrase or `.env` file.** Deploy with Remix and MetaMask instead.
- EtherFlow is testnet-only on purpose. Don't add support for networks where real money moves.

## Pull requests

- Keep each pull request focused on one change.
- Make sure `npm test` and the contract tests pass; GitHub Actions runs both, plus a production build.
- Use plain, friendly wording in the UI: EtherFlow is designed for people new to Ethereum.

## Ideas

Dark mode, more moods, receipt links and copy-address buttons are open issues. New ideas are welcome: open an issue
first so we can agree on the approach.
