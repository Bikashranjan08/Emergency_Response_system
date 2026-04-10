/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                emergency: {
                    red: '#DC2626',
                    blue: '#2563EB',
                    amber: '#D97706',
                    emerald: '#059669',
                },
                dark: {
                    900: '#0a0a0f',
                    800: '#111119',
                    700: '#1a1a25',
                    600: '#252533',
                    500: '#33334a',
                }
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'pulse-emergency': 'pulseEmergency 1.5s ease-in-out infinite',
                'slide-in': 'slideIn 0.3s ease-out',
                'fade-in': 'fadeIn 0.5s ease-out',
            },
            keyframes: {
                pulseEmergency: {
                    '0%, 100%': { boxShadow: '0 0 0 0 rgba(220, 38, 38, 0.4)' },
                    '50%': { boxShadow: '0 0 0 15px rgba(220, 38, 38, 0)' },
                },
                slideIn: {
                    '0%': { transform: 'translateY(-10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            }
        }
    },
    plugins: [],
}
