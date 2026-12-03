import { motion } from 'motion/react'
import { cx } from '@/lib/cx'

export default function Card({ as: Tag = 'section', className, children, ...rest }) {
  const MotionTag = motion[Tag]
  return (
    <MotionTag
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className={cx('rounded-card border border-line bg-surface p-5', className)}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}
