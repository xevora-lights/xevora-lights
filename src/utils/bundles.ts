/**
 * Extra cost of each G-Flash bundle on top of the product's own price.
 * Shared by the product page (display) and checkout (charging) so the two cannot drift apart.
 * Kept free of server imports so client components can use it.
 */
export const BUNDLE_ADDONS: Record<string, number> = {
  "Solo Creator Kit": 0,
  "Pro Master Kit": 1999,
  "Cinema Duo Kit": 6999,
};
