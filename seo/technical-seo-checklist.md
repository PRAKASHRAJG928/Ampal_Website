# Technical SEO checklist

- Add a canonical link to every indexed route.
- Keep `/home` canonical to `/`.
- Keep one canonical URL for each product ID.
- Keep `/addproduct` set to `noindex, nofollow`.
- Use HTTPS and one canonical host.
- Add server-rendered route titles and descriptions for all main and product pages.
- Validate JSON-LD with Google's Rich Results Test.
- Add `Organization` and `LocalBusiness` only after the public entity details are confirmed.
- Use `OutOfStock` in Product schema when a model is unavailable.
- Do not publish prices or availability in schema unless they match the live product page.
- Generate an XML sitemap and submit it in Search Console.
- Use a robots.txt that allows public pages and blocks `/addproduct`.
- Add 404 handling for invalid product IDs.
- Compress images and provide explicit width and height attributes.
- Test mobile usability and Core Web Vitals.
- Add nofollow only to links that should not pass ranking signals.
- Keep route redirects and breadcrumb links consistent.
