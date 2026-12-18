/**
 * Browser-event contract between islands. Every island is its own React root,
 * so they can't share context or a store; they agree on these events instead.
 * Legacy (non-React) scripts can listen to the same events.
 */

/** detail: { productPath: string, isFavorite: boolean } */
export const FAVORITE_CHANGED = "islands:favorite-changed";

export const emit = (name, detail) =>
  document.dispatchEvent(new CustomEvent(name, { detail }));
