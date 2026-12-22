"use client";

import NextLink from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * next/link that prefetches only once someone points at, focuses or touches the link.
 *
 * By default Next prefetches every link that scrolls into view. Our pages are full of links and
 * crawlers render them in a real browser, so prefetches became 78% of all requests and used up
 * the Cloudflare Worker's daily limit (error 1027, whole site down, 22 Dec 2026).
 * Import Link from here, never from "next/link".
 */
export default function Link({ onMouseEnter, onTouchStart, onFocus, ...props }: ComponentProps<typeof NextLink>) {
  const [wanted, setWanted] = useState(false);
  return (
    <NextLink
      prefetch={wanted ? null : false}
      {...props}
      onMouseEnter={(e) => {
        setWanted(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setWanted(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setWanted(true);
        onFocus?.(e);
      }}
    />
  );
}
