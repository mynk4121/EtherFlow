// Human-readable ABI for the EtherFlow contract (ethers v6 format).
// contracts/test/EtherFlow.test.js checks this stays in sync with the compiled contract.
export const ETHERFLOW_ABI = [
  "function sendEth(address to, string message, string keyword) payable returns (uint256 id)",
  "function transferCount() view returns (uint256)",
  "function getLatest(uint256 offset, uint256 limit) view returns (tuple(address from, address to, uint256 amount, uint64 timestamp, string message, string keyword)[] page)",
  "event TransferSent(uint256 indexed id, address indexed from, address indexed to, uint256 amount, string message, string keyword, uint64 timestamp)",
  "error InvalidRecipient()",
  "error ZeroAmount()",
  "error MessageTooLong()",
  "error KeywordTooLong()",
  "error PaymentFailed()",
];
