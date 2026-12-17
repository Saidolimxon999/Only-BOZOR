import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages loyiha repozitoriysi ostidagi manzilda ishlaydi.
  output: "export",
  basePath: "/Only-BOZOR",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
};

export default nextConfig;
