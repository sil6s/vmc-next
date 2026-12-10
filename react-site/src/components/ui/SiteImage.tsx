"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

const SANITY_CDN = "https://cdn.sanity.io/";

/**
 * Sizes Sanity images on Sanity's own CDN (free) instead of Next's image optimizer,
 * keeping the aspect ratio of any crop already in the URL.
 */
function sanityLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  const baseWidth = Number(url.searchParams.get("w"));
  const baseHeight = Number(url.searchParams.get("h"));
  if (baseWidth && baseHeight) {
    url.searchParams.set("h", String(Math.round((baseHeight * width) / baseWidth)));
  }
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality || 75));
  url.searchParams.set("auto", "format");
  if (!url.searchParams.has("fit")) url.searchParams.set("fit", "max");
  return url.toString();
}

/**
 * Drop-in replacement for next/image. Local images still go through Next's optimizer;
 * a loader function can't be passed from a server component, hence this client wrapper.
 */
export default function SiteImage(props: ImageProps) {
  const isSanity = typeof props.src === "string" && props.src.startsWith(SANITY_CDN);
  // eslint-disable-next-line jsx-a11y/alt-text -- alt is passed through in props
  return <Image {...props} loader={isSanity ? sanityLoader : props.loader} />;
}
