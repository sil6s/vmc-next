export const sanityConfig = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "zk507aly",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
  token: process.env.SANITY_API_READ_TOKEN || process.env.SANITY_API_WRITE_TOKEN,
  writeToken: process.env.SANITY_API_WRITE_TOKEN
};

export const sanityEnabled = Boolean(sanityConfig.projectId && sanityConfig.dataset);

/**
 * How often pre-rendered pages re-check Sanity. Every refresh re-renders a page in the
 * Worker, which costs far more CPU than the Workers Free plan allows per request, so keep
 * this long. Edits appear within a few hours, or right away after a deploy.
 */
export const SANITY_REVALIDATE_SECONDS = 3600;

export const sanityFetchOptions = { next: { revalidate: SANITY_REVALIDATE_SECONDS } };
