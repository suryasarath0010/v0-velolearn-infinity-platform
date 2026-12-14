/**
 * Couples a streaming request's lifetime to downstream processing.
 *
 * A client can cancel a ReadableStream without the platform necessarily
 * aborting Request.signal. The stream owner must therefore be able to abort
 * this controller directly when its consumer disconnects.
 */
export function createProcessingAbortController(requestSignal: AbortSignal) {
  const controller = new AbortController();
  const abortFromRequest = () => controller.abort();

  if (requestSignal.aborted) {
    controller.abort();
  } else {
    requestSignal.addEventListener("abort", abortFromRequest, { once: true });
  }

  return {
    signal: controller.signal,
    abort: () => controller.abort(),
    dispose: () => requestSignal.removeEventListener("abort", abortFromRequest),
  };
}
