import { useCallback, useState } from "react";
import { sendTransfer } from "../lib/chain.js";
import { friendlyError } from "../lib/format.js";

/**
 * Sending flow with clear steps:
 * idle → wallet (confirm in MetaMask) → pending (mining, has hash) → done | error
 */
export function useSend({ onSuccess } = {}) {
  const [state, setState] = useState({ step: "idle", hash: null, error: null });

  const send = useCallback(
    async (transfer) => {
      setState({ step: "wallet", hash: null, error: null });
      try {
        const { hash } = await sendTransfer(transfer, (step, txHash) =>
          setState((prev) => ({ ...prev, step, hash: txHash ?? prev.hash })),
        );
        setState({ step: "done", hash, error: null });
        onSuccess?.();
        return true;
      } catch (e) {
        setState((prev) => ({ step: "error", hash: prev.hash, error: friendlyError(e) }));
        return false;
      }
    },
    [onSuccess],
  );

  const reset = useCallback(() => setState({ step: "idle", hash: null, error: null }), []);

  return { ...state, busy: state.step === "wallet" || state.step === "pending", send, reset };
}
