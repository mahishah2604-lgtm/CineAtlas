import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '../../utils/cn'

export default function Modal({
  children,
  className = '',
  description = '',
  onClose,
  open,
  showClose = true,
  title = '',
}) {
  useEffect(() => {
    if (!open) return undefined

    document.body.classList.add('modal-open')

    function onKeyDown(event) {
      if (event.key === 'Escape') onClose?.()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('modal-open')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose, open])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/70 px-4 py-10 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button type="button" className="absolute inset-0 cursor-default" aria-label="Close modal" onClick={onClose} />
          <motion.div
            className={cn('glass-panel relative z-[1] w-full max-w-4xl overflow-hidden', className)}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            {(title || description || showClose) ? (
              <div className="flex items-start justify-between gap-4 border-b border-white/8 px-5 py-4 sm:px-6">
                <div className="space-y-1">
                  {title ? <h2 className="section-title text-xl sm:text-2xl">{title}</h2> : null}
                  {description ? <p className="body-copy max-w-2xl text-sm">{description}</p> : null}
                </div>
                {showClose ? (
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted transition-colors duration-300 hover:text-text"
                    aria-label="Close modal"
                  >
                    <X size={18} />
                  </button>
                ) : null}
              </div>
            ) : null}
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
