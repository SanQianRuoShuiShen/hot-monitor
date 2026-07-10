import axios, { AxiosInstance } from 'axios';
import { COMMON_HEADERS } from './types';

export function createHttpClient(extraHeaders: Record<string, string> = {}): AxiosInstance {
  return axios.create({
    timeout: 15000,
    headers: { ...COMMON_HEADERS, ...extraHeaders },
    maxRedirects: 5,
  });
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry<T>(
  fn: () => Promise<T>,
  retries = 2,
  delayMs = 1000
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) await sleep(delayMs * (i + 1));
    }
  }
  throw lastError;
}
