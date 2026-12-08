/**
 * In-memory hand-off between section links (e.g. "/#converters") and the page that owns the
 * sections. A request is delivered immediately if the page is mounted, otherwise it is kept
 * until the page mounts — so it does not depend on when the router updates the URL.
 */
type SectionListener = (sectionId: string) => void;

let pendingSection: string | null = null;
const listeners = new Set<SectionListener>();

export function requestSection(sectionId: string) {
  if (listeners.size === 0) {
    pendingSection = sectionId;
    return;
  }
  listeners.forEach((listener) => listener(sectionId));
}

export function subscribeToSections(listener: SectionListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Returns and clears a request made before the section page mounted. */
export function takePendingSection() {
  const sectionId = pendingSection;
  pendingSection = null;
  return sectionId;
}
