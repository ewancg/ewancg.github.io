// Single source of truth for per-page metadata.
//
// Call it with the page's url, title, and description; it rewrites <title>
// and regenerates the description/Open Graph/Twitter tags so pages never
// have to repeat that block by hand.
//
//   setPageMeta({ url, title, description })
//
// `title` is the page-specific part only ("About me"); the site title is
// appended automatically, producing "About me — Ewan Green". Passing the
// site title itself (as the home page does) leaves it unmodified.
//
// `url` may be relative ("/about-me") and is resolved against the canon
// site root.

const SITE_URL = "https://ewan.green/";
const SITE_TITLE = "Ewan Green";

const TAGS = [
    { attribute: "name", key: "description" },
    { attribute: "property", key: "og:url" },
    { attribute: "property", key: "og:title" },
    { attribute: "property", key: "og:description" },
    { attribute: "name", key: "twitter:url" },
    { attribute: "name", key: "twitter:title" },
    { attribute: "name", key: "twitter:description" },
];

export function setPageMeta({ url, title, description }) {
    const pageUrl = new URL(url, SITE_URL).href;
    const fullTitle =
        title && title !== SITE_TITLE ? `${title} • ${SITE_TITLE}` : SITE_TITLE;

    const content = {
        "description": description,
        "og:url": pageUrl,
        "og:title": fullTitle,
        "og:description": description,
        "twitter:url": pageUrl,
        "twitter:title": fullTitle,
        "twitter:description": description,
    };

    document.title = fullTitle;

    for (const { attribute, key } of TAGS) {
        let element = document.head.querySelector(
            `meta[${attribute}="${key}"]`,
        );

        if (!element) {
            element = document.createElement("meta");
            element.setAttribute(attribute, key);
            document.head.append(element);
        }

        element.setAttribute("content", content[key]);
    }
}
