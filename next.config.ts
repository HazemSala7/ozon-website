import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Speed up perceived navigation. Next.js 15/16 defaults the client-side
  // router cache to 0 for dynamic routes, which forces a fresh server render
  // every time you click a link — that is the bulk of the 500–900ms delay you
  // see (the rest is live Laravel API latency at https://ozon.ps/admin/api).
  //
  //  - `dynamic: 30s` → after visiting a page, going back/forward within 30s
  //    is instant (served from in-memory client cache, no server roundtrip).
  //  - `static:  300s` → cache static segments for 5 minutes.
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 300,
    },
  },
};

export default nextConfig;
