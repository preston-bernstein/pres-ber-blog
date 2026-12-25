const { test } = require("node:test");
const assert = require("node:assert/strict");
const { linkedBlogSlugs } = require("../../scripts/lib/blog-links");

test("finds relative and absolute blog post links", () => {
  const html =
    '<a href="/blog/first-post/">a</a> <a href=https://prestonbernstein.com/blog/second-post>b</a>';
  assert.deepEqual(linkedBlogSlugs(html), ["first-post", "second-post"]);
});

test("lists a post once however often it is linked", () => {
  const html = '<a href="/blog/a/">x</a><a href="/blog/a/#top">y</a>';
  assert.deepEqual(linkedBlogSlugs(html), ["a"]);
});

test("ignores pagination and links to other sections", () => {
  const html = '<a href="/blog/page/2/">next</a><a href="/about/">about</a>';
  assert.deepEqual(linkedBlogSlugs(html), []);
});
