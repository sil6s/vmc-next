import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

// Pre-rendered pages and their 10-minute refreshes are stored in the vmc-next-cache R2 bucket.
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache
});
