import { notFound } from "next/navigation";

// Unknown URLs land here (after the next.config.ts rewrite to /en/...) so the
// localized layout and not-found page render instead of a bare 404.
export default function CatchAllNotFound() {
  notFound();
}
