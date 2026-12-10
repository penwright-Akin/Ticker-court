"use client";

import { useEffect } from "react";

/** Dismiss the Farcaster/Base App splash screen. No-op outside a Mini App host. */
export default function FarcasterReady() {
  useEffect(() => {
    (async () => {
      try {
        const { sdk } = await import("@farcaster/miniapp-sdk");
        await sdk.actions.ready();
      } catch {
        // Not inside a Mini App host (normal browser) — nothing to dismiss.
      }
    })();
  }, []);
  return null;
}
