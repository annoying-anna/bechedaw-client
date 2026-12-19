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

let authTokenGetter: TokenGetter | null = null;

export function setAuthTokenGetter(getter: TokenGetter | null): void {
  authTokenGetter = getter;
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

  const response = await fetch(url, {
    ...rest,
    headers: resolvedHeaders,
    credentials: "include",
  });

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
