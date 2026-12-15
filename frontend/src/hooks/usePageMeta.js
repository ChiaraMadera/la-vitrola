import { useEffect } from "react";

function upsertMeta(selector, attributes, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function usePageMeta({ title, description, noindex = false, jsonLd = null }) {
  const serializedJsonLd = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta('meta[property="og:title"]', { property: "og:title" }, title);
      upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, title);
    }

    if (description) {
      upsertMeta('meta[name="description"]', { name: "description" }, description);
      upsertMeta('meta[property="og:description"]', { property: "og:description" }, description);
      upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, description);
    }

    upsertMeta(
      'meta[name="robots"]',
      { name: "robots" },
      noindex ? "noindex, nofollow" : "index, follow"
    );

    if (typeof window !== "undefined") {
      upsertCanonical(`${window.location.origin}${window.location.pathname}`);
    }
  }, [title, description, noindex]);

  useEffect(() => {
    const existing = document.getElementById("page-jsonld");
    if (!serializedJsonLd) {
      existing?.remove();
      return undefined;
    }

    const script = existing || document.createElement("script");
    script.id = "page-jsonld";
    script.type = "application/ld+json";
    script.textContent = serializedJsonLd;
    if (!existing) {
      document.head.appendChild(script);
    }

    return () => {
      document.getElementById("page-jsonld")?.remove();
    };
  }, [serializedJsonLd]);
}
