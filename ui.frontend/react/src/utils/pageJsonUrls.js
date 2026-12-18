/**
 * Works out the URLs of the page's two JSON contracts.
 *
 * Preferred: the page path rendered by HTL into
 *   <meta name="aem-page-path" content="/content/site/us/en/page">
 * which works for vanity, extensionless and mapped URLs.
 *
 * Fallback: derive it from the browser URL. Only reliable for URLs that
 * end in ".html" (optionally with selectors or a suffix).
 */
export const getPageJsonUrls = (doc = document, loc = window.location) => {
  const meta = doc.querySelector('meta[name="aem-page-path"]');
  const pagePath = meta?.getAttribute("content")?.trim();

  let base;
  if (pagePath) {
    base = pagePath.replace(/\/$/, "");
  } else {
    const path = loc.pathname;
    const htmlIndex = path.indexOf(".html");
    if (htmlIndex !== -1) {
      // /a/b/page.selector.html/suffix -> /a/b/page
      base = path.slice(0, htmlIndex).replace(/\.[^/]*$/, "");
    } else {
      // Extensionless or root URL without a page-path meta tag: we can't know
      // the content path, so warn loudly instead of fetching HTML as JSON.
      console.warn(
        "[islands] No aem-page-path meta tag and no .html in the URL; " +
          "falling back to the URL path, which may not resolve.",
      );
      base = path.replace(/\/$/, "") || "/index";
    }
  }

  return {
    pageDataUrl: `${loc.origin}${base}.islands-pagedata.json`,
    serviceDataUrl: `${loc.origin}${base}.islands-servicedata.json`,
  };
};
