/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'res.cloudinary.com',
                pathname: '**',
            },
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
                pathname: '**',
            },
        ],
        formats: ['image/webp', 'image/avif'],
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        minimumCacheTTL: 60,
        dangerouslyAllowSVG: true,
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    },
    // Performance optimizations
    experimental: {
        optimizePackageImports: ['@clerk/nextjs', 'react-hot-toast'],
    },
    // Compression
    compress: true,
    // Ensure proper App Router handling
    trailingSlash: false,
    // Ensure proper App Router behavior
    output: 'standalone',
    // Bundle analyzer (uncomment for analysis)
    // webpack: (config, { isServer }) => {
    //   if (!isServer) {
    //     config.resolve.fallback = {
    //       ...config.resolve.fallback,
    //       fs: false,
    //     };
    //   }
    //   return config;
    // },
};

export default nextConfig;
