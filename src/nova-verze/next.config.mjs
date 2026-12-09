/** Static export do /nova-verze/ – nasazuje se jako statické soubory ve stávajícím Vercel projektu bl1. */
const nextConfig = {
  output: "export",
  basePath: "/nova-verze",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: { inlineCss: true },
};
export default nextConfig;
