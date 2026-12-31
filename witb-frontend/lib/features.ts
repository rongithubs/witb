/**
 * Accounts (sign-in, favorites, My Bag and the profile page) are hidden until
 * they're ready. Set NEXT_PUBLIC_ENABLE_ACCOUNTS=true in .env.local and restart
 * the dev server, or rebuild, to bring them back. Nothing is removed.
 */
export function accountsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_ACCOUNTS === "true";
}
