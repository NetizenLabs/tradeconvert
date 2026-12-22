module.exports = function(eleventyConfig) {
  // BreadcrumbList JSON-LD from breadcrumbs front matter.
  // Category crumbs without a URL are skipped; a final crumb without a URL
  // becomes the page title pointing at the canonical page URL.
  eleventyConfig.addFilter("breadcrumbList", function(breadcrumbs, title, pageUrl) {
    const items = [{ name: "Home", item: "https://tradeconvert.pro/" }];
    (breadcrumbs || []).forEach(function(crumb, i, arr) {
      if (crumb.url) {
        items.push({ name: crumb.name, item: "https://tradeconvert.pro" + crumb.url });
      } else if (i === arr.length - 1) {
        items.push({ name: title, item: "https://tradeconvert.pro" + pageUrl });
      }
    });
    return JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": items.map(function(it, i) {
        return {
          "@type": "ListItem",
          "position": i + 1,
          "name": String(it.name).replace(/&amp;/g, "&"),
          "item": it.item
        };
      })
    });
  });

  // Pass through copy for static assets
  eleventyConfig.addPassthroughCopy("css");
  eleventyConfig.addPassthroughCopy("js");
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("robots.txt");
  eleventyConfig.addPassthroughCopy("sitemap.xml");
  eleventyConfig.addPassthroughCopy("favicon.ico");
  eleventyConfig.addPassthroughCopy("favicon.png");
  eleventyConfig.addPassthroughCopy("ads.txt");
  eleventyConfig.addPassthroughCopy("llms.txt");
  // IndexNow key file: must be served at the site root (public by design).
  eleventyConfig.addPassthroughCopy("e805d2d098f04e6f9d18431a2f3329f1.txt");
  eleventyConfig.addPassthroughCopy("manifest.json");
  eleventyConfig.addPassthroughCopy("sw.js");
  eleventyConfig.addPassthroughCopy(".htaccess");
  eleventyConfig.addPassthroughCopy("sitemap.php");
  eleventyConfig.addPassthroughCopy(".well-known");

  return {
    dir: {
      input: ".",
      output: "_site",
      includes: "_includes"
    }
  };
};
