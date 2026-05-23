import { ref, type Ref } from 'vue';
import { ApiClientError } from '../lib/api';

export interface AsyncState<T> {
  data: Ref<T | null>;
  loading: Ref<boolean>;
  error: Ref<string>;
  execute: (...args: unknown[]) => Promise<void>;
}

/**
 * Wraps an async function with standardized loading/error/retry state.
 * Eliminates the repeated loading/error/catch boilerplate across views.
 *
 * Usage:
 *   const { data: profile, loading, error, execute: loadProfile } = useAsyncState(api.getProfile);
 *   onMounted(loadProfile);
 */
export function useAsyncState<T>(
  fn: (...args: unknown[]) => Promise<T>,
  options?: {
    immediate?: boolean;
    initialData?: T;
    onError?: (err: unknown) => void;
  },
): AsyncState<T> {
  const data = ref<T | null>(options?.initialData ?? null) as Ref<T | null>;
  const loading = ref(false);
  const error = ref('');

  const execute = async (...args: unknown[]) => {
    loading.value = true;
    error.value = '';
    try {
      const result = await fn(...args);
      data.value = result;
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        error.value = err.statusCode >= 500
          ? 'Service is temporarily unavailable. Please try again.'
          : (err.message || 'Something went wrong. Please try again.');
      } else if (err instanceof Error) {
        error.value = err.message || 'Something went wrong. Please try again.';
      } else {
        error.value = 'Something went wrong. Please try again.';
      }
      options?.onError?.(err);
    } finally {
      loading.value = false;
    }
  };

  return { data, loading, error, execute };
}
