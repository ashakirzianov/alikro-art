/** @type {import('next').NextConfig} */
const nextConfig = {
    cacheComponents: true,
    images: {
        minimumCacheTTL: 2678400, // 31 days
        // The widths monore's variants have (`snapWidths` in app/AssetImage.tsx), with 32 and 64 for the social icons:
        // a browser told of widths in between asks for a wider picture than it needs
        imageSizes: [32, 64, 320, 480],
        deviceSizes: [640, 768, 960, 1200, 1600, 1920],
    }
}

module.exports = nextConfig
