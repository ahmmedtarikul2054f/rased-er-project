const config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    green: "#00a86b",
                    greenDark: "#059669",
                    orange: "#ff6600",
                    orangeLight: "#f97316",
                    indigo: "#4f46e5",
                    canvas: "#f3f6f9",
                },
            },
            fontFamily: {
                sans: ["var(--font-hind-siliguri)", "Inter", "system-ui", "sans-serif"],
            },
        },
    },
    plugins: [],
};
export default config;
