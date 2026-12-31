import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Both ship native/wasm pieces that must be loaded from node_modules, not bundled.
  serverExternalPackages: ["pg", "@electric-sql/pglite"],
  // The embedded dev database reads its schema from disk at boot.
  outputFileTracingIncludes: { "/*": ["./db/migrations/*.sql"] },
  images: { formats: ["image/avif", "image/webp"] },

  /**
   * Permanent redirects from the old Wix site's URLs, so links and search
   * results that point at newdragonsrising.com keep working after the
   * domain moves. Source list: the old site's own sitemaps (pages,
   * blog-posts, booking-services, groups, member-profiles).
   */
  async redirects() {
    return [
      { source: "/post/:slug", destination: "/blog/:slug", permanent: true },
      { source: "/blog/categories/:path*", destination: "/blog", permanent: true },
      { source: "/english-privacy-policy", destination: "/legal/privacy-policy", permanent: true },
      { source: "/english-terms-conditions", destination: "/legal/terms-and-conditions", permanent: true },
      { source: "/english-refund-policy", destination: "/legal/refund-policy", permanent: true },
      { source: "/accessibility-statement", destination: "/legal/accessibility-statement", permanent: true },
      { source: "/groups", destination: "/join", permanent: true },
      { source: "/groups/:path*", destination: "/join", permanent: true },
      { source: "/group/:path*", destination: "/join", permanent: true },
      { source: "/members", destination: "/join", permanent: true },
      { source: "/members/:path*", destination: "/join", permanent: true },
      { source: "/profile/:path*", destination: "/join", permanent: true },
      { source: "/service-page/:slug", destination: "/modules/:slug", permanent: true },
      { source: "/modules", destination: "/academy", permanent: true },
      // The art is spelled Esgrima across the site; this page was first published under the other spelling.
      { source: "/classes/escrima-stockton", destination: "/classes/esgrima-stockton", permanent: true },
      // The old "Book Online" page listed the three courses and a trial request.
      { source: "/book-online", destination: "/train", permanent: true },
    ];
  },
};

export default nextConfig;
