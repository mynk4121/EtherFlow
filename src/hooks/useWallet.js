import { useCallback, useEffect, useState } from "react";
import { CHAIN } from "../lib/config.js";
import { getChainId, getConnectedAccounts, getInjected, requestAccounts, switchToSepolia } from "../lib/chain.js";
import { friendlyError } from "../lib/format.js";

/** Wallet connection state, kept in sync with account and network changes. No page reloads. */
export function useWallet() {
  const hasWallet = Boolean(getInjected());
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [balance, setBalance] = useState(null); // wei (bigint) on the current network

  const refreshBalance = useCallback(async (address) => {
    const eth = getInjected();
    if (!eth || !address) return setBalance(null);
    try {
      const hex = await eth.request({ method: "eth_getBalance", params: [address, "latest"] });
      setBalance(BigInt(hex));
    } catch {
      setBalance(null);
    }
  }, []);

  useEffect(() => {
    const eth = getInjected();
    if (!eth) return undefined;

    // Restore an existing connection silently (no pop-up).
    getConnectedAccounts().then((accounts) => setAccount(accounts[0] ?? null)).catch(() => {});
    getChainId().then(setChainId).catch(() => {});

    const onAccounts = (accounts) => setAccount(accounts[0] ?? null);
    const onChain = (hex) => setChainId(parseInt(hex, 16));
    eth.on?.("accountsChanged", onAccounts);
    eth.on?.("chainChanged", onChain);
    return () => {
      eth.removeListener?.("accountsChanged", onAccounts);
      eth.removeListener?.("chainChanged", onChain);
    };
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    setConnecting(true);
    try {
      const accounts = await requestAccounts();
      setAccount(accounts[0] ?? null);
      const id = await getChainId();
      setChainId(id);
      if (id !== CHAIN.id) await switchToSepolia();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setConnecting(false);
    }
  }, []);

  const switchNetwork = useCallback(async () => {
    setError(null);
    try {
      await switchToSepolia();
    } catch (e) {
      setError(friendlyError(e));
    }
  }, []);

  // Keep the balance fresh when the account or network changes.
  useEffect(() => {
    refreshBalance(account);
  }, [account, chainId, refreshBalance]);

  return {
    hasWallet,
    balance,
    refreshBalance: () => refreshBalance(account),
    account,
    chainId,
    onSepolia: chainId === CHAIN.id,
    connecting,
    error,
    connect,
    switchNetwork,
  };
}
