// Everything here is public information: no API keys or secrets are needed.

// Paste your deployed contract address here after following docs/DEPLOY_CONTRACT.md.
// (A contract address is public, like a bank's IFSC code; it is not a secret.)
export const CONTRACT_ADDRESS = import.meta.env?.VITE_CONTRACT_ADDRESS || "0xe3B127F6126Dc30B9b0B3dCd440Cbec4aedbA271";

export const CHAIN = {
  id: 11155111,
  hexId: "0xaa36a7",
  name: "Sepolia",
  currency: { name: "Sepolia Ether", symbol: "ETH", decimals: 18 },
  explorer: "https://sepolia.etherscan.io",
  faucets: ["https://cloud.google.com/application/web3/faucet/ethereum/sepolia", "https://sepolia-faucet.pk910.de"],
};

// Free public RPC endpoints (no keys). Tried in order; the first one that answers is used.
export const PUBLIC_RPC_URLS = [
  "https://ethereum-sepolia-rpc.publicnode.com",
  "https://sepolia.drpc.org",
  "https://rpc.sepolia.org",
];

export const PAGE_SIZE = 12;

// The project creator's wallet: a ready-made recipient for first-time visitors.
export const CREATOR_ADDRESS = "0x60e12f4D52B58C6D1C0b6829B11179CE03b8Fa83";

// Friendly "moods" stored as the transfer keyword (short ASCII words keep gas low).
export const MOODS = [
  { id: "thanks", emoji: "🙏", label: "Thanks" },
  { id: "chai", emoji: "☕", label: "Chai" },
  { id: "food", emoji: "🍕", label: "Food" },
  { id: "party", emoji: "🎉", label: "Party" },
  { id: "love", emoji: "❤️", label: "Love" },
  { id: "birthday", emoji: "🎂", label: "Birthday" },
];
export const moodFor = (keyword) => MOODS.find((m) => m.id === keyword);
export { MAX_KEYWORD_LENGTH, MAX_MESSAGE_LENGTH } from "./limits.js";

export const explorerTx = (hash) => `${CHAIN.explorer}/tx/${hash}`;
export const explorerAddress = (address) => `${CHAIN.explorer}/address/${address}`;
