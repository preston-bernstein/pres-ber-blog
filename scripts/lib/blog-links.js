// Pure helper: which blog posts a built HTML page links to. No I/O, so a test can call it with a string.
const BLOG_LINK =
  /href="?(?:https:\/\/prestonbernstein\.com)?\/blog\/([a-z0-9-]+)\/?[#"\s>]/g;

// Pagination links (/blog/page/2/) point at a listing, not a post.
const NOT_A_POST = "page";

function linkedBlogSlugs(html) {
  const slugs = [...html.matchAll(BLOG_LINK)].map((match) => match[1]);
  return [...new Set(slugs)].filter((slug) => slug !== NOT_A_POST);
}

module.exports = { linkedBlogSlugs };
