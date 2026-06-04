import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { cn } from '../../utils/cn'

const variantClasses = {
  primary: 'bg-primary text-black shadow-glow hover:bg-primary/95',
  secondary: 'border border-white/10 bg-white/[0.05] text-text hover:bg-white/[0.08]',
  ghost: 'bg-transparent text-muted hover:bg-white/[0.05] hover:text-text',
}

const sizeClasses = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-5 text-sm sm:text-[15px]',
  lg: 'h-14 px-6 text-base',
}

const baseClasses = 'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:pointer-events-none disabled:opacity-50'

export default function Button({
  children,
  className = '',
  href,
  icon: Icon,
  size = 'md',
  to,
  variant = 'primary',
  ...props
}) {
  const classes = cn(baseClasses, variantClasses[variant], sizeClasses[size], className)
  const content = (
    <>
      {Icon ? <Icon size={18} /> : null}
      <span>{children}</span>
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    )
  }

  return (
    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} className={classes} {...props}>
      {content}
    </motion.button>
  )
}
