// Worker entry: wraps the OpenNext-generated worker (.open-next/worker.js) and decides how
// long Workers Cache (wrangler.jsonc "cache") keeps each response. Cache hits use no CPU,
// which matters because the Workers Free plan allows only 10 ms per request.
import handler from "./.open-next/worker.js";
import { withEdgeCaching, scannerResponse } from "./cf-cache-policy.mjs";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    return scannerResponse(url) ?? withEdgeCaching(request, url, await handler.fetch(request, env, ctx));
  }
};
