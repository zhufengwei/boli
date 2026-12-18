import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.100.166"],
  async rewrites() {
    return [
      {
        source: "/.well-known/nomi-site.json",
        destination: "/nomi-site.json",
      },
    ];
  },
};

export default withPayload(nextConfig);
