import React, { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  image?: string;
}

export const SeoHead: React.FC<SeoHeadProps> = ({ title, description, image }) => {
  useEffect(() => {
    document.title = title;
    const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let tag = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = value;
    };
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    if (image) setMeta('property', 'og:image', image);
  }, [title, description, image]);

  return null;
};
