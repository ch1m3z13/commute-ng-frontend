import { ref, Ref } from 'vue';
import { authService } from './authService';

export type SessionEvent = 'expired' | 'invalid' | 'unauthorized';

interface SessionState {
  status: 'active' | 'expiring' | 'expired';
  returnUrl?: string;
}

class SessionManager {
  private state: Ref<SessionState> = ref({ status: 'active' });
  private eventListeners: Map<SessionEvent, Set<() => void>> = new Map();

  constructor() {
    this.eventListeners.set('expired', new Set());
    this.eventListeners.set('invalid', new Set());
    this.eventListeners.set('unauthorized', new Set());
  }

  /**
   * Emit a session event to all listeners
   */
  private emit(event: SessionEvent): void {
    this.eventListeners.get(event)?.forEach(listener => listener());
  }

  /**
   * Register a listener for session events
   */
  on(event: SessionEvent, callback: () => void): () => void {
    this.eventListeners.get(event)?.add(callback);
    // Return unsubscribe function
    return () => {
      this.eventListeners.get(event)?.delete(callback);
    };
  }

  /**
   * Handle session expiry (token expired naturally or invalidated)
   */
  handleExpiry(returnUrl?: string): void {
    this.state.value = { status: 'expired', returnUrl };
    authService.signOut();
    this.emit('expired');
    window.location.href = '/login';
  }

  /**
   * Handle invalid token (malformed, corrupt)
   */
  handleInvalidToken(returnUrl?: string): void {
    this.state.value = { status: 'expired', returnUrl };
    authService.signOut();
    this.emit('invalid');
    window.location.href = '/login';
  }

  /**
   * Handle unauthorized access (intentional 401, not session issue)
   */
  handleUnauthorized(returnUrl?: string): void {
    this.state.value = { status: 'expired', returnUrl };
    authService.signOut();
    this.emit('unauthorized');
    window.location.href = '/login';
  }

  /**
   * Get current session state
   */
  getState(): SessionState {
    return this.state.value;
  }

  /**
   * Clear session state after user has been informed
   */
  clear(): void {
    this.state.value = { status: 'active' };
  }
}

export const sessionManager = new SessionManager();
