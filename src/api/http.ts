/*
 * One place for how a request may fail. fetch() alone never gives up, so a
 * server that does not answer would leave the page loading for ever.
 */

/** Longer than the ~60 seconds a sleeping server needs to wake up. */
export const REQUEST_TIMEOUT_MS = 90_000;

/** After this long the screens say "Still loading, slow connection". */
export const SLOW_AFTER_MS = 8_000;

/** A failure with a message that can be shown to the user. */
export class RequestError extends Error {}

export type TextResponse = {
  response: Response;
  /** Body of a successful response; "" for any other status. */
  text: string;
};

/**
 * fetch() plus reading the body, both inside one time limit. Throws a
 * RequestError when the network fails, the connection drops half-way or the
 * time runs out. When `signal` aborts, the original AbortError is thrown.
 */
export async function fetchText(
  url: string,
  init: RequestInit = {},
  signal?: AbortSignal,
): Promise<TextResponse> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  let timedOut = false;

  if (signal?.aborted) {
    abort();
  }

  signal?.addEventListener("abort", abort);

  const timer = window.setTimeout(() => {
    timedOut = true;
    abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { ...init, signal: controller.signal });

    // The status is enough for errors: a 401 counts even if its body is lost.
    return { response, text: response.ok ? await response.text() : "" };
  } catch (cause) {
    if (signal?.aborted) {
      throw cause;
    }

    throw new RequestError(
      timedOut
        ? "The server took too long to answer. Please try again."
        : "The connection failed. Check your internet connection and try again.",
      { cause },
    );
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}
