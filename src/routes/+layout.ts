// Build every page to static HTML for GitHub Pages. With the trailing slash, each page is a folder with an
// index.html, so /activity and /activity/ both work on a static host.
export const prerender = true;
export const trailingSlash = 'always';
