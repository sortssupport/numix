"use client";

import { useEffect, useRef } from "react";

type AdSlotName = "top" | "sidebar" | "below";

const slotVariables: Record<AdSlotName, string | undefined> = {
  top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP,
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR,
  below: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BELOW,
};

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

export function AdSlot({ slot }: { slot: AdSlotName }) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const slotId = slotVariables[slot];
  const adRef = useRef<HTMLModElement>(null);

  // Request an ad each time this slot mounts. An inline <script> would only run
  // on the first full page load, leaving slots empty after client-side navigation.
  useEffect(() => {
    if (!clientId || !slotId || !adRef.current || adRef.current.dataset.adsbygoogleStatus) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers and AdSense load errors must not break the page.
    }
  }, [clientId, slotId]);

  if (!clientId || !slotId) return null;

  return (
    <aside className={`ad-slot ad-slot-${slot}`} aria-label="Advertisement">
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
