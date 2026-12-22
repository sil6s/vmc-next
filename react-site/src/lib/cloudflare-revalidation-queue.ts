import { getCloudflareContext } from "@opennextjs/cloudflare";

type QueueMessage = {
  MessageBody: { host: string; url: string };
  MessageDeduplicationId: string;
};

type SelfReference = { fetch: (input: string, init?: RequestInit) => Promise<Response> };

const REVALIDATION_TIMEOUT_MS = 10_000;
const pending = new Set<string>();

/**
 * Same as OpenNext's memory queue (rebuilds a stale page by calling this Worker
 * through WORKER_SELF_REFERENCE), but with cache: "no-store". With Workers Cache
 * on, a plain service-binding fetch would be answered from the cache and the
 * page would never be rebuilt.
 */
const revalidationQueue = {
  name: "memory-queue-no-store",
  async send({ MessageBody: { host, url }, MessageDeduplicationId }: QueueMessage) {
    const service = (getCloudflareContext().env as { WORKER_SELF_REFERENCE?: SelfReference }).WORKER_SELF_REFERENCE;
    if (!service || pending.has(MessageDeduplicationId)) return;
    pending.add(MessageDeduplicationId);
    let response: Response | undefined;
    try {
      // English pages live at /en/... internally, but that URL redirects to the public one.
      // Request the public URL directly so each refresh costs one call instead of two.
      const publicUrl = url.replace(/^\/en(?=\/|$)/, "") || "/";
      const protocol = host.includes("localhost") ? "http" : "https";
      response = await service.fetch(`${protocol}://${host}${publicUrl}`, {
        method: "HEAD",
        headers: {
          "x-prerender-revalidate": process.env.NEXT_PREVIEW_MODE_ID ?? "",
          "x-isr": "1"
        },
        cache: "no-store",
        signal: AbortSignal.timeout(REVALIDATION_TIMEOUT_MS)
      } as RequestInit);
      if (response.status !== 200 || response.headers.get("x-nextjs-cache") !== "REVALIDATED") {
        console.error(`Revalidation failed for ${url} with status ${response.status}`);
      }
    } catch (error) {
      console.error("Revalidation request failed", error);
    } finally {
      pending.delete(MessageDeduplicationId);
      try {
        await response?.body?.cancel();
      } catch {
        // Body was already consumed.
      }
    }
  }
};

export default revalidationQueue;
