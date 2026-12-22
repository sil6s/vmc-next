"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * next/link that prefetches when a visitor points at, touches or focuses a
 * link, rather than for every link that scrolls into view. Each prefetch is a
 * Worker request, and the Workers Free plan allows 100,000 a day.
 */
export default function Link({
  prefetch = null,
  onPointerEnter,
  onTouchStart,
  onFocus,
  ...props
}: ComponentProps<typeof NextLink>) {
  const [active, setActive] = useState(false);

  return (
    <NextLink
      {...props}
      prefetch={active ? prefetch : false}
      onPointerEnter={(event) => {
        setActive(true);
        onPointerEnter?.(event);
      }}
      onTouchStart={(event) => {
        setActive(true);
        onTouchStart?.(event);
      }}
      onFocus={(event) => {
        setActive(true);
        onFocus?.(event);
      }}
    />
  );
}
