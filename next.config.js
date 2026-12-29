/** @type {import('next').NextConfig} */
const nextConfig = {
    cacheComponents: true,
    experimental: {
        // Each preview the build renders (app/api/og) asks monore for up to ~35 images at once, and monore makes
        // the variants it lacks one at a time: one worker (the page count is far under the minimum for a second),
        // one render at a time, and three attempts, since a preview missing an image fails the build
        staticGenerationMinPagesPerWorker: 1000,
        staticGenerationMaxConcurrency: 1,
        staticGenerationRetryCount: 3,
    },
    images: {
        minimumCacheTTL: 2678400, // 31 days
        // The widths monore's variants have (`snapWidths` in app/AssetImage.tsx), with 32 and 64 for the social icons:
        // a browser told of widths in between asks for a wider picture than it needs
        imageSizes: [32, 64, 320, 480],
        deviceSizes: [640, 768, 960, 1200, 1600, 1920],
    }
}

module.exports = nextConfig
