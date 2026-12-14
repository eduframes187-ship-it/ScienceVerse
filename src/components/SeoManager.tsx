import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { resolveSeoMetadata } from '../seo/seoConfig';

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  const existing = document.head.querySelectorAll('link[rel="canonical"]');
  if (existing.length > 0) {
    const primary = existing[0] as HTMLLinkElement;
    primary.setAttribute('href', href);
    for (let i = 1; i < existing.length; i++) {
      existing[i].remove();
    }
    return;
  }
  const link = document.createElement('link');
  link.setAttribute('rel', 'canonical');
  link.setAttribute('href', href);
  document.head.appendChild(link);
}

export function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = resolveSeoMetadata(pathname);
    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('name', 'robots', meta.robots);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', meta.canonicalUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertCanonicalLink(meta.canonicalUrl);
  }, [pathname]);

  return null;
}
