import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import revalidationQueue from "./src/lib/cloudflare-revalidation-queue";

// Pre-rendered pages and their 10-minute refreshes are stored in the vmc-next-cache R2 bucket.
// The queue rebuilds stale pages in the background through WORKER_SELF_REFERENCE,
// bypassing Workers Cache; without a queue OpenNext uses a no-op one and pages
// are never refreshed after deploy.
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: revalidationQueue
});
