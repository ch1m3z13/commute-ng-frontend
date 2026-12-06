import { ref, readonly } from 'vue';

/**
 * Shared install-prompt state + helpers.
 *
 * Chrome/Edge/Android fire a `beforeinstallprompt` on the window once the PWA
 * is installable (valid manifest + icons + registered service worker over a
 * secure context). We capture that event so we can re-surface a custom "Install
 * App" banner whenever the user is ready, rather than relying on the browser's
 * passive auto-prompt. iOS Safari does not fire this event — it only supports a
 * manual "Add to Home Screen", surfaced here via `isIOS()`.
 */

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const canPrompt = ref(false);
const installed = ref(false);
const dismissed = ref(false);
let deferredEvent: BeforeInstallPromptEvent | null = null;

/** Attach browser install listeners. Call once from app bootstrap. */
export function initInstallPrompt(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    // Prevent the browser's default prompt so we control *when* it appears.
    e.preventDefault();
    deferredEvent = e as BeforeInstallPromptEvent;
    if (!dismissed.value) {
      canPrompt.value = true;
    }
  });

  window.addEventListener('appinstalled', () => {
    installed.value = true;
    canPrompt.value = false;
    dismissed.value = true;
  });
}

/** True on iOS Safari when the site is NOT already running as a home-screen app. */
export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return /iphone|ipad|ipod/i.test(nav.userAgent) && !nav.standalone;
}

export function useInstallPrompt() {
  /** Trigger the native install flow. Resolves once the user chooses. */
  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredEvent) return 'unavailable';
    const evt = deferredEvent;
    void evt.prompt();
    const choice = await evt.userChoice;
    deferredEvent = null;
    canPrompt.value = false;
    if (choice.outcome === 'accepted') {
      installed.value = true;
      dismissed.value = true;
    }
    return choice.outcome;
  };

  /** Hide the banner (still allows manual re-trigger from Account settings). */
  const dismiss = (): void => {
    dismissed.value = true;
    canPrompt.value = false;
  };

  return {
    /** Whether a native install prompt can currently be shown. */
    available: readonly(canPrompt),
    installed: readonly(installed),
    isIOS,
    install,
    dismiss,
  };
}

export default useInstallPrompt;
