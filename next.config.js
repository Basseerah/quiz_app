/** @type {import('next').NextConfig} */
const nextConfig = {
    // Webpack config to handle native modules (better-sqlite3)
    webpack: (config, { isServer }) => {
        if (isServer) {
            // Don't bundle native modules
            config.externals = [...(config.externals || []), 'better-sqlite3'];
        }
        return config;
    },

    // Experimental server components external packages
    experimental: {
        serverComponentsExternalPackages: ['better-sqlite3', 'bcryptjs'],
    },
};

module.exports = nextConfig;
