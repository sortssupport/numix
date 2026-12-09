type AdSlotName = "top" | "sidebar" | "below";

const slotVariables: Record<AdSlotName, string | undefined> = {
  top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_TOP,
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR,
  below: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BELOW,
};

export function AdSlot({ slot }: { slot: AdSlotName }) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const slotId = slotVariables[slot];
  if (!clientId || !slotId) return null;

  return (
    <aside className={`ad-slot ad-slot-${slot}`} aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
      <script
        dangerouslySetInnerHTML={{
          __html: "(adsbygoogle = window.adsbygoogle || []).push({});",
        }}
      />
    </aside>
  );
}
