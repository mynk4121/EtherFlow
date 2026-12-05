// Blockchain access: read through free public RPCs (no wallet needed), write through the user's wallet.
import { BrowserProvider, Contract, JsonRpcProvider, Network } from "ethers";
import { ETHERFLOW_ABI } from "./abi.js";
import { CHAIN, CONTRACT_ADDRESS, PUBLIC_RPC_URLS } from "./config.js";

const sepolia = Network.from(CHAIN.id);
let readProviderPromise = null;

/** First public RPC that answers. Cached for the session. */
export function getReadProvider() {
  if (!readProviderPromise) {
    readProviderPromise = (async () => {
      for (const url of PUBLIC_RPC_URLS) {
        const provider = new JsonRpcProvider(url, sepolia, { staticNetwork: sepolia });
        try {
          await Promise.race([
            provider.getBlockNumber(),
            new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 6000)),
          ]);
          return provider;
        } catch {
          provider.destroy();
        }
      }
      readProviderPromise = null; // let the next call try again
      throw Object.assign(new Error("No Sepolia RPC reachable"), { code: "NETWORK_ERROR" });
    })();
  }
  return readProviderPromise;
}

export const isContractConfigured = () => /^0x[0-9a-fA-F]{40}$/.test(CONTRACT_ADDRESS);

export async function getReadContract() {
  return new Contract(CONTRACT_ADDRESS, ETHERFLOW_ABI, await getReadProvider());
}

export function normalizeTransfer(t) {
  return {
    from: t.from,
    to: t.to,
    amount: BigInt(t.amount),
    timestamp: Number(t.timestamp),
    message: t.message,
    keyword: t.keyword,
  };
}

export async function fetchTransfers(offset, limit) {
  const contract = await getReadContract();
  const [total, page] = await Promise.all([contract.transferCount(), contract.getLatest(offset, limit)]);
  return { total: Number(total), transfers: page.map(normalizeTransfer) };
}

// ----- Wallet (MetaMask or any EIP-1193 browser wallet) -----

export const getInjected = () => (typeof window !== "undefined" ? window.ethereum : undefined);

export async function requestAccounts() {
  const eth = getInjected();
  return eth.request({ method: "eth_requestAccounts" });
}

export async function getConnectedAccounts() {
  const eth = getInjected();
  if (!eth) return [];
  return eth.request({ method: "eth_accounts" });
}

export async function getChainId() {
  const eth = getInjected();
  if (!eth) return null;
  return parseInt(await eth.request({ method: "eth_chainId" }), 16);
}

/** Ask the wallet to switch to Sepolia, adding the network first if the wallet doesn't know it. */
export async function switchToSepolia() {
  const eth = getInjected();
  try {
    await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN.hexId }] });
  } catch (error) {
    if (error?.code !== 4902) throw error;
    await eth.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: CHAIN.hexId,
          chainName: CHAIN.name,
          nativeCurrency: CHAIN.currency,
          rpcUrls: PUBLIC_RPC_URLS,
          blockExplorerUrls: [CHAIN.explorer],
        },
      ],
    });
  }
}

/**
 * Send ETH through the contract. Calls onStep("wallet" | "pending", hash?) as it progresses.
 * Resolves with the transaction receipt.
 */
export async function sendTransfer({ to, wei, message, keyword }, onStep = () => {}) {
  const provider = new BrowserProvider(getInjected());
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== CHAIN.id) {
    throw Object.assign(new Error("Wrong network"), { code: "WRONG_NETWORK" });
  }
  const signer = await provider.getSigner();
  const contract = new Contract(CONTRACT_ADDRESS, ETHERFLOW_ABI, signer);

  onStep("wallet");
  const tx = await contract.sendEth(to, message, keyword, { value: wei });
  onStep("pending", tx.hash);
  const receipt = await tx.wait();
  if (!receipt || receipt.status !== 1) throw new Error("Transaction failed on-chain");
  return { hash: tx.hash, receipt };
}
