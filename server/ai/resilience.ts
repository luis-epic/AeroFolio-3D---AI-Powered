export function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const errObj = error as { status?: unknown; code?: unknown };
  if (typeof errObj.status === 'number') return errObj.status;
  if (typeof errObj.code === 'number') return errObj.code;
  return undefined;
}

export function isRetryableGeminiError(error: unknown): boolean {
  const status = getErrorStatus(error);
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('timeout') ||
    msg.includes('econnreset')
  );
}

/**
 * Retries transient upstream failures with linear-exponential backoff and jitter.
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 2,
  baseDelayMs = 550
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt === maxAttempts - 1 || !isRetryableGeminiError(error)) {
        throw error;
      }
      const jitter = Math.floor(Math.random() * 180);
      await new Promise((resolve) => setTimeout(resolve, baseDelayMs * (attempt + 1) + jitter));
    }
  }
  throw lastError;
}
