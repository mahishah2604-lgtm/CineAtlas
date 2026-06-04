import { motion } from 'framer-motion'

export default function DashboardLayout({ children }) {
  return (
    <motion.div
      className="page-shell page-stack"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}
