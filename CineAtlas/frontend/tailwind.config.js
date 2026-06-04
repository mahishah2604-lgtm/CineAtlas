export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0A0A0A',
        surface: '#111111',
        card: '#181818',
        primary: '#FFD400',
        accent: '#FFB800',
        text: '#FFFFFF',
        muted: '#A1A1AA',
        stroke: 'rgba(255,255,255,0.08)',
        'stroke-strong': 'rgba(255,255,255,0.14)',
        glass: 'rgba(255,255,255,0.06)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
        30: '7.5rem',
      },
      maxWidth: {
        shell: '1440px',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        soft: '0 18px 60px rgba(0,0,0,0.34)',
        float: '0 28px 90px rgba(0,0,0,0.42)',
        glass: '0 24px 70px rgba(0,0,0,0.36), inset 0 1px 0 rgba(255,255,255,0.04)',
        glow: '0 0 0 1px rgba(255, 212, 0, 0.10), 0 24px 80px rgba(255, 212, 0, 0.10)',
      },
      backgroundImage: {
        app: 'radial-gradient(circle at top, rgba(255,212,0,0.08), transparent 25%), linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0) 24%)',
        glass: 'linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))',
        shimmer: 'linear-gradient(90deg, rgba(255,255,255,0.03), rgba(255,255,255,0.08), rgba(255,255,255,0.03))',
      },
      gridTemplateColumns: {
        dashboard: 'repeat(12, minmax(0, 1fr))',
        cards: 'repeat(auto-fit, minmax(280px, 1fr))',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(14px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        'soft-pulse': {
          '0%, 100%': { opacity: 0.7 },
          '50%': { opacity: 1 },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s ease-out',
        'soft-pulse': 'soft-pulse 1.8s ease-in-out infinite',
        shimmer: 'shimmer 1.4s linear infinite',
        float: 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
