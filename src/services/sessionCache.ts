/**
 * User-scoped session cache.
 *
 * Prevents cross-user session leakage: cached per-user values ("verification
 * status tier", "post-login recovery URL") are namespaced by the signed-in
 * user's UID. Without this, a second user logging in on the same browser would
 * inherit the previous user's cached verification tier (which drives the
 * offer-ride tier gate and onboarding) and their login recovery URL.
 *
 * Keys are stored as `commute_ng_vstatus:<uid>` / `sessionRecoveryUrl:<uid>`.
 * When no user is signed in (uid is null/undefined) the BARE key is used, so
 * untagged legacy entries — and unit tests that don't set a token — keep
 * working unchanged.
 */

export const CACHED_KEY_NAMES = ['commute_ng_vstatus', 'sessionRecoveryUrl'] as const;

export type CachedKeyName = (typeof CACHED_KEY_NAMES)[number];

function scopedKey(name: string, uid: string | null | undefined): string {
  return uid ? `${name}:${uid}` : name;
}

export const sessionCache = {
  /** Read a user-scoped value, or the bare key when uid is null. */
  get(name: CachedKeyName, uid: string | null | undefined): string | null {
    return sessionStorage.getItem(scopedKey(name, uid));
  },

  /** Write a user-scoped value, or the bare key when uid is null. */
  set(name: CachedKeyName, value: string, uid: string | null | undefined): void {
    sessionStorage.setItem(scopedKey(name, uid), value);
  },

  /** Remove a user-scoped value (or the bare key when uid is null). */
  remove(name: CachedKeyName, uid: string | null | undefined): void {
    sessionStorage.removeItem(scopedKey(name, uid));
  },

  /**
   * Purge a user's cached session state. Pass the UID to clear that user's
   * scoped keys, or null/undefined to clear the untagged (guest/legacy) keys.
   */
  clearUser(uid: string | null | undefined): void {
    for (const name of CACHED_KEY_NAMES) {
      sessionStorage.removeItem(scopedKey(name, uid));
    }
  },
};

export default sessionCache;
