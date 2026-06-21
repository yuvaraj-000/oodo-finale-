import { motion } from 'framer-motion'

export default function AnimatedButton({ children, className = '', variant = 'neon', ...props }) {
  const base = variant === 'neon' ? 'btn-neon' : 'btn-outline'
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={`${base} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}
