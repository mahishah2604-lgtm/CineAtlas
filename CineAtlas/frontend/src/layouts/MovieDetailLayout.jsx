import { motion } from 'framer-motion'

export default function MovieDetailLayout({ children }) {
  return (
    <motion.div
      className="space-y-8 pb-8 sm:space-y-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}
