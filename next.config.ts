import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL("https://jaylsnlldescrebfncmn.supabase.co/**")],
  },
};

export default nextConfig;
