// In-memory limiter: fine for one server instance. Use Redis (e.g. Upstash) when running multiple instances.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

type Entry = { count: number; resetAt: number };
const failures = new Map<string, Entry>();

function activeEntry(key: string): Entry | undefined {
  const entry = failures.get(key);
  if (!entry) return undefined;
  if (entry.resetAt <= Date.now()) {
    failures.delete(key);
    return undefined;
  }
  return entry;
}

export function checkRateLimit(key: string): { allowed: true } | { allowed: false; retryAfterMinutes: number } {
  const entry = activeEntry(key);
  if (entry && entry.count >= MAX_FAILURES) {
    return { allowed: false, retryAfterMinutes: Math.ceil((entry.resetAt - Date.now()) / 60000) };
  }
  return { allowed: true };
}

export function recordFailure(key: string): void {
  const entry = activeEntry(key);
  if (entry) {
    entry.count += 1;
  } else {
    failures.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
  }
}

export function clearFailures(key: string): void {
  failures.delete(key);
}
