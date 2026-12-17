/** @type {import('next').NextConfig} */
// Normal flow (npm run dev / build / start) is unchanged.
// Static export is opt-in via STATIC_EXPORT=1 (see `npm run export`):
//   STATIC_EXPORT=1            -> out/ ready for Netlify/Vercel/any static host at domain root
//   STATIC_EXPORT=1 BASE_PATH=/repo-name npm run build
//                              -> out/ ready for a GitHub Pages project site under /repo-name/
const isStaticExport = process.env.STATIC_EXPORT === '1';
const basePath = process.env.BASE_PATH || '';

export default {
  reactStrictMode: true,
  ...(isStaticExport
    ? {
        output: 'export',
        // Folder-per-route (subjects/cs301/index.html) so plain static
        // hosts and GitHub Pages resolve every route without rewrites.
        trailingSlash: true,
        images: { unoptimized: true },
        ...(basePath ? { basePath } : {}),
      }
    : {}),
};
