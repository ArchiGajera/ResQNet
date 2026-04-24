import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      // ── ResQNet Design System ────────────────────────────
      colors: {
        // Base palette
        navy: {
          950: '#020817',
          900: '#0F172A',
          800: '#1E293B',
          700: '#1e2d4a',
          600: '#253352',
          500: '#2d3d5c',
        },
        emergency: {
          DEFAULT: '#DC2626',
          50:  '#fff1f1',
          100: '#ffe1e1',
          200: '#ffc7c7',
          300: '#ffa3a3',
          400: '#ff6b6b',
          500: '#ff3333',
          600: '#DC2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        cyber: {
          blue:  '#00D4FF',
          cyan:  '#06FFF5',
          teal:  '#00C9A7',
          green: '#00FF88',
          purple:'#8B5CF6',
          pink:  '#EC4899',
        },
        // ShadCN compatible tokens
        border:      'hsl(var(--border))',
        input:       'hsl(var(--input))',
        ring:        'hsl(var(--ring))',
        background:  'hsl(var(--background))',
        foreground:  'hsl(var(--foreground))',
        primary: {
          DEFAULT:    'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT:    'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT:    'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT:    'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT:    'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT:    'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT:    'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },

      // ── Typography ────────────────────────────────────────
      fontFamily: {
        display: ['var(--font-orbitron)', 'monospace'],
        body:    ['var(--font-sora)', 'sans-serif'],
        mono:    ['var(--font-jetbrains)', 'monospace'],
        sans:    ['var(--font-sora)', 'sans-serif'],
      },

      // ── Border Radius ─────────────────────────────────────
      borderRadius: {
        lg:   'var(--radius)',
        md:   'calc(var(--radius) - 2px)',
        sm:   'calc(var(--radius) - 4px)',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },

      // ── Box Shadows ───────────────────────────────────────
      boxShadow: {
        'cyber':       '0 0 20px rgba(0, 212, 255, 0.3)',
        'cyber-lg':    '0 0 40px rgba(0, 212, 255, 0.5)',
        'red-glow':    '0 0 20px rgba(220, 38, 38, 0.4)',
        'red-glow-lg': '0 0 50px rgba(220, 38, 38, 0.6)',
        'green-glow':  '0 0 20px rgba(0, 255, 136, 0.3)',
        'glass':       '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
        'card-hover':  '0 20px 60px rgba(0, 0, 0, 0.5)',
        'panel':       'inset 0 0 0 1px rgba(0, 212, 255, 0.15)',
      },

      // ── Background Images ─────────────────────────────────
      backgroundImage: {
        'grid-cyber':
          'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
        'grid-red':
          'linear-gradient(rgba(220,38,38,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(220,38,38,0.05) 1px, transparent 1px)',
        'gradient-radial':
          'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'hero-gradient':
          'linear-gradient(135deg, #020817 0%, #0F172A 40%, #1a0a2e 70%, #0F172A 100%)',
        'card-gradient':
          'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%)',
        'emergency-gradient':
          'linear-gradient(135deg, rgba(220,38,38,0.15) 0%, rgba(220,38,38,0.03) 100%)',
        'cyber-gradient':
          'linear-gradient(135deg, rgba(0,212,255,0.15) 0%, rgba(0,212,255,0.03) 100%)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },

      // ── Animations ────────────────────────────────────────
      keyframes: {
        // ShadCN
        'accordion-down': {
          from: { height: '0' },
          to:   { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to:   { height: '0' },
        },
        // Custom
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        'float-reverse': {
          '0%, 100%': { transform: 'translateY(-10px)' },
          '50%':      { transform: 'translateY(10px)' },
        },
        'pulse-ring': {
          '0%':   { transform: 'scale(1)',   opacity: '1' },
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
        'radar-spin': {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'scan-line': {
          '0%':   { top: '0%',   opacity: '0' },
          '10%':  { opacity: '1' },
          '90%':  { opacity: '1' },
          '100%': { top: '100%', opacity: '0' },
        },
        'blink-cursor': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0, 212, 255, 0.3)' },
          '50%':      { boxShadow: '0 0 30px rgba(0, 212, 255, 0.8), 0 0 60px rgba(0, 212, 255, 0.4)' },
        },
        'sos-pulse': {
          '0%':   { transform: 'scale(1)',   boxShadow: '0 0 0 0 rgba(220,38,38,0.7)' },
          '70%':  { transform: 'scale(1.05)', boxShadow: '0 0 0 30px rgba(220,38,38,0)' },
          '100%': { transform: 'scale(1)',   boxShadow: '0 0 0 0 rgba(220,38,38,0)' },
        },
        'fade-in-up': {
          '0%':   { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-down': {
          '0%':   { opacity: '0', transform: 'translateY(-30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-left': {
          '0%':   { opacity: '0', transform: 'translateX(-50px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'slide-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(50px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'particle-float': {
          '0%':   { transform: 'translateY(100vh) rotate(0deg)',   opacity: '0' },
          '10%':  { opacity: '1' },
          '90%':  { opacity: '1' },
          '100%': { transform: 'translateY(-100px) rotate(720deg)', opacity: '0' },
        },
        'blob-morph': {
          '0%, 100%': { borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%' },
          '34%':      { borderRadius: '70% 30% 50% 50% / 30% 30% 70% 70%' },
          '67%':      { borderRadius: '100% 60% 60% 100% / 100% 100% 60% 60%' },
        },
        'ticker-slide': {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        'spin-slow': {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'counter-up': {
          '0%':   { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
      },
      animation: {
        // ShadCN
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up':   'accordion-up 0.2s ease-out',
        // Custom
        'float':          'float 6s ease-in-out infinite',
        'float-reverse':  'float-reverse 5s ease-in-out infinite',
        'float-slow':     'float 8s ease-in-out infinite',
        'pulse-ring':     'pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        'radar-spin':     'radar-spin 4s linear infinite',
        'scan-line':      'scan-line 3s ease-in-out infinite',
        'blink-cursor':   'blink-cursor 1s step-end infinite',
        'shimmer':        'shimmer 2s linear infinite',
        'glow-pulse':     'glow-pulse 2s ease-in-out infinite',
        'sos-pulse':      'sos-pulse 2s ease-out infinite',
        'fade-in-up':     'fade-in-up 0.6s ease-out forwards',
        'fade-in-down':   'fade-in-down 0.6s ease-out forwards',
        'slide-in-left':  'slide-in-left 0.5s ease-out forwards',
        'slide-in-right': 'slide-in-right 0.5s ease-out forwards',
        'blob-morph':     'blob-morph 8s ease-in-out infinite',
        'ticker-slide':   'ticker-slide 25s linear infinite',
        'spin-slow':      'spin-slow 20s linear infinite',
        'particle-float': 'particle-float 8s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
