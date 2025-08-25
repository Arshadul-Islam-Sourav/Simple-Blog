/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: ['images.unsplash.com'],
    },
    // This is required for Netlify deployment
    output: 'export',
    trailingSlash: true,
    // Disable image optimization for static export
    images: {
        unoptimized: true
    }
}

module.exports = nextConfig