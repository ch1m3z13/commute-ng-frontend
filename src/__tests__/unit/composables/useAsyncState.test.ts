import { describe, it, expect, vi } from 'vitest';
import { useAsyncState } from '../../../composables/useAsyncState';
import { ApiClientError } from '../../../lib/api';

describe('useAsyncState', () => {
  it('starts with data=null, loading=false, error=""', () => {
    const { data, loading, error } = useAsyncState(async () => 'test');
    expect(data.value).toBeNull();
    expect(loading.value).toBe(false);
    expect(error.value).toBe('');
  });

  it('sets loading=true during execution', async () => {
    let resolveFn: (v: string) => void;
    const { loading, execute } = useAsyncState(() => new Promise(r => { resolveFn = r; }));
    const p = execute();
    expect(loading.value).toBe(true);
    resolveFn!('done');
    await p;
    expect(loading.value).toBe(false);
  });

  it('sets data on success', async () => {
    const { data, execute } = useAsyncState(async () => 'hello');
    await execute();
    expect(data.value).toBe('hello');
  });

  it('sets error message on failure', async () => {
    const { error, execute } = useAsyncState(async () => { throw new Error('fail'); });
    await execute();
    expect(error.value).toBe('fail');
  });

  it('sets user-friendly message for 5xx errors', async () => {
    const { error, execute } = useAsyncState(async () => {
      throw new ApiClientError(500, 'Server error');
    });
    await execute();
    expect(error.value).toBe('Service is temporarily unavailable. Please try again.');
  });

  it('resets error on new execution', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce('ok');
    const { error, execute } = useAsyncState(fn);
    await execute();
    expect(error.value).toBe('fail');
    await execute();
    expect(error.value).toBe('');
  });

  it('calls onError callback', async () => {
    const onError = vi.fn();
    const { execute } = useAsyncState(async () => { throw new Error('fail'); }, { onError });
    await execute();
    expect(onError).toHaveBeenCalled();
  });
});
