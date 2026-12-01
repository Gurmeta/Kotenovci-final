import { motion, useReducedMotion } from 'framer-motion'

export default function Reveal({
  children,
  delay = 0,
  className = '',
  style,
  as = 'div',
  onAnimationComplete,
}) {
  const reduceMotion = useReducedMotion()

  const MotionTag = motion[as] || motion.div

  return (
    <MotionTag
      className={className}
      style={style}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      onAnimationComplete={onAnimationComplete}
    >
      {children}
    </MotionTag>
  )
}
