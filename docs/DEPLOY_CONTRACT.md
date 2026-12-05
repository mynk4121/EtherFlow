# Deploy the contract with Remix (no private keys in files)

This takes about 10 minutes and costs nothing: it uses free test ETH on the **Sepolia** test network.
You sign the deployment in MetaMask, so no private key or RPC key is ever written into this repo.

## 1. Prepare MetaMask

1. Install [MetaMask](https://metamask.io/download/) and create a **new** account. Don't reuse a wallet whose private key has ever been in a file or on GitHub.
2. In MetaMask, open the network menu, turn on **Show test networks**, and select **Sepolia**.

## 2. Get free test ETH

Use a Sepolia faucet, for example:

- [Google Cloud Web3 faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) (sign in with Google)
- [pk910 PoW faucet](https://sepolia-faucet.pk910.de) (mines in your browser; no sign-in)

About **0.05 Sepolia ETH** is plenty for deploying and testing.

## 3. Compile in Remix

1. Open [remix.ethereum.org](https://remix.ethereum.org).
2. In the **File explorer**, create a file called `EtherFlow.sol` and paste in the contents of [`contracts/contracts/EtherFlow.sol`](../contracts/contracts/EtherFlow.sol).
3. Open the **Solidity compiler** tab, pick compiler **0.8.24**, and click **Compile EtherFlow.sol**.

## 4. Deploy

1. Open the **Deploy & run transactions** tab.
2. Set **Environment** to **Injected Provider - MetaMask**, and approve the connection in MetaMask.
3. Check that it says **Sepolia (11155111)** under the environment.
4. Choose the **EtherFlow** contract and click **Deploy**, then confirm in MetaMask.
5. When it's mined, copy the address under **Deployed Contracts**. It looks like `0x1234…abcd`.

## 5. Connect the website

Open [`src/lib/config.js`](../src/lib/config.js) and paste the address:

```js
export const CONTRACT_ADDRESS = import.meta.env?.VITE_CONTRACT_ADDRESS || "0xYourContractAddressHere";
```

Commit and push. Netlify redeploys automatically. A contract address is public information, not a secret.

(Alternatively, set `VITE_CONTRACT_ADDRESS` as an environment variable in Netlify and leave the file unchanged.)

## Optional: verify the source on Etherscan

Verification lets anyone read the contract's code on [sepolia.etherscan.io](https://sepolia.etherscan.io):
open your contract's page → **Contract** → **Verify and Publish** → *Solidity (Single file)*, compiler **v0.8.24**, license **MIT**, and paste the same source.
Use the same optimisation setting as in Remix (off by default).
