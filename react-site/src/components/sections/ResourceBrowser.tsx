"use client";

import Image from "@/components/ui/SiteImage";
import Link from "@/components/ui/Link";
import { useDeferredValue, useState } from "react";
import { ArrowUpDown, Search, X } from "lucide-react";

export type ResourceCardItem = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  resourceTypeLabel: string;
  imageUrl: string;
  imageAlt: string;
  authorName: string;
  authorImage: string;
  authorImageAlt: string;
  readingTime: string;
  tags: string[];
  sortKey: number;
};

const filters = [
  { id: "all", label: "All" },
  { id: "dog", label: "Dogs", terms: ["dog", "dogs", "puppy", "canine"] },
  { id: "cat", label: "Cats", terms: ["cat", "cats", "kitten", "feline"] },
  { id: "new-patients", label: "New patients", terms: ["new patient", "first visit", "registration", "appointment"] },
  { id: "wellness", label: "Wellness", terms: ["wellness", "preventive", "vaccines", "senior", "dental"] }
] as const;

type FilterId = (typeof filters)[number]["id"];
type SortId = "newest" | "oldest" | "az";

const sortOptions: { id: SortId; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "az", label: "A–Z" }
];

function matchesFilter(item: ResourceCardItem, terms: readonly string[]) {
  const haystack = [item.title, item.excerpt, item.category, item.resourceTypeLabel, ...item.tags]
    .join(" ")
    .toLowerCase();
  return terms.some((term) => haystack.includes(term));
}

function fuzzySearch(items: ResourceCardItem[], query: string) {
  if (!query.trim()) return items;
  const words = query.toLowerCase().trim().split(/\s+/);
  return items
    .map((item) => {
    const haystack = [item.title, item.excerpt, item.category, item.resourceTypeLabel, ...item.tags]
      .join(" ")
      .toLowerCase();
      const score = words.reduce((total, word) => {
        if (haystack.includes(word)) return total + 6;
        const compactWord = word.replace(/[aeiou]/g, "");
        if (compactWord.length > 2 && haystack.replace(/[aeiou]/g, "").includes(compactWord)) return total + 3;
        return total;
      }, 0);
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.item.sortKey - a.item.sortKey)
    .map(({ item }) => item);
}

function sortItems(items: ResourceCardItem[], sort: SortId) {
  const copy = [...items];
  if (sort === "newest") return copy.sort((a, b) => b.sortKey - a.sortKey);
  if (sort === "oldest") return copy.sort((a, b) => a.sortKey - b.sortKey);
  if (sort === "az") return copy.sort((a, b) => a.title.localeCompare(b.title));
  return copy;
}

const PAGE_SIZE = 12;

export function ResourceBrowser({ resources }: { resources: ResourceCardItem[] }) {
  const [active, setActive] = useState<FilterId>("all");
  const [sort, setSort] = useState<SortId>("newest");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);

  const activeFilter = filters.find((f) => f.id === active);
  const tabFiltered =
    active === "all" || !activeFilter || !("terms" in activeFilter)
      ? resources
      : resources.filter((item) => matchesFilter(item, activeFilter.terms));
  const searched = fuzzySearch(tabFiltered, deferredQuery);
  const visible = sortItems(searched, sort);
  const isSearching = deferredQuery.trim().length > 0;
  const shown = visible.slice(0, limit);

  return (
    <div className="resource-browser">
      {/* Search bar */}
      <label className="resource-search-bar" htmlFor="resource-search">
        <Search aria-hidden="true" size={19} />
        <input
          id="resource-search"
          type="search"
          placeholder="Search guides, topics, and resources…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setLimit(PAGE_SIZE); }}
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button
            type="button"
            className="resource-search-clear"
            onClick={() => { setQuery(""); setLimit(PAGE_SIZE); }}
            aria-label="Clear search"
          >
            <X aria-hidden="true" size={16} />
          </button>
        )}
      </label>

      {/* Filter chips + sort */}
      <div className="resource-browser-toolbar">
        <div className="resource-filter-chips" role="group" aria-label="Filter by topic">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`resource-filter-chip${active === f.id ? " is-active" : ""}`}
              onClick={() => { setActive(f.id); setLimit(PAGE_SIZE); }}
              aria-pressed={active === f.id}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="resource-sort-control">
          <ArrowUpDown aria-hidden="true" size={14} />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortId)}
            aria-label="Sort resources"
          >
            {sortOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Result count */}
      <p className="resource-browser-count" aria-live="polite">
        {isSearching
          ? `${visible.length} result${visible.length !== 1 ? "s" : ""} for "${deferredQuery.trim()}"`
          : visible.length === resources.length
          ? `${visible.length} resources`
          : `${visible.length} of ${resources.length} resources`}
      </p>

      {/* Grid or empty state */}
      {visible.length ? (
        <div className="blog-card-grid">
          {shown.map((post) => (
            <article className="blog-card" key={post.slug}>
              <Link
                className="blog-card-image"
                href={`/resources/${post.slug}/`}
                aria-label={`Read ${post.title}`}
              >
                <Image
                  src={post.imageUrl}
                  alt={post.imageAlt}
                  fill
                  sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 380px"
                />
              </Link>
              <div className="blog-card-body">
                <p className="eyebrow">{post.resourceTypeLabel} · {post.category}</p>
                <h3>
                  <Link href={`/resources/${post.slug}/`}>{post.title}</Link>
                </h3>
                <p>{post.excerpt}</p>
                <div className="blog-author-row">
                  <Image src={post.authorImage} alt={post.authorImageAlt} width={42} height={42} />
                  <div>
                    <strong>{post.authorName}</strong>
                    <span>{post.readingTime}</span>
                  </div>
                </div>
                <Link className="text-link" href={`/resources/${post.slug}/`}>
                  Read guide
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
      {visible.length > shown.length && (
        <div className="resource-show-more">
          <button type="button" className="btn btn-ghost" onClick={() => setLimit((current) => current + PAGE_SIZE)}>
            Show more guides ({visible.length - shown.length} more)
          </button>
        </div>
      )}
      {visible.length ? null : (
        <div className="resource-empty-state">
          <Search aria-hidden="true" size={28} />
          <h3>
            {isSearching
              ? `No results for "${deferredQuery.trim()}"`
              : "No resources found for this filter."}
          </h3>
          <p>
            {isSearching
              ? "Try different keywords, or clear your search to browse all resources."
              : "Try all resources, or add matching tags in Sanity like dog, cat, new patient, wellness, or dental."}
          </p>
        </div>
      )}
    </div>
  );
}
