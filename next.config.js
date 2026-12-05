const nextConfig = {
  distDir: process.env.BONN_MENU_PREVIEW === "true" && process.env.VERCEL_ENV !== "production" ? ".next-bonn" : process.env.LOCAL_PERFORMANCE_BASELINE === "true" ? ".next-baseline" : ".next",
  async redirects() {
    return [
      {source: "/menue/warenkorb", destination: "/menue?cart=open", permanent: false},
      {source: "/menue/eisbecher", destination: "/menue", permanent: true},
    ];
  },
  images: {
    remotePatterns: [{
      protocol: "https",
      hostname: "cdn.sanity.io",
      pathname: "/images/**",
    }],
  },
};

export default nextConfig;
