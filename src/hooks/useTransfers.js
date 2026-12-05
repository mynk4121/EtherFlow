import { useCallback, useEffect, useRef, useState } from "react";
import { fetchTransfers, isContractConfigured } from "../lib/chain.js";
import { PAGE_SIZE } from "../lib/config.js";
import { friendlyError } from "../lib/format.js";

const REFRESH_MS = 30_000;

/** Live feed of recent transfers, read from a public RPC. Works without a wallet. */
export function useTransfers() {
  const [state, setState] = useState({ status: "loading", transfers: [], total: 0, error: null });
  const [loadingMore, setLoadingMore] = useState(false);
  const shownRef = useRef(PAGE_SIZE);

  const refresh = useCallback(async () => {
    if (!isContractConfigured()) {
      setState({ status: "not-configured", transfers: [], total: 0, error: null });
      return;
    }
    try {
      const { total, transfers } = await fetchTransfers(0, shownRef.current);
      setState({ status: "ready", transfers, total, error: null });
    } catch (e) {
      setState((prev) => ({ ...prev, status: prev.transfers.length ? "ready" : "error", error: friendlyError(e) }));
    }
  }, []);

  const loadMore = useCallback(async () => {
    setLoadingMore(true);
    try {
      const { total, transfers } = await fetchTransfers(state.transfers.length, PAGE_SIZE);
      shownRef.current = state.transfers.length + transfers.length;
      setState((prev) => ({ ...prev, total, transfers: [...prev.transfers, ...transfers] }));
    } catch (e) {
      setState((prev) => ({ ...prev, error: friendlyError(e) }));
    } finally {
      setLoadingMore(false);
    }
  }, [state.transfers.length]);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  return { ...state, refresh, loadMore, loadingMore, hasMore: state.transfers.length < state.total };
}
