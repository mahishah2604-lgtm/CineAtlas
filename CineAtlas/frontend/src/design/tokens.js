export const colors = {
  background: '#0A0A0A',
  surface: '#111111',
  card: '#181818',
  primary: '#FFD400',
  accent: '#FFB800',
  text: '#FFFFFF',
  muted: '#A1A1AA',
  stroke: 'rgba(255,255,255,0.08)',
  strokeStrong: 'rgba(255,255,255,0.14)',
}

export const typography = {
  display: 'font-display tracking-[-0.04em]',
  title: 'font-display tracking-[-0.03em]',
  body: 'font-sans leading-7 text-muted',
  label: 'text-[11px] font-semibold uppercase tracking-[0.24em]',
}

export const spacing = {
  section: 'space-y-8 sm:space-y-10 lg:space-y-14',
  card: 'p-5 sm:p-6',
  container: 'px-4 sm:px-6 lg:px-8',
}

export const grid = {
  cards: 'grid gap-5 md:grid-cols-2 xl:grid-cols-4',
  feature: 'grid gap-5 md:grid-cols-2 xl:grid-cols-3',
  content: 'grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]',
  rail: 'grid auto-cols-[minmax(230px,1fr)] grid-flow-col gap-5 overflow-x-auto pb-3',
}

export const radius = {
  shell: 'rounded-4xl',
  card: 'rounded-4xl',
  button: 'rounded-full',
}

export const shadows = {
  soft: 'shadow-soft',
  float: 'shadow-float',
  glass: 'shadow-glass',
}

export const motion = {
  spring: { type: 'spring', stiffness: 220, damping: 24 },
  fadeUp: {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.34, ease: 'easeOut' },
  },
}

export const chartTheme = {
  axisTick: { fill: colors.muted, fontSize: 12 },
  gridStroke: colors.stroke,
  tooltipStyle: {
    background: colors.surface,
    border: `1px solid ${colors.strokeStrong}`,
    borderRadius: '18px',
    color: colors.text,
  },
}
