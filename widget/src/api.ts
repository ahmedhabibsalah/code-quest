import { ApiResponse, ProductData } from "./types";

export async function submitPriceDrop(
  email: string,
  product: ProductData,
  apiUrl: string,
  timeout: number = 10000,
): Promise<ApiResponse> {
  try {
    return await fetchWithTimeout(apiUrl, { email, product }, timeout);
  } catch (error) {
    // Retry once on network error
    if (isNetworkError(error)) {
      try {
        return await fetchWithTimeout(apiUrl, { email, product }, timeout);
      } catch (retryError) {
        return handleError(retryError);
      }
    }
    return handleError(error);
  }
}

async function fetchWithTimeout(
  url: string,
  payload: { email: string; product: ProductData },
  timeout: number,
): Promise<ApiResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      return {
        ok: false,
        error: data.error || getErrorForStatus(response.status),
      };
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

function isNetworkError(error: unknown): boolean {
  if (error instanceof Error) {
    return error.name === "TypeError" || error.name === "NetworkError";
  }
  return false;
}

function handleError(error: unknown): ApiResponse {
  if (error instanceof Error) {
    if (error.name === "AbortError") {
      return { ok: false, error: "request_timeout" };
    }
    if (isNetworkError(error)) {
      return { ok: false, error: "network_error" };
    }
  }
  return { ok: false, error: "unknown_error" };
}

function getErrorForStatus(status: number): string {
  if (status === 400) return "invalid_email";
  if (status === 409) return "already_subscribed";
  if (status >= 500) return "server_error";
  return "unknown_error";
}
