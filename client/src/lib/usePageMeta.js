import { useEffect } from 'react';

/**
 * Sets the browser-tab title and meta description while a page is open,
 * and puts back the site defaults from index.html when the page is left.
 */
export default function usePageMeta(title, description) {
  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    const previous = { title: document.title, description: meta?.getAttribute('content') };
    if (title) document.title = title;
    if (meta && description) meta.setAttribute('content', description);
    return () => {
      document.title = previous.title;
      if (meta && previous.description) meta.setAttribute('content', previous.description);
    };
  }, [title, description]);
}
