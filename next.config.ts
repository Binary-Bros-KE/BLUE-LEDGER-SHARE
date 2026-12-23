import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Built to plain files in out/ for Cloudflare Pages. Share links /r/<token> are served one built
  // page (public/_redirects) and /api/* are Pages Functions (functions/) passing through to the API.
  output: "export",
};

export default nextConfig;
