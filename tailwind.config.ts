import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sora: ['var(--font-sora)', 'sans-serif'],
                inter: ['var(--font-inter)', 'sans-serif'],
            },
            colors: {
                navy: {
                    950: '#020617',
                    900: '#0f172a',
                    800: '#1e293b',
                },
                cyan: {
                    400: '#22d3ee',
                    500: '#06b6d4',
                    DEFAULT: '#00f5ff',
                },
                purple: {
                    400: '#c084fc',
                    500: '#a855f7',
                    DEFAULT: '#bf5fff',
                },
            },
            animation: {
                'glow-pulse': 'glow-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'float': 'float 3s ease-in-out infinite',
                'fade-in': 'fade-in 0.5s ease-out forwards',
            },
            keyframes: {
                'glow-pulse': {
                    '0%, 100%': { opacity: '1', transform: 'scale(1)' },
                    '50%': { opacity: '0.7', transform: 'scale(1.05)' },
                },
                'float': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                'fade-in': {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
            },
            backgroundImage: {
                'gradient-cyan-purple': 'linear-gradient(135deg, #00f5ff, #bf5fff)',
                'neural-mesh': 'radial-gradient(at 0% 0%, rgba(0, 245, 255, 0.15) 0, transparent 50%), radial-gradient(at 100% 0%, rgba(191, 95, 255, 0.15) 0, transparent 50%)',
            },
        },
    },
    plugins: [],
};
export default config;
