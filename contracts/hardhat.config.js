require("@nomicfoundation/hardhat-toolbox");

// No networks or private keys here on purpose: tests run on Hardhat's local
// in-memory chain, and the contract is deployed with Remix + MetaMask
// (see docs/DEPLOY_CONTRACT.md), so no secret ever touches this repo.
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 } },
  },
};
