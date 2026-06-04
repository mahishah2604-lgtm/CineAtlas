import { motion } from 'framer-motion'
import { cn } from '../../utils/cn'

export default function Card({
  as = 'article',
  children,
  className = '',
  glow = false,
  hover = true,
  padded = true,
}) {
  const Component = motion[as] || motion.article

  return (
    <Component
      className={cn(
        'card-panel overflow-hidden',
        padded && 'p-5 sm:p-6',
        glow && 'shadow-glow',
        className,
      )}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      whileHover={hover ? { y: -4 } : undefined}
    >
      {children}
    </Component>
  )
}
