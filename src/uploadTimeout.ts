/**
 * Upper bound for one HTTP request to an upload target (Nextcloud, Paperless,
 * S3). axios has no timeout by default, so an unreachable or stalled server
 * would leave the scan job waiting forever and block the jobs queued behind it.
 */
export const UPLOAD_TIMEOUT_MS = 120_000;
