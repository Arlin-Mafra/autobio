/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#0B1120', // Deep dark blue from mockup
                surface: '#151F32', // Slightly lighter for cards
                primary: '#FFD700', // Yellow from mockup (approx)
                'primary-hover': '#E6C200',
                secondary: '#3B82F6', // Blue accent
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
