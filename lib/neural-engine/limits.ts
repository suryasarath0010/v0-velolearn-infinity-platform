// Shared limits for the Neural Engine. Used by both the browser (to fail fast
// with a friendly message) and the server (which always re-checks).

// Vercel's free plan rejects request bodies larger than 4.5 MB before our code
// runs, so we stay safely below that. Bigger documents will need a direct
// upload to file storage, which is planned for a later step.
export const MAX_PDF_BYTES = 4 * 1024 * 1024;
export const MAX_PDF_LABEL = "4 MB";

// Keeps one request from using too much time or memory.
export const MAX_PDF_PAGES = 300;
