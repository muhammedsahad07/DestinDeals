import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  // Other PWA options as needed (register, skipWaiting, etc. are true by default)
});

const nextConfig: NextConfig = {
  /* config options here */
  // @ts-ignore
  turbopack: {},
};

export default withPWA(nextConfig);
