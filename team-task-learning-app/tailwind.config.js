/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./pages/**/*.{ts,tsx}',
		'./components/**/*.{ts,tsx}',
		'./app/**/*.{ts,tsx}',
		'./src/**/*.{ts,tsx}',
	],
	theme: {
		container: {
			center: true,
			padding: {
				DEFAULT: '1rem',
				sm: '1rem',
				md: '1.5rem',
				lg: '2rem',
			},
			screens: {
				sm: '640px',
				md: '768px',
				lg: '1024px',
				xl: '1280px',
				'2xl': '1536px',
			},
		},
		extend: {
			colors: {
				primary: {
					50: '#E6F0FF',
					100: '#CCE0FF',
					500: '#0066FF',
					600: '#0052CC',
					900: '#003D99',
				},
				neutral: {
					50: '#FAFAFA',
					100: '#F5F5F5',
					200: '#E5E5E5',
					500: '#A3A3A3',
					700: '#404040',
					900: '#171717',
				},
				success: {
					500: '#10B981',
					600: '#059669',
				},
				warning: {
					500: '#F59E0B',
					700: '#B45309',
				},
				error: {
					500: '#EF4444',
					700: '#B91C1C',
				},
				background: {
					page: '#FAFAFA',
					card: '#FFFFFF',
					cardAlt: '#F5F5F5',
					journal: '#FEFDFB',
				},
			},
			fontFamily: {
				sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
				serif: ['Georgia', 'Times New Roman', 'serif'],
			},
			fontSize: {
				hero: ['64px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
				'title-lg': ['48px', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '700' }],
				'title-md': ['32px', { lineHeight: '1.3', fontWeight: '600' }],
				'title-sm': ['24px', { lineHeight: '1.4', fontWeight: '600' }],
				'body-lg': ['20px', { lineHeight: '1.6' }],
				body: ['16px', { lineHeight: '1.5' }],
				'body-medium': ['16px', { lineHeight: '1.5', fontWeight: '500' }],
				'body-sm': ['14px', { lineHeight: '1.5' }],
				caption: ['12px', { lineHeight: '1.4', letterSpacing: '0.01em' }],
			},
			spacing: {
				'2': '8px',
				'3': '12px',
				'4': '16px',
				'6': '24px',
				'8': '32px',
				'12': '48px',
				'16': '64px',
				'24': '96px',
			},
			borderRadius: {
				md: '12px',
				lg: '16px',
				xl: '24px',
				full: '9999px',
			},
			boxShadow: {
				sm: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
				md: '0 4px 6px rgba(0, 0, 0, 0.07), 0 2px 4px rgba(0, 0, 0, 0.05)',
				lg: '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
				xl: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
			},
			transitionDuration: {
				fast: '200ms',
				base: '250ms',
				slow: '300ms',
			},
			transitionTimingFunction: {
				out: 'cubic-bezier(0, 0, 0.2, 1)',
				'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
			},
			keyframes: {
				'slide-up': {
					'0%': { transform: 'translateY(100%)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
				'slide-down': {
					'0%': { transform: 'translateY(-100%)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
				'fade-in': {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' },
				},
				shimmer: {
					'0%': { backgroundPosition: '-1000px 0' },
					'100%': { backgroundPosition: '1000px 0' },
				},
			},
			animation: {
				'slide-up': 'slide-up 300ms cubic-bezier(0.4, 0, 0.2, 1)',
				'slide-down': 'slide-down 300ms cubic-bezier(0.4, 0, 0.2, 1)',
				'fade-in': 'fade-in 250ms cubic-bezier(0, 0, 0.2, 1)',
				shimmer: 'shimmer 1.5s infinite linear',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}
