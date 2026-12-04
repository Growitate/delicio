import { useEffect } from 'react';

/**
 * Sets per-page document <title>, <meta name="description">, Open Graph tags,
 * and optional structured JSON-LD (e.g., Product schema on /shop & /shop/:slug).
 */
export function PageMeta({ title, description, path = '/', jsonLd = null }) {
  useEffect(() => {
    const fullTitle = title.includes('Dellicio')
      ? title
      : `${title} | Dellicio — The Golden Crunch`;
    document.title = fullTitle;

    const setMeta = (selector, attr, key, content) => {
      if (!content) return;
      let tag = document.head.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    const currentUrl =
      typeof window !== 'undefined' ? `${window.location.origin}${path}` : path;

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', currentUrl);

    const scriptId = 'dellicio-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) {
      existingScript.remove();
    }

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById(scriptId);
      if (s && jsonLd) s.remove();
    };
  }, [title, description, path, jsonLd]);

  return null;
}

export default PageMeta;
