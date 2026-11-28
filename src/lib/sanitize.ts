import "server-only";
import sanitizeHtml from "sanitize-html";

/** Clean rich-text HTML coming from the editor before it is stored. */
export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "pre", "code",
      "strong", "b", "em", "i", "u", "s", "sub", "sup", "mark", "a", "ul", "ol", "li",
      "img", "figure", "figcaption", "table", "thead", "tbody", "tr", "th", "td", "span", "div", "iframe",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      iframe: ["src", "width", "height", "allow", "allowfullscreen", "frameborder", "title"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      "*": ["style", "class"],
    },
    allowedStyles: {
      "*": { "text-align": [/^(left|right|center|justify)$/] },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    transformTags: {
      a: (tagName, attribs) => {
        const external = /^https?:\/\//.test(attribs.href || "");
        return {
          tagName,
          attribs: external ? { ...attribs, target: "_blank", rel: "noopener noreferrer" } : attribs,
        };
      },
    },
  });
}

/** Plain text only (comments, messages). */
export function sanitizePlain(text: string, max = 5000): string {
  return sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} }).trim().slice(0, max);
}
