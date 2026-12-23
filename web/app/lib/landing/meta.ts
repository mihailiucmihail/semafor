import { LANGS, T, type Lang } from "./i18n";

/** Title, description, canonical, hreflang for every language and x-default "/" (which picks the language itself). */
export function landingMeta(lang: Lang, base: string, path: string) {
  const t = T[lang];
  return [
    { title: t.title },
    { name: "description", content: t.desc },
    { property: "og:title", content: t.title },
    { property: "og:description", content: t.desc },
    { property: "og:type", content: "website" },
    { property: "og:url", content: base + path },
    { property: "og:image", content: `${base}/landing/og-${lang}.jpg` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:locale", content: lang },
    { name: "twitter:card", content: "summary_large_image" },
    { tagName: "link", rel: "canonical", href: base + path },
    ...LANGS.map((l) => ({ tagName: "link", rel: "alternate", hrefLang: l, href: `${base}/${l}` })),
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: `${base}/` },
  ];
}
