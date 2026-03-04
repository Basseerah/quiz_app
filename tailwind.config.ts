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
                sora: ["var(--font-sora)", "sans-serif"],
                inter: ["var(--font-inter)", "sans-serif"],
            },
            colors: {
                navy: {
                    950: "#020817",
                    900: "#050e1f",
                    800: "#0b1629",
                    700: "#131f36",
                },
                cyan: {
                    400: "#00f5ff",
                    500: "#00c4cc",
                },
                purple: {
                    400: "#bf5fff",
                    500: "#a855f7",
                    600: "#7c3aed",
                },
            },
            backgroundImage: {
                "neural-mesh": "radial-gradient(circle at 50% 50%, rgba(0, 245, 255, 0.05) 0%, transparent 50%), radial-gradient(circle at 10% 10%, rgba(191, 95, 255, 0.05) 0%, transparent 40%)",
                "grid-pattern": "linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)",
            },
            animation: {
                "glow-pulse": "glow-pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
                "fade-in": "fade-in 0.5s ease-out forwards",
                "float": "float 6s ease-in-out infinite",
            },
            keyframes: {
                "glow-pulse": {
                    "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
                    "50%": { opacity: "1", transform: "scale(1.05)" },
                },
                "fade-in": {
                    "0%": { opacity: "0", transform: "translateY(10px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                "float": {
                    "0%, 100%": { transform: "translateY(0)" },
                    "50%": { transform: "translateY(-10px)" },
                },
            },
            boxShadow: {
                "neon-cyan": "0 0 15px rgba(0, 245, 255, 0.4)",
                "neon-purple": "0 0 15px rgba(191, 95, 255, 0.4)",
            },
        },
    },
    plugins: [],
};
export default config;
