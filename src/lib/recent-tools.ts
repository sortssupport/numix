let recentSlugs: string[] = [];
const listeners = new Set<() => void>();

export function subscribeToRecentTools(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function markToolUsed(slug: string) {
  recentSlugs = [slug, ...recentSlugs.filter((item) => item !== slug)].slice(0, 5);
  listeners.forEach((listener) => listener());
}

export function getRecentSlugs() {
  return recentSlugs;
}
