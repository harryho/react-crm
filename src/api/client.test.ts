import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchUsers } from './client';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function iisBypassResponse(): Response {
  // What IIS actually returns when a request bypasses the service worker
  // and hits the server directly: a real 404, non-JSON content-type.
  return new Response('<html>404</html>', {
    status: 404,
    headers: { 'content-type': 'text/html' },
  });
}

describe('fetchWithMswRetry (via fetchUsers)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('retries and recovers when the first request bypasses MSW (IIS 404)', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(iisBypassResponse())
      .mockResolvedValueOnce(jsonResponse([{ userId: 1, firstName: 'Test' }]));
    vi.stubGlobal('fetch', fetchMock);

    const resultPromise = fetchUsers();
    // Let the first retry's setTimeout fire without waiting on real wall-clock time.
    await vi.advanceTimersByTimeAsync(150);

    await expect(resultPromise).resolves.toEqual([{ userId: 1, firstName: 'Test' }]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('gives up with a clear error after exhausting all retries', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn().mockResolvedValue(iisBypassResponse());
    vi.stubGlobal('fetch', fetchMock);

    const resultPromise = fetchUsers();
    resultPromise.catch(() => {}); // swallow before assertions run below
    await vi.advanceTimersByTimeAsync(150 + 300 + 600);

    await expect(resultPromise).rejects.toThrow(/MSW is the only backend/);
    expect(fetchMock).toHaveBeenCalledTimes(4); // initial attempt + 3 retries
  });

  it('does not retry a legitimate MSW-provided error (real JSON 404)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ message: 'not found' }, 404));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchUsers()).rejects.toThrow(/failed with status 404/);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
