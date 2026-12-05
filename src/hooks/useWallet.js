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

  return {
    hasWallet,
    account,
    chainId,
    onSepolia: chainId === CHAIN.id,
    connecting,
    error,
    connect,
    switchNetwork,
  };
}
