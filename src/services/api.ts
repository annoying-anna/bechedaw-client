import { clientEnv } from "@/lib/env";
import type { ApiResponse } from "@/types";

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly errors?: Array<{ path: string; message: string }>;

  constructor(
    message: string,
    statusCode: number,
    errors?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

type TokenGetter = () => Promise<string | null>;
type WakeupListener = (wakingUp: boolean) => void;

let authTokenGetter: TokenGetter | null = null;
let activeWakeupRetries = 0;
const wakeupListeners = new Set<WakeupListener>();

export function setAuthTokenGetter(getter: TokenGetter | null): void {
  authTokenGetter = getter;
}

export function subscribeServerWakeup(listener: WakeupListener): () => void {
  wakeupListeners.add(listener);
  listener(activeWakeupRetries > 0);
  return () => {
    wakeupListeners.delete(listener);
  };
}

function notifyWakeupChange(delta: 1 | -1): void {
  activeWakeupRetries = Math.max(0, activeWakeupRetries + delta);
  const isWaking = activeWakeupRetries > 0;
  for (const listener of wakeupListeners) {
    listener(isWaking);
  }
}

const RETRYABLE_STATUS_CODES = new Set([502, 503, 504]);
const RETRY_DELAY_MS = 2000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface ApiFetchOptions extends RequestInit {
  /**
   * When true, fetches a BetterAuth JWT (if registered) and attaches
   * `Authorization: Bearer <token>`. Always sends `credentials: "include"`.
   */
  auth?: boolean;
  /**
   * Optional explicit bearer token override.
   */
  token?: string;
}

export async function apiFetch<T>(
  endpoint: string,
  options: ApiFetchOptions = {}
): Promise<ApiResponse<T>> {
  const { auth = false, token, headers, ...rest } = options;
  const resolvedHeaders = new Headers(headers);

  if (!resolvedHeaders.has("Content-Type") && rest.body !== undefined) {
    resolvedHeaders.set("Content-Type", "application/json");
  }

  let bearerToken = token ?? null;
  if (!bearerToken && auth && authTokenGetter) {
    try {
      bearerToken = await authTokenGetter();
    } catch {
      bearerToken = null;
    }
  }

  if (bearerToken) {
    resolvedHeaders.set("Authorization", `Bearer ${bearerToken}`);
  }

  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;
  const url = `${clientEnv.API_URL}${normalizedEndpoint}`;

  const executeFetch = () =>
    fetch(url, {
      ...rest,
      headers: resolvedHeaders,
      credentials: "include",
    });

  let response: Response | null = null;
  let networkError: unknown = null;

  try {
    response = await executeFetch();
  } catch (err) {
    networkError = err;
  }

  // One automatic retry after 2s delay for network errors or 502/503/504 cold starts
  const shouldRetry =
    networkError !== null ||
    (response !== null && RETRYABLE_STATUS_CODES.has(response.status));

  if (shouldRetry) {
    notifyWakeupChange(1);
    try {
      await sleep(RETRY_DELAY_MS);
      networkError = null;
      response = await executeFetch();
    } catch (retryErr) {
      networkError = retryErr;
    } finally {
      notifyWakeupChange(-1);
    }
  }

  if (networkError !== null || response === null) {
    throw new ApiClientError(
      networkError instanceof Error
        ? networkError.message
        : "Network error while contacting server",
      503
    );
  }

  let payload: (ApiResponse<T> & {
    errors?: Array<{ path: string; message: string }>;
  }) | null = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiClientError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors
    );
  }

  return (
    payload ?? {
      success: true,
      statusCode: response.status,
      message: "OK",
    }
  );
}
