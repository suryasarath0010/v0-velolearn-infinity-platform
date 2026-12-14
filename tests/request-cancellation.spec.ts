import { expect, test } from "@playwright/test";
import { createProcessingAbortController } from "../lib/neural-engine/request-cancellation";

test.describe("stream processing cancellation", () => {
  test("propagates request abort to downstream work", () => {
    const request = new AbortController();
    const processing = createProcessingAbortController(request.signal);

    request.abort();

    expect(processing.signal.aborted).toBe(true);
    processing.dispose();
  });

  test("allows stream cancellation to abort downstream work independently", () => {
    const request = new AbortController();
    const processing = createProcessingAbortController(request.signal);

    processing.abort();

    expect(processing.signal.aborted).toBe(true);
    expect(request.signal.aborted).toBe(false);
    processing.dispose();
  });

  test("handles a request that was already aborted", () => {
    const request = new AbortController();
    request.abort();

    const processing = createProcessingAbortController(request.signal);

    expect(processing.signal.aborted).toBe(true);
    processing.dispose();
  });

  test("removes the request listener when processing finishes", () => {
    const request = new AbortController();
    const processing = createProcessingAbortController(request.signal);

    processing.dispose();
    request.abort();

    expect(processing.signal.aborted).toBe(false);
  });
});
