import { getCachedEntry, setCachedEntry } from './requestCache.js';

const inFlightRequests = new Map();

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', retryable = false, endpoint = '' } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
    this.endpoint = endpoint;
  }
}

function isRetryableStatus(status) {
  return status === 429 || status === 502 || status === 503 || status === 504;
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true }
    );
  });
}

export function buildUrl(baseUrl, params = {}) {
  const url = new URL(baseUrl);
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      if (value.length > 0) searchParams.set(key, value.join(','));
    } else {
      searchParams.set(key, String(value));
    }
  });
  url.search = searchParams.toString();
  return url.toString();
}

/**
 * Resilient HTTP JSON client with:
 * - URLSearchParams serialization
 * - Request deduplication across simultaneous callers
 * - Memory + IndexedDB TTL cache with offline stale fallback
 * - AbortController timeout + caller signal support
 * - Exponential backoff for transient failures (429/5xx/network)
 */
export async function fetchWithResilience(
  baseUrl,
  params = {},
  {
    signal,
    cacheKey,
    ttlMs = 10 * 60 * 1000,
    maxRetries = 2,
    timeoutMs = 12000,
    validator,
    allowStaleOnError = true,
    forceRefresh = false,
    headers = {},
  } = {}
) {
  const url = buildUrl(baseUrl, params);
  const resolvedCacheKey = cacheKey || url;

  // Check fresh cache first (skip when forceRefresh is requested for live updates)
  const cached = await getCachedEntry(resolvedCacheKey);
  if (!forceRefresh && cached && !cached.expired) {
    return {
      data: cached.data,
      meta: {
        fromCache: true,
        isStale: false,
        fetchedAt: new Date(cached.storedAt).toISOString(),
      },
    };
  }

  // Deduplicate simultaneous identical in-flight network requests
  if (inFlightRequests.has(resolvedCacheKey)) {
    return inFlightRequests.get(resolvedCacheKey);
  }

  const execute = async () => {
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      const onExternalAbort = () => controller.abort();
      signal?.addEventListener('abort', onExternalAbort, { once: true });

      try {
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            ...headers,
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        signal?.removeEventListener('abort', onExternalAbort);

        const isOfflineHeader = response.headers.get('X-Weatherly-Cache') === 'offline-stale';

        if (!response.ok) {
          const retryable = isRetryableStatus(response.status);
          let errMessage = `Request failed (${response.status})`;
          try {
            const errJson = await response.json();
            if (errJson?.reason) errMessage = errJson.reason;
          } catch {
            // keep generic message
          }
          const apiErr = new ApiError(errMessage, {
            status: response.status,
            code: response.status === 429 ? 'RATE_LIMITED' : 'HTTP_ERROR',
            retryable,
            endpoint: baseUrl,
          });

          if (retryable && attempt < maxRetries) {
            const retryAfterSec = Number(response.headers.get('Retry-After'));
            const delayMs = Number.isFinite(retryAfterSec) && retryAfterSec > 0
              ? Math.min(retryAfterSec * 1000, 8000)
              : 450 * 2 ** attempt;
            await sleep(delayMs, signal);
            continue;
          }
          throw apiErr;
        }

        const rawJson = await response.json();
        const validated = validator ? validator(rawJson) : rawJson;

        if (!isOfflineHeader) {
          await setCachedEntry(resolvedCacheKey, validated, ttlMs);
        }

        return {
          data: validated,
          meta: {
            fromCache: isOfflineHeader,
            isStale: isOfflineHeader,
            fetchedAt: new Date().toISOString(),
          },
        };
      } catch (err) {
        clearTimeout(timeoutId);
        signal?.removeEventListener('abort', onExternalAbort);

        if (err?.name === 'AbortError' && signal?.aborted) {
          throw err;
        }

        lastError = err instanceof ApiError
          ? err
          : new ApiError(err?.message || 'Network request failed', {
              status: 0,
              code: err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
              retryable: true,
              endpoint: baseUrl,
            });

        if (lastError.retryable && attempt < maxRetries) {
          await sleep(450 * 2 ** attempt, signal);
          continue;
        }
        break;
      }
    }

    // Graceful stale cache fallback on API/network failure
    if (allowStaleOnError && cached?.data) {
      return {
        data: cached.data,
        meta: {
          fromCache: true,
          isStale: true,
          fetchedAt: new Date(cached.storedAt).toISOString(),
          fallbackReason: lastError?.message || 'Network unavailable',
        },
      };
    }

    throw lastError;
  };

  const promise = execute().finally(() => {
    inFlightRequests.delete(resolvedCacheKey);
  });

  inFlightRequests.set(resolvedCacheKey, promise);
  return promise;
}
