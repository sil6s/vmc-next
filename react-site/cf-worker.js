// Worker entry: wraps the OpenNext-generated worker (.open-next/worker.js).
// Workers Cache (wrangler.jsonc "cache") stores responses by their Cache-Control
// header. OpenNext's /_next/image responses carry none for /images/* files, so
// they were resized on every request; give them the same one-week lifetime as
// the source images in public/_headers.
import handler from "./.open-next/worker.js";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const IMAGE_CACHE_CONTROL = "public, max-age=604800, stale-while-revalidate=86400";

export default {
  async fetch(request, env, ctx) {
    const response = await handler.fetch(request, env, ctx);
    const { pathname } = new URL(request.url);
    if (pathname.startsWith("/_next/image") && response.ok && !response.headers.has("Cache-Control")) {
      const cached = new Response(response.body, response);
      cached.headers.set("Cache-Control", IMAGE_CACHE_CONTROL);
      return cached;
    }
    return response;
  }
};
