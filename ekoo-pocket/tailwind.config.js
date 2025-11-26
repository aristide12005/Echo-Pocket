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
			padding: '1.5rem',
			screens: {
				sm: '640px',
				md: '768px',
				lg: '1024px',
				xl: '1200px',
			},
		},
		extend: {
			fontFamily: {
				sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
				mono: ['JetBrains Mono', 'Consolas', 'monospace'],
			},
			colors: {
				primary: {
					50: '#f8fafc',
					100: '#f1f5f9',
					500: '#000000',
					700: '#000000',
					900: '#000000',
				},
				neutral: {
					0: '#ffffff',
					50: '#fafafa',
					100: '#f5f5f5',
					200: '#e5e5e5',
					300: '#d4d4d4',
					400: '#a3a3a3',
					500: '#737373',
					600: '#525252',
					700: '#404040',
					800: '#262626',
					900: '#171717',
					950: '#000000',
				},
				accent: {
					50: '#f0f9ff',
					100: '#e0f2fe',
					200: '#bae6fd',
					300: '#7dd3fc',
					500: '#0ea5e9',
					600: '#0284c7',
					700: '#0369a1',
				},
				semantic: {
					success: '#16a34a',
					warning: '#eab308',
					error: '#dc2626',
					info: '#0ea5e9',
				},
			},
			borderRadius: {
				none: '0px',
				sm: '2px',
				base: '4px',
				md: '6px',
				lg: '8px',
				natural: '3px',
			},
			borderWidth: {
				DEFAULT: '1px',
				0: '0px',
				2: '2px',
				3: '3px',
			},
			boxShadow: {
				none: '0 0 #0000',
				subtle: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
				soft: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
				stroke: '0 0 0 1px rgba(229, 229, 229, 1)',
				'stroke-dark': '0 0 0 1px rgba(64, 64, 64, 1)',
			},
			transitionDuration: {
				fast: '150ms',
				normal: '250ms',
				slow: '350ms',
			},
			transitionTimingFunction: {
				natural: 'cubic-bezier(0.4, 0.0, 0.6, 1)',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
}